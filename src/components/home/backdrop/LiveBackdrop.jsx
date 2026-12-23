"use client"
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react"
import clsx from "clsx"
import { hasWebGL } from "@/components/hasWebGL"
import { useOffice } from "@/components/office/OfficeProvider"
import { TRANSITION_MS } from "@/components/office/transition"
import { whenIdle } from "@/components/whenIdle"
import { WIDE_QUERY, tall, wide } from "./graph"

const subscribeToLayout = (callback) => {
    const query = window.matchMedia(WIDE_QUERY)
    query.addEventListener("change", callback)
    return () => query.removeEventListener("change", callback)
}

// The room's outline in office-poster.webp, as fractions of the picture.
const ROOM = [[0.04, 0.26], [0.48, 0.05], [0.96, 0.17], [0.96, 0.73], [0.52, 0.94], [0.04, 0.83]]
const ROOM_ASPECT = 1.17

const isOnRoom = (stage, { clientX, clientY }) => {
    const box = stage.getBoundingClientRect()
    const width = Math.min(box.width, box.height * ROOM_ASPECT)
    const height = width / ROOM_ASPECT
    const x = (clientX - box.left - (box.width - width) / 2) / width
    const y = (clientY - box.top - (box.height - height) / 2) / height
    // The outline is convex and clockwise, so a point inside is right of every side.
    return ROOM.every(([x1, y1], index) => {
        const [x2, y2] = ROOM[(index + 1) % ROOM.length]
        return (x2 - x1) * (y - y1) >= (y2 - y1) * (x - x1)
    })
}

const isEmptySpace = (event) => {
    if (event.target.closest("a, button, h1, p")) return false
    if (!window.getSelection().isCollapsed) return false
    const stage = event.target.closest(".home-hero-stage")
    return !stage || !isOnRoom(stage, event)
}

