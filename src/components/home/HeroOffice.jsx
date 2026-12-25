"use client"
import Link from "next/link"
import { Maximize2 } from "lucide-react"
import OfficeClock from "@/components/office/OfficeClock"
import OfficeDialog from "@/components/office/OfficeDialog"
import OfficeObjects from "@/components/office/OfficeObjects"
import OfficeStage from "@/components/office/OfficeStage"
import { useOffice } from "@/components/office/OfficeProvider"

const HeroOffice = () => {
    const { expandRef, isExpanded } = useOffice()

    return (
        <div className="home-hero-office">
            <OfficeStage
                sizes="(min-width: 1440px) 730px, (min-width: 560px) 52vw, 92vw"
                className="home-hero-stage"
                role="img"
                aria-label="Animated 3D scene of Alec coding in his home office with his dog and tortoise nearby"
            />

            <div className="home-hero-controls flex justify-center gap-3">
                {/* Without JavaScript this opens the standalone page. */}
                <Link ref={expandRef} href="/office" scroll={false} className="office-button custom-bg project-card">
                    <Maximize2 aria-hidden="true" />
                    Expand<span className="sr-only"> the home office</span>
                </Link>
            </div>

            <OfficeObjects />
            {/* The expanded office shows its own. */}
            {!isExpanded && <OfficeClock />}
            {!isExpanded && <OfficeDialog />}
        </div>
    )
}

export default HeroOffice
