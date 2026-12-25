"use client"
import { useEffect, useRef, useSyncExternalStore } from "react"
import { Clock, Play, Square, X } from "lucide-react"
import { useOffice } from "./OfficeProvider"
import { DAY, SUNRISE, SUNSET, formatTime, phaseAt, presets } from "./time"

const HORIZON = 72

// The sun's path by day and the moon's by night, in percent of the strip's width and height.
const skyPosition = (minutes) => {
    const hour = minutes / 60
    const isDay = hour > SUNRISE && hour < SUNSET
    const progress = isDay
        ? (hour - SUNRISE) / (SUNSET - SUNRISE)
        : ((hour - SUNSET + 24) % 24) / (24 - SUNSET + SUNRISE)
    return { isDay, y: HORIZON - Math.sin(Math.PI * progress) * (isDay ? 54 : 46) }
}

const sunPath = Array.from({ length: 41 }, (_, i) => {
    const minutes = SUNRISE * 60 + 1 + (i / 40) * ((SUNSET - SUNRISE) * 60 - 2)
    return `${(minutes / DAY) * 100},${skyPosition(minutes).y}`
}).join(" ")

const ClockPanel = ({engine, isPaused, onClose}) => {
    const { minutes, isPlaying } = useSyncExternalStore(engine.subscribeToTime, engine.getTime)
    const sliderRef = useRef(null)
    const opener = useRef(null)
    const { isDay, y } = skyPosition(minutes)
    const time = formatTime(minutes)
    const phase = phaseAt(minutes)

    useEffect(() => {
        opener.current ??= document.activeElement
        sliderRef.current.focus()
    }, [])

    const close = () => {
        opener.current?.focus({ preventScroll: true })
        onClose()
    }

    const handleKeyDown = (event) => {
        // Keeps Escape from also closing the expanded office.
        if (event.key !== "Escape") return
        event.preventDefault()
        event.stopPropagation()
        close()
    }

    const handleSliderKeyDown = (event) => {
        const step = { ArrowLeft: -15, ArrowDown: -15, ArrowRight: 15, ArrowUp: 15, PageDown: -60, PageUp: 60 }[event.key]
        if (!step || event.ctrlKey || event.metaKey || event.altKey) return
        event.preventDefault()
        engine.setTime((minutes + step + DAY) % DAY, true)
    }

    const showLocalTime = () => {
        const now = new Date()
        engine.setTime(now.getHours() * 60 + now.getMinutes())
    }

    return (
        <section aria-label="Time of day" className="office-clock" onKeyDown={handleKeyDown}>
            <div className="flex items-center gap-2">
                <p className="flex-1 min-w-0">
                    <span className="block text-[clamp(1.25rem,6.2vw,1.5rem)] font-semibold leading-tight tabular-nums whitespace-nowrap">{time}</span>
                    <span className="block text-sm text-accent">{phase}</span>
                </p>
                <button
                    type="button"
                    disabled={isPaused}
                    onClick={() => engine.playDay(!isPlaying)}
                    className="office-clock-chip"
                >
                    {isPlaying ? <Square aria-hidden="true" /> : <Play aria-hidden="true" />}
                    {isPlaying ? "Stop" : "Play a day"}
                </button>
                <button type="button" aria-label="Close the time panel" onClick={close} className="office-close custom-bg">
                    <X aria-hidden="true" />
                </button>
            </div>

            <div className="office-sky" style={{ "--time": minutes / DAY, "--height": `${y}%` }}>
                <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <polyline points={sunPath} />
                    <path d="M0 78 C8 70 15 74 24 77 S38 68 48 74 62 79 70 73 86 70 100 77 V100 H0Z" />
                </svg>
                <span aria-hidden="true" className="office-sky-light" data-moon={isDay ? undefined : ""} />
                <input
                    ref={sliderRef}
                    type="range"
                    min={0}
                    max={DAY - 1}
                    value={minutes}
                    aria-label="Time of day"
                    aria-valuetext={`${time}, ${phase}`}
                    onChange={(event) => engine.setTime(Number(event.target.value), true)}
                    onKeyDown={handleSliderKeyDown}
                />
            </div>

            <div className="flex flex-wrap gap-1.5">
                {presets.map((preset) => (
                    <button key={preset.label} type="button" onClick={() => engine.setTime(preset.minutes)} className="office-clock-chip">
                        {preset.label}
                    </button>
                ))}
                <button type="button" onClick={showLocalTime} className="office-clock-chip">
                    <Clock aria-hidden="true" />
                    My time
                </button>
            </div>
        </section>
    )
}

// Sets the hour in the room. Not a modal dialog, so the light can be seen changing behind it.
const OfficeClock = () => {
    const { engine, status, isPaused, isClockOpen, closeClock } = useOffice()

    return isClockOpen && engine && status === "ready" && <ClockPanel engine={engine} isPaused={isPaused} onClose={closeClock} />
}

export default OfficeClock
