"use client"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import clsx from "clsx"
import { useOffice } from "@/components/office/OfficeProvider"
import { WIDE_QUERY, tall, wide } from "./graph"
import { createRenderer } from "./renderer"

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

// The live graph and grid. children is the still, which shows until the canvas has drawn.
const HeroBackdrop = ({children}) => {
    const { canAnimate, isExpanded, setIsBackdropFailed } = useOffice()
    const isWide = useSyncExternalStore(subscribeToLayout, () => window.matchMedia(WIDE_QUERY).matches, () => null)
    const canvasRef = useRef(null)
    const [isStarted, setIsStarted] = useState(false)
    const [renderer, setRenderer] = useState(null)

    // With reduced motion the still is enough until a visitor chooses Resume.
    if (canAnimate && !isStarted) setIsStarted(true)

    useEffect(() => {
        if (!isStarted || isWide === null) return

        const canvas = canvasRef.current
        let created = null
        try {
            created = createRenderer(canvas, isWide ? wide : tall)
            created.resize()
        } catch (error) {
            console.warn("The homepage backdrop is showing its still image.", error)
            setIsBackdropFailed(true)
            return
        }
        setRenderer(created)
        const resizeObserver = new ResizeObserver(() => created.resize())
        resizeObserver.observe(canvas)

        return () => {
            resizeObserver.disconnect()
            created.setRunning(false)
            setRenderer(null)
        }
    }, [isStarted, isWide, setIsBackdropFailed])

    useEffect(() => {
        if (!renderer || !canAnimate || isExpanded) return

        const canvas = canvasRef.current
        const hero = canvas.closest(".home-hero")
        let isVisible = false

        const updateLoop = () => renderer.setRunning(isVisible && !document.hidden)
        const intersectionObserver = new IntersectionObserver((entries) => {
            isVisible = entries.at(-1).isIntersecting
            updateLoop()
        })
        const handleMove = (event) => {
            if (event.pointerType !== "mouse") return
            const box = canvas.getBoundingClientRect()
            renderer.lean((event.clientX - box.left) / box.width * 2 - 1, (event.clientY - box.top) / box.height * 2 - 1)
        }
        const handleLeave = () => renderer.lean(0, 0)
        const handleClick = (event) => {
            if (!isEmptySpace(event)) return
            const box = canvas.getBoundingClientRect()
            renderer.startNear(event.clientX - box.left, event.clientY - box.top)
        }

        intersectionObserver.observe(canvas)
        document.addEventListener("visibilitychange", updateLoop)
        hero.addEventListener("pointermove", handleMove, { passive: true })
        hero.addEventListener("pointerleave", handleLeave)
        hero.addEventListener("click", handleClick)

        return () => {
            intersectionObserver.disconnect()
            document.removeEventListener("visibilitychange", updateLoop)
            hero.removeEventListener("pointermove", handleMove)
            hero.removeEventListener("pointerleave", handleLeave)
            hero.removeEventListener("click", handleClick)
            renderer.setRunning(false)
        }
    }, [renderer, canAnimate, isExpanded])

    return (
        <div aria-hidden="true" className="home-backdrop">
            <div className={clsx(renderer && "invisible")}>{children}</div>
            <canvas ref={canvasRef} className={clsx("absolute inset-0 w-full h-full", !renderer && "invisible")} />
        </div>
    )
}

export default HeroBackdrop
