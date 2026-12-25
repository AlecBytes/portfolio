"use client"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import Image from "next/image"
import clsx from "clsx"
import { useOffice } from "./OfficeProvider"
import poster from "../../../public/office/office-poster.webp"

// A place the office can appear. It shows the still until it holds the live canvas, and
// again if WebGL, a script or a texture fails. className must position it.
const OfficeStage = ({isExpanded = false, sizes, className, ...props}) => {
    const { engine, liveNode, reduceMotion, registerStage } = useOffice()
    const [node, setNode] = useState(null)
    const isLive = node !== null && liveNode === node
    const stillRef = useRef(null)
    const wasWaiting = useRef(false)

    useLayoutEffect(() => {
        if (node) return registerStage({ node, isExpanded })
    }, [node, isExpanded, registerStage])

    // The still shows the night. It fades into the visitor's hour when the 3D room first loads, but
    // not when a loaded room moves between stages.
    useEffect(() => {
        if (!engine) wasWaiting.current = true
    }, [engine])

    useLayoutEffect(() => {
        if (!isLive || !wasWaiting.current) return
        wasWaiting.current = false
        if (reduceMotion) return
        stillRef.current.animate([
            { opacity: 1, visibility: "visible" },
            { opacity: 0, visibility: "visible" },
        ], { duration: 900, easing: "ease-in-out" })
    }, [isLive, reduceMotion])

    return (
        <div ref={setNode} className={clsx("isolate overflow-hidden", className)} {...props}>
            {/* The live scene fits the padding box the same way object-contain does. */}
            <Image
                ref={stillRef}
                src={poster}
                alt=""
                preload
                sizes={sizes}
                draggable={false}
                className={clsx("relative z-[1] w-full h-full object-contain pointer-events-none select-none", isLive && "invisible")}
            />
        </div>
    )
}

export default OfficeStage
