"use client"
import { Clock, Pause, Play } from "lucide-react"
import OfficeStage from "./OfficeStage"
import OfficeClock from "./OfficeClock"
import OfficeDialog from "./OfficeDialog"
import OfficeObjects from "./OfficeObjects"
import { useOffice } from "./OfficeProvider"

const ORBIT_STEP = 0.12
const ZOOM_STEP = 1.2

// The expanded office. The overlay and /office add their own way out.
const OfficeExperience = ({heading: Heading = "h1", children}) => {
    const { engine, status, isPaused, isBackdropFailed, togglePaused, isClockOpen, toggleClock } = useOffice()

    const handleKeyDown = (event) => {
        if (!engine || event.ctrlKey || event.metaKey || event.altKey) return

        const actions = {
            ArrowLeft: () => engine.orbit(-ORBIT_STEP, 0),
            ArrowRight: () => engine.orbit(ORBIT_STEP, 0),
            ArrowUp: () => engine.orbit(0, -ORBIT_STEP),
            ArrowDown: () => engine.orbit(0, ORBIT_STEP),
            "+": () => engine.zoomBy(ZOOM_STEP),
            "=": () => engine.zoomBy(ZOOM_STEP),
            "-": () => engine.zoomBy(1 / ZOOM_STEP),
            "0": () => engine.resetView(),
        }
        const action = actions[event.key]
        if (!action) return
        event.preventDefault()
        action()
    }

    return (
        <div className="office">
            <OfficeStage
                isExpanded
                sizes="100vw"
                className="office-stage"
                role="application"
                tabIndex={0}
                aria-label="3D home office. Use the arrow keys to rotate, plus and minus to zoom, and 0 to reset the view."
                onKeyDown={handleKeyDown}
            />

            <Heading id="office-title" className="office-title">Alec&apos;s home office</Heading>

            <OfficeObjects />

            <div className="office-toolbar">
                <div className="flex gap-2">
                    {(status !== "failed" || !isBackdropFailed) &&
                        <button type="button" onClick={togglePaused} className="office-button custom-bg project-card">
                            {isPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
                            {isPaused ? "Resume" : "Pause"}<span className="sr-only"> animation</span>
                        </button>
                    }
                    {status !== "failed" &&
                        <button
                            type="button"
                            disabled={status !== "ready"}
                            aria-expanded={isClockOpen}
                            onClick={toggleClock}
                            className="office-button custom-bg project-card"
                        >
                            <Clock aria-hidden="true" />
                            Set time
                        </button>
                    }
                </div>

                <p role="status" className="office-hint">
                    {status === "loading" && "Loading the 3D room…"}
                    {status === "failed" && "3D is unavailable. Showing a still preview."}
                    {status === "ready" &&
                        <span className="[@media(max-height:500px)]:sr-only">
                            <span className="[@media(pointer:coarse)]:hidden">Drag to orbit · Scroll to zoom · Click objects</span>
                            <span className="hidden [@media(pointer:coarse)]:inline">Drag to orbit · Pinch to zoom · Tap objects</span>
                        </span>
                    }
                </p>
            </div>

            {children}

            <OfficeClock />
            <OfficeDialog />
        </div>
    )
}

export default OfficeExperience
