"use client"
import { useRef, useState } from "react"
import Image from "next/image"
import dynamic from "next/dynamic"
import { useInView } from "framer-motion"
import clsx from "clsx"
import ModelBoundary from "@/components/ModelBoundary"
import poster from "../../../public/models/AlecGrad-poster.webp"

const GraduationCanvas = dynamic(() => import("./GraduationCanvas"), { ssr: false })

// Decorative rings, centered on the wizard. Drawn around 0,0 so the sparks orbit the center.
const OrbitRings = () => (
    <svg viewBox="-100 -100 200 200" aria-hidden="true" className="absolute inset-0 w-full h-full -z-20 text-accent">
        <g fill="none" stroke="currentColor" strokeWidth="0.3">
            <circle r="96" strokeOpacity="0.3" />
            <circle r="74" strokeOpacity="0.2" strokeDasharray="1 3" />
        </g>
        <g className="animate-spin-slow" fill="currentColor" fillOpacity="0.8">
            <circle cx="96" r="1.4" />
            <circle cx="-48" cy="83.1" r="1" />
            <circle cx="-48" cy="-83.1" r="1" />
        </g>
    </svg>
)

const GraduationWizard = () => {
    const stageRef = useRef(null)
    const [isLoaded, setIsLoaded] = useState(false)

    // The model sits at the end of the page. It loads as visitors approach and rests offscreen.
    const isVisible = useInView(stageRef, {margin: "300px 0px"})
    const hasBeenVisible = useInView(stageRef, {margin: "300px 0px", once: true})

    return (
        <div
            ref={stageRef}
            role="img"
            aria-label="3D model of Alec Patterson in a graduation cap and gown"
            className="relative isolate overflow-hidden w-full h-[clamp(18rem,52svh,28rem)] lg:h-auto lg:min-h-[24rem] lg:self-stretch"
        >
            <div className="graduation-glow absolute inset-0 -z-20" />
            <OrbitRings />

            {/* A still of the model, shown until the live one is ready or if WebGL is unavailable. */}
            <Image
                src={poster}
                alt=""
                sizes="(min-width: 768px) 400px, 220px"
                className={clsx("absolute inset-0 w-full h-full object-contain transition-opacity duration-500", isLoaded && "opacity-0")}
            />

            <div className={clsx("absolute inset-0 transition-opacity duration-500", !isLoaded && "opacity-0")}>
                {/* A failed model, environment map or script leaves the still image in place. */}
                {hasBeenVisible &&
                    <ModelBoundary onError={() => setIsLoaded(false)}>
                        <GraduationCanvas isVisible={isVisible} onLoad={() => setIsLoaded(true)} />
                    </ModelBoundary>
                }
            </div>
        </div>
    )
}

export default GraduationWizard
