"use client"
import { createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"
import { hasWebGL } from "@/components/hasWebGL"
import { useOffice } from "@/components/office/OfficeProvider"
import { whenIdle } from "@/components/whenIdle"
import { WIDE_QUERY, tall, wide } from "./graph"

const BackdropContext = createContext(null)

export const useBackdrop = () => useContext(BackdropContext)

const subscribeToLayout = (callback) => {
    const query = window.matchMedia(WIDE_QUERY)
    query.addEventListener("change", callback)
    return () => query.removeEventListener("change", callback)
}

// Owns the only live graph. Home, About and /office each show it through LiveBackdrop, so it
// keeps running from page to page.
const BackdropProvider = ({children}) => {
    const { canAnimate, setIsBackdropFailed } = useOffice()
    const isWide = useSyncExternalStore(subscribeToLayout, () => window.matchMedia(WIDE_QUERY).matches, () => null)
    const [isStarted, setIsStarted] = useState(false)
    const [live, setLive] = useState(null)
    // Where the graph was before the current page: { isFull, box }.
    const lastPlace = useRef(null)

    // With reduced motion the still is enough until a visitor chooses Resume.
    if (canAnimate && !isStarted) setIsStarted(true)

    useEffect(() => {
        if (!isStarted || isWide === null) return

        // Each scene gets a new canvas because a released WebGL context cannot be reused.
        const canvas = document.createElement("canvas")
        let isCancelled = false
        let renderer = null
        const resizeObserver = new ResizeObserver(() => renderer?.resize())

        const stop = () => {
            resizeObserver.disconnect()
            renderer?.dispose()
            renderer = null
            canvas.remove()
            setLive(null)
        }
        const fail = (reason) => {
            console.warn("The backdrop is showing its still image.", reason)
            stop()
            setIsBackdropFailed(true)
        }

        const load = async () => {
            try {
                if (!hasWebGL(["webgl2"])) throw new Error("WebGL 2 is unavailable")
                const { createRenderer } = await import("./renderer")
                if (isCancelled) return

                renderer = createRenderer(canvas, isWide ? wide : tall, {
                    background: getComputedStyle(document.body).backgroundColor,
                    onLost: () => fail("The WebGL context was lost"),
                })
                resizeObserver.observe(canvas)
                setLive({ canvas, renderer })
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

    const value = useMemo(() => ({ live, lastPlace }), [live])

    return <BackdropContext.Provider value={value}>{children}</BackdropContext.Provider>
}

export default BackdropProvider