// The live 3D graph. children is the still, which shows until the scene has drawn.
const LiveBackdrop = ({children}) => {
    const { canAnimate, isExpanded, reduceMotion, selection, setIsBackdropFailed } = useOffice()
    const isCovered = selection !== null
    const isWide = useSyncExternalStore(subscribeToLayout, () => window.matchMedia(WIDE_QUERY).matches, () => null)
    const hostRef = useRef(null)
    const sceneRef = useRef(null)
    const wasExpanded = useRef(isExpanded)
    const [isStarted, setIsStarted] = useState(false)
    const [renderer, setRenderer] = useState(null)

    // With reduced motion the still is enough until a visitor chooses Resume.
    if (canAnimate && !isStarted) setIsStarted(true)

    useEffect(() => {
        if (!isStarted || isWide === null) return

        // Each scene gets a new canvas because a released WebGL context cannot be reused.
        const canvas = document.createElement("canvas")
        const host = hostRef.current
        let isCancelled = false
        let created = null
        const resizeObserver = new ResizeObserver(() => created?.resize())

        const stop = () => {
            resizeObserver.disconnect()
            created?.dispose()
            created = null
            canvas.remove()
            setRenderer(null)
        }
        const fail = (reason) => {
            console.warn("The homepage backdrop is showing its still image.", reason)
            stop()
            setIsBackdropFailed(true)
        }

        const load = async () => {
            try {
                if (!hasWebGL(["webgl2"])) throw new Error("WebGL 2 is unavailable")
                const { createRenderer } = await import("./renderer")
                if (isCancelled) return

                host.append(canvas)
                created = createRenderer(canvas, isWide ? wide : tall, {
                    background: getComputedStyle(document.body).backgroundColor,
                    onLost: () => fail("The WebGL context was lost"),
                })
                created.resize()
                resizeObserver.observe(host)
                setRenderer(created)
            } catch (error) {
                if (!isCancelled) fail(error)
            }
        }

        const cancelIdle = whenIdle(load)
        return () => {
            isCancelled = true
            cancelIdle()
            stop()
        }
    }, [isStarted, isWide, setIsBackdropFailed])

    // The scene fills the window while the office is expanded. It keeps filling it until the office
    // has closed, then takes its place in the hero again, so the graph is never cut off or moved.
    useLayoutEffect(() => {
        if (wasExpanded.current === isExpanded) return
        wasExpanded.current = isExpanded

        const scene = sceneRef.current
        delete scene.dataset.closing
        if (!renderer || reduceMotion) {
            renderer?.settle()
            return
        }
        if (!isExpanded) scene.dataset.closing = ""

        const screen = scene.getBoundingClientRect()
        const page = scene.parentElement.getBoundingClientRect()
        // Where the page's soft edges are inside the window.
        scene.style.setProperty("--backdrop-start", `${page.top - screen.top}px`)
        scene.style.setProperty("--backdrop-end", `${page.bottom - screen.top}px`)
        if (isExpanded) renderer.reframe(page, screen, screen)
        else renderer.reframe(screen, page, screen)

        const stop = () => {
            clearTimeout(timer)
            window.removeEventListener("scroll", finish)
            delete scene.dataset.closing
        }
        const finish = () => {
            stop()
            scene.style.removeProperty("--backdrop-start")
            scene.style.removeProperty("--backdrop-end")
            renderer.settle()
        }
        const timer = setTimeout(finish, TRANSITION_MS)
        // A fixed scene cannot follow the page, so scrolling ends the move early.
        if (!isExpanded) window.addEventListener("scroll", finish)

        return stop
    }, [renderer, isExpanded, reduceMotion])

    useEffect(() => {
        if (!renderer || !canAnimate || isCovered) return

        const host = hostRef.current
        let isVisible = false
        const updateLoop = () => renderer.setRunning(isVisible && !document.hidden)
        const intersectionObserver = new IntersectionObserver((entries) => {
            isVisible = entries.at(-1).isIntersecting
            updateLoop()
        })
        intersectionObserver.observe(host)
        document.addEventListener("visibilitychange", updateLoop)

        return () => {
            intersectionObserver.disconnect()
            document.removeEventListener("visibilitychange", updateLoop)
            renderer.setRunning(false)
        }
    }, [renderer, canAnimate, isCovered])

    // Only the hero reacts to the pointer. The expanded office has its own gestures.
    useEffect(() => {
        const host = hostRef.current
        const hero = host.closest(".home-hero")
        if (!hero || !renderer || !canAnimate || isExpanded) return

        const handleMove = (event) => {
            if (event.pointerType !== "mouse") return
            const box = host.getBoundingClientRect()
            const x = event.clientX - box.left
            const y = event.clientY - box.top
            renderer.lean(x / box.width * 2 - 1, y / box.height * 2 - 1, { x, y })
        }
        const handleLeave = () => renderer.lean(0, 0, null)
        const handleClick = (event) => {
            if (!isEmptySpace(event)) return
            const box = host.getBoundingClientRect()
            renderer.startNear(event.clientX - box.left, event.clientY - box.top)
        }

        hero.addEventListener("pointermove", handleMove, { passive: true })
        hero.addEventListener("pointerleave", handleLeave)
        hero.addEventListener("click", handleClick)

        return () => {
            hero.removeEventListener("pointermove", handleMove)
            hero.removeEventListener("pointerleave", handleLeave)
            hero.removeEventListener("click", handleClick)
            renderer.lean(0, 0, null)
        }
    }, [renderer, canAnimate, isExpanded])

    return (
        <div aria-hidden="true" className="home-backdrop">
            <div ref={sceneRef} className="home-backdrop-scene">
                <div className={clsx("home-backdrop-layer", renderer && "opacity-0")}>{children}</div>
                <div ref={hostRef} className={clsx("home-backdrop-layer", !renderer && "opacity-0")} />
            </div>
        </div>
    )
}

export default LiveBackdrop
