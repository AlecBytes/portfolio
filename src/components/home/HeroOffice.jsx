"use client"
import Link from "next/link"
import { Maximize2, Pause, Play } from "lucide-react"
import OfficeStage from "@/components/office/OfficeStage"
import { useOffice } from "@/components/office/OfficeProvider"

const HeroOffice = () => {
    const { status, isPaused, isBackdropFailed, togglePaused, expandRef } = useOffice()

    return (
        <div className="home-hero-office">
            <OfficeStage
                sizes="(min-width: 1440px) 730px, (min-width: 560px) 52vw, 92vw"
                className="home-hero-stage"
                role="img"
                aria-label="Animated 3D scene of Alec coding in his home office with his dog and tortoise nearby"
            />

            <div className="home-hero-controls flex justify-center gap-3">
                {/* One button stops the office and the backdrop, so it stays while either can move. */}
                {(status !== "failed" || !isBackdropFailed) &&
                    <button type="button" onClick={togglePaused} className="office-button custom-bg project-card">
                        {isPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
                        {isPaused ? "Resume" : "Pause"}<span className="sr-only"> background and office animation</span>
                    </button>
                }
                {/* Without JavaScript this opens the standalone page. */}
                <Link ref={expandRef} href="/office" scroll={false} className="office-button custom-bg project-card">
                    <Maximize2 aria-hidden="true" />
                    Expand<span className="sr-only"> the home office</span>
                </Link>
            </div>
        </div>
    )
}

export default HeroOffice
