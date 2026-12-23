"use client"
import { Pause, Play } from "lucide-react"
import { useOffice } from "@/components/office/OfficeProvider"

// Stops the backdrop and the office. Sits beside the sound button, which it matches.
const PauseButton = ({hasOffice}) => {
    const { status, isPaused, isBackdropFailed, togglePaused } = useOffice()
    const Icon = isPaused ? Play : Pause
    const label = `${isPaused ? "Resume" : "Pause"} background${hasOffice ? " and office" : ""} animation`

    // One button stops both, so it stays while either can move.
    if (isBackdropFailed && (!hasOffice || status === "failed")) return null

    return (
        <button
            type="button"
            onClick={togglePaused}
            aria-label={label}
            title={label}
            className="home-pause custom-bg flex items-center justify-center rounded-full hover:text-accent"
        >
            <Icon className="w-full h-full" strokeWidth={1.5} aria-hidden="true" />
        </button>
    )
}

export default PauseButton
