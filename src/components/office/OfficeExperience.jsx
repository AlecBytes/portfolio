"use client"
import { useEffect } from "react"
import { Pause, Play } from "lucide-react"
import OfficeStage from "./OfficeStage"
import OfficeDialog from "./OfficeDialog"
import { useOffice } from "./OfficeProvider"
import { roomObjects } from "./content"

const ORBIT_STEP = 0.12
const ZOOM_STEP = 1.2

// The expanded office. The overlay and /office add their own way out.
const OfficeExperience = ({heading: Heading = "h1", children}) => {
    const { engine, status, isPaused, isBackdropFailed, togglePaused, selection, select } = useOffice()

    // A story belongs to the expanded office, so it closes with it.
    useEffect(() => () => select(null), [select])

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
                interactive
                sizes="100vw"
                className="office-stage"
                role="application"
                tabIndex={0}
                aria-label="3D home office. Use the arrow keys to rotate, plus and minus to zoom, and 0 to reset the view."
                onKeyDown={handleKeyDown}
            />

            <Heading id="office-title" className="office-title">Alec&apos;s home office</Heading>

            {/* Keyboard and screen reader access to the objects in the room. Visible on focus. */}
            <ul aria-label="Objects in the room" className="office-objects custom-bg project-card">
                {roomObjects.map(({id, label, isAction}) => (
                    <li key={id}>
                        <button
                            type="button"
                            disabled={isAction && status !== "ready"}
                            onClick={() => isAction ? engine.activate(id) : select(id)}
                        >
                            {label}
                        </button>
                    </li>
                ))}
            </ul>

            <div className="office-toolbar">
                {(status !== "failed" || !isBackdropFailed) &&
                    <button type="button" onClick={togglePaused} className="office-button custom-bg project-card">
                        {isPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
                        {isPaused ? "Resume" : "Pause"}<span className="sr-only"> animation</span>
                    </button>
                }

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

            {selection !== null && <OfficeDialog key={selection} selection={selection} onClose={() => select(null)} />}
        </div>
    )
}

export default OfficeExperience
