"use client"
import { Component, useState } from "react"
import Image from "next/image"
import dynamic from "next/dynamic"
import clsx from "clsx"
import poster from "../../../public/models/AlecGrad-poster.webp"

// Keeps three.js out of the homepage's first load.
const HeroCanvas = dynamic(() => import("./HeroCanvas"), { ssr: false })

// A failed model, environment map, or script download leaves the still image in place.
class ModelBoundary extends Component {
    state = { hasError: false }

    static getDerivedStateFromError() {
        return { hasError: true }
    }

    componentDidCatch() {
        this.props.onError()
    }

    render() {
        return this.state.hasError ? null : this.props.children
    }
}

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

const HeroWizard = () => {
    const [isLoaded, setIsLoaded] = useState(false)

    return (
        <div
            role="img"
            aria-label="3D model of Alec Patterson in a graduation cap and gown"
            className="home-hero-stage"
        >
            <div className="home-hero-glow absolute inset-0 -z-20" />
            <OrbitRings />

            {/* A still of the model, shown until the live one is ready or if WebGL is unavailable. */}
            <Image
                src={poster}
                alt=""
                loading="eager"
                sizes="(min-width: 768px) 400px, 220px"
                className={clsx("absolute inset-0 w-full h-full object-contain transition-opacity duration-500", isLoaded && "opacity-0")}
            />

            <div className={clsx("absolute inset-0 transition-opacity duration-500", !isLoaded && "opacity-0")}>
                <ModelBoundary onError={() => setIsLoaded(false)}>
                    <HeroCanvas onLoad={() => setIsLoaded(true)} />
                </ModelBoundary>
            </div>
        </div>
    )
}

export default HeroWizard
