"use client"
import clsx from "clsx"
import { Clock, Gamepad2, PartyPopper, Pause, Play, Turtle } from "lucide-react"
import OfficeStage from "./OfficeStage"
import OfficeClock from "./OfficeClock"
import OfficeDialog from "./OfficeDialog"
import OfficeHoliday from "./OfficeHoliday"
import OfficeObjects from "./OfficeObjects"
import { useOffice } from "./OfficeProvider"

const ORBIT_STEP = 0.12
const ZOOM_STEP = 1.2

// Lucide's bone is diagonal and its dog is hard to recognize at this size.
const Bone = () => (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7.5 9.5h9a3 3 0 1 1 4.5 2.5 3 3 0 1 1-4.5 2.5h-9A3 3 0 1 1 3 12a3 3 0 1 1 4.5-2.5z" />
    </svg>
)

const GolfFlag = () => (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 18V3l8 4-8 4" />
        <path d="M7.5 15.8C5 16.3 3 17.2 3 18.3 3 19.8 7 21 12 21s9-1.2 9-2.7c0-1.1-2-2-4.5-2.5" />
    </svg>
)

const PETS = [
    { name: "dog", Icon: Bone },
    { name: "tortoise", Icon: Turtle },
]

// Shows or hides something in the room.
const ShowButton = ({name, isShown, onClick, children}) => {
    const label = `${isShown ? "Hide" : "Show"} ${name}`

    return (
        <button type="button" title={label} onClick={onClick} className={clsx("office-button office-button-compact custom-bg project-card", isShown && "text-accent")}>
            {children}
            <span>{label}</span>
        </button>
    )
}

// The expanded office. The overlay and /office add their own way out.
const OfficeExperience = ({heading: Heading = "h1", children}) => {
    const { engine, status, isPaused, reduceMotion, isBackdropFailed, togglePaused, panel, togglePanel, holiday, isPlaying, toggleGame, pets, togglePet } = useOffice()

    const gameLabel = isPlaying ? "Stop game" : "Play game"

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
                <div className="office-buttons">
                    {(status !== "failed" || !isBackdropFailed) &&
                        <button type="button" onClick={togglePaused} className="office-button custom-bg project-card max-[447px]:px-3">
                            {isPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
                            <span className="max-[447px]:sr-only">{isPaused ? "Resume" : "Pause"}</span><span className="sr-only"> animation</span>
                        </button>
                    }
                    {status !== "failed" &&
                        <button
                            type="button"
                            disabled={status !== "ready"}
                            aria-expanded={panel === "clock"}
                            onClick={() => togglePanel("clock")}
                            className="office-button custom-bg project-card max-[859px]:px-3"
                        >
                            <Clock aria-hidden="true" />
                            <span className="max-[859px]:sr-only">Set time</span>
                        </button>
                    }
                    {status !== "failed" &&
                        <button
                            type="button"
                            title={gameLabel}
                            disabled={status !== "ready"}
                            onClick={toggleGame}
                            className={clsx("office-button office-button-compact custom-bg project-card", isPlaying && "text-accent")}
                        >
                            <Gamepad2 aria-hidden="true" />
                            <span>{gameLabel}</span>
                        </button>
                    }
                    {status === "ready" &&
                        <button
                            type="button"
                            title="Holiday"
                            aria-expanded={panel === "holiday"}
                            onClick={() => togglePanel("holiday")}
                            className={clsx("office-button office-button-compact custom-bg project-card", holiday && "text-accent")}
                        >
                            <PartyPopper aria-hidden="true" />
                            <span>Holiday</span>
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

                {status === "ready" &&
                    <div className="office-buttons md:col-start-3 md:justify-self-end">
                        <button type="button" title="Practice putting" onClick={() => engine.watchPutt(!reduceMotion)} className="office-button custom-bg project-card max-[1359px]:px-3">
                            <GolfFlag />
                            <span className="max-[1359px]:sr-only">Practice putting</span>
                        </button>
                        {PETS.map(({name, Icon}) => (
                            <ShowButton key={name} name={name} isShown={pets[name]} onClick={() => togglePet(name)}>
                                <Icon aria-hidden="true" />
                            </ShowButton>
                        ))}
                    </div>
                }
            </div>

            {children}

            <OfficeClock />
            <OfficeHoliday />
            <OfficeDialog />
        </div>
    )
}

export default OfficeExperience
