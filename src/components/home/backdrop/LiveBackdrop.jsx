"use client"
import { useEffect, useLayoutEffect, useRef } from "react"
import clsx from "clsx"
import { useOffice } from "@/components/office/OfficeProvider"
import { TRANSITION_MS } from "@/components/office/transition"
import { useBackdrop } from "./BackdropProvider"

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
    // The live room prevents the clicks that land on it, from any angle.
    if (event.defaultPrevented || event.target.closest("a, button, h1, p, dialog")) return false
    if (!window.getSelection().isCollapsed) return false
    const stage = event.target.closest(".home-hero-stage")
    return !stage || event.target.matches("canvas") || !isOnRoom(stage, event)
}

// Moves the graph between its place on the page and the whole window. The scene fills the
// window until the move ends, so the graph is never cut off. Returns a function that stops it.
const playMove = (scene, renderer, pageBox, isOpening) => {
    if (!isOpening) scene.dataset.closing = ""

    const screen = scene.getBoundingClientRect()
    const page = pageBox ?? scene.parentElement.getBoundingClientRect()
    // Where the page's soft edges are inside the window.
    scene.style.setProperty("--backdrop-start", `${page.top - screen.top}px`)
    scene.style.setProperty("--backdrop-end", `${page.bottom - screen.top}px`)
    if (isOpening) renderer.reframe(page, screen, screen)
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
    if (!isOpening) window.addEventListener("scroll", finish)

    return stop
}

// One page's place for the live graph. children is the still, which shows until the scene has
// drawn. isFull keeps the graph fixed to the window instead of inside the hero.
const LiveBackdrop = ({isFull, children}) => {
    const { canAnimate, isExpanded, reduceMotion, selection } = useOffice()
    const { live, lastPlace } = useBackdrop()
    const renderer = live?.renderer
    const isCovered = selection !== null
    const hostRef = useRef(null)
    const sceneRef = useRef(null)
    const wasExpanded = useRef(isExpanded)
    const stopMove = useRef(null)

    // Takes the canvas over from the previous page before the browser paints.
    useLayoutEffect(() => {
        if (!live) return

        const scene = sceneRef.current
        const last = lastPlace.current
        let frame = 0
        hostRef.current.append(live.canvas)

        if (!last || last.isFull === isFull || reduceMotion) {
            live.renderer.settle()
        } else if (isFull && last.box.bottom <= 0) {
            // The graph had been scrolled away, so there is nothing to move from.
            live.renderer.settle()
            scene.animate([{ opacity: 0 }, { opacity: 1 }], TRANSITION_MS)
        } else {
            // Still before the first paint, but after Next.js has reset the scroll position.
            frame = requestAnimationFrame(() => {
                stopMove.current?.()
                stopMove.current = playMove(scene, live.renderer, isFull ? last.box : null, isFull)
                scene.animate([
                    { "--backdrop-edge": isFull ? 0 : 1 },
                    { "--backdrop-edge": isFull ? 1 : 0 },
                ], { duration: TRANSITION_MS, easing: "ease" })
            })
        }

        return () => {
            cancelAnimationFrame(frame)
            stopMove.current?.()
            lastPlace.current = { isFull, box: scene.getBoundingClientRect() }
        }
    }, [live, lastPlace, isFull, reduceMotion])

    // The graph also fills the window while the office is expanded above Home.
    useLayoutEffect(() => {
        if (wasExpanded.current === isExpanded) return
        wasExpanded.current = isExpanded
        if (isFull) return

        stopMove.current?.()
        if (!renderer || reduceMotion) renderer?.settle()
        else stopMove.current = playMove(sceneRef.current, renderer, null, isExpanded)
    }, [renderer, isExpanded, isFull, reduceMotion])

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
        <div aria-hidden="true" className={clsx("home-backdrop", isFull && "home-backdrop-full")}>
            <div ref={sceneRef} className="home-backdrop-scene">
                <div className={clsx("home-backdrop-layer", renderer && "opacity-0")}>{children}</div>
                <div ref={hostRef} className={clsx("home-backdrop-layer", !renderer && "opacity-0")} />
            </div>
        </div>
    )
}

export default LiveBackdrop
