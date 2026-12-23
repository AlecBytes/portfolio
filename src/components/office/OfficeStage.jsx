"use client"
import { useLayoutEffect, useState } from "react"
import Image from "next/image"
import clsx from "clsx"
import { useOffice } from "./OfficeProvider"
import poster from "../../../public/office/office-poster.webp"

// A place the office can appear. It shows the still until it holds the live canvas, and
// again if WebGL, a script or a texture fails. className must position it.
const OfficeStage = ({interactive = false, sizes, className, ...props}) => {
    const { liveNode, registerStage } = useOffice()
    const [node, setNode] = useState(null)
    const isLive = node !== null && liveNode === node

    useLayoutEffect(() => {
        if (node) return registerStage({ node, interactive })
    }, [node, interactive, registerStage])

    return (
        <div ref={setNode} className={clsx("isolate overflow-hidden", className)} {...props}>
            {/* The live scene fits the padding box the same way object-contain does. */}
            <Image
                src={poster}
                alt=""
                preload
                sizes={sizes}
                draggable={false}
                className={clsx("w-full h-full object-contain pointer-events-none select-none", isLive && "invisible")}
            />
        </div>
    )
}

export default OfficeStage
