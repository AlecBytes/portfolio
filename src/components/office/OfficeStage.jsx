"use client"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import clsx from "clsx"
import InlineScript from "@/components/InlineScript"
import { useOffice } from "./OfficeProvider"
import { NIGHT_PREVIEW, PREVIEW_SCRIPT, currentPreview } from "./previews"

// Without a picture, Chrome would draw an outline.
const LAYER = "absolute inset-0 w-full h-full object-contain select-none [&:not([srcset],[src])]:hidden"

// A place the office can appear. It shows a still of the visitor's hour until it holds the live
// canvas, and again if WebGL, a script or a texture fails. className must position it.
const OfficeStage = ({isExpanded = false, sizes, className, ...props}) => {
    const { engine, liveNode, reduceMotion, registerStage } = useOffice()
    const [node, setNode] = useState(null)
    // The server cannot know the hour, so PREVIEW_SCRIPT adds the same pictures to its page.
    const [preview] = useState(() => typeof window === "undefined" ? null : currentPreview())
    const isLive = node !== null && liveNode === node
    const stillRef = useRef(null)
    const wasWaiting = useRef(false)

    useLayoutEffect(() => {
        if (node) return registerStage({ node, isExpanded })
    }, [node, isExpanded, registerStage])

    // The still fades when the 3D room first loads, but not when a loaded room moves between stages.
    useEffect(() => {
        if (!engine) wasWaiting.current = true
    }, [engine])

    useLayoutEffect(() => {
        if (!isLive || !wasWaiting.current) return
        wasWaiting.current = false

        const fade = stillRef.current.animate([
            { opacity: 1, visibility: "visible" },
            { opacity: 0, visibility: "visible" },
        ], { duration: reduceMotion ? 1 : 900, easing: "ease-in-out" })
        // The still covers the canvas until the first frame is on screen, which can take a moment.
        fade.pause()

        let isCancelled = false
        engine.whenPainted().then(() => {
            if (!isCancelled) fade.play()
        })
        return () => {
            isCancelled = true
            fade.cancel()
        }
    }, [isLive, engine, reduceMotion])

    // next/image cannot choose by the hour, and these files are already small and sized.
    /* eslint-disable @next/next/no-img-element */
    return (
        <div ref={setNode} className={clsx("isolate overflow-hidden", className)} {...props}>
            {/* The live scene fits the padding box the same way object-contain does. */}
            <div ref={stillRef} className={clsx("relative z-[1] w-full h-full pointer-events-none", isLive && "invisible")}>
                <img alt="" sizes={sizes} srcSet={preview?.room} fetchPriority="high" draggable={false} suppressHydrationWarning className={LAYER} />
                {/* The season's decorations, if it has any. */}
                <img alt="" sizes={sizes} srcSet={preview?.season ?? undefined} draggable={false} suppressHydrationWarning className={LAYER} />
                <noscript>
                    <img alt="" src={NIGHT_PREVIEW} className={LAYER} />
                </noscript>
            </div>
            <InlineScript html={PREVIEW_SCRIPT} />
        </div>
    )
    /* eslint-enable @next/next/no-img-element */
}

export default OfficeStage
