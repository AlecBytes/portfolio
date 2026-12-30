"use client"
import { useRef, useState, useSyncExternalStore } from "react"
import { Clock, Play, Square } from "lucide-react"
import OfficePanel from "./OfficePanel"
import { useOffice } from "./OfficeProvider"
import { moonPhase } from "./moon"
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

// The lit part of the moon: its right edge, then the line between light and dark. A waning moon is
// the same shape turned around.
const Moon = ({ age }) => {
    const across = Math.cos(2 * Math.PI * age)
    return (
        <svg viewBox="0 0 100 100" className={age > 0.5 ? "-scale-x-100" : undefined}>
            <path d={`M50 0 A50 50 0 0 1 50 100 A${Math.abs(across) * 50} 50 0 0 ${across > 0 ? 0 : 1} 50 0Z`} />
        </svg>
    )
}

const ClockPanel = ({engine, isPaused, onClose}) => {
    const { minutes, isPlaying } = useSyncExternalStore(engine.subscribeToTime, engine.getTime)
    const sliderRef = useRef(null)
    const [moon] = useState(() => moonPhase())
    const { isDay, y } = skyPosition(minutes)
    const time = formatTime(minutes)
    const phase = phaseAt(minutes)

    const handleSliderKeyDown = (event) => {
        const step = { ArrowLeft: -15, ArrowDown: -15, ArrowRight: 15, ArrowUp: 15, PageDown: -60, PageUp: 60 }[event.key]
        if (!step || event.ctrlKey || event.metaKey || event.altKey) return
        event.preventDefault()
        engine.setTime((minutes + step + DAY) % DAY, true)
    }

    return (
        <OfficePanel
            label="Time of day"
            closeLabel="Close the time panel"
            className="office-clock"
            focusRef={sliderRef}
            onClose={onClose}
            title={<span className="block text-[clamp(1.25rem,6.2vw,1.5rem)] font-semibold leading-tight tabular-nums whitespace-nowrap">{time}</span>}
            note={<>{phase}{!isDay && ` · ${moon.name}`}</>}
            action={
                <button
                    type="button"
                    disabled={isPaused}
                    onClick={() => engine.playDay(!isPlaying)}
                    className="office-chip"
                >
                    {isPlaying ? <Square aria-hidden="true" /> : <Play aria-hidden="true" />}
                    {isPlaying ? "Stop" : "Play a day"}
                </button>
            }
        >
            <div className="office-sky" style={{ "--time": minutes / DAY, "--height": `${y}%` }}>
                <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <polyline points={sunPath} />
                    <path d="M0 78 C8 70 15 74 24 77 S38 68 48 74 62 79 70 73 86 70 100 77 V100 H0Z" />
                </svg>
                <span aria-hidden="true" className="office-sky-light" data-moon={isDay ? undefined : ""}>
                    {!isDay && <Moon age={moon.age} />}
                </span>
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
                    <button key={preset.label} type="button" onClick={() => engine.setTime(preset.minutes)} className="office-chip">
                        {preset.label}
                    </button>
                ))}
                <button type="button" onClick={engine.showLocalTime} className="office-chip">
                    <Clock aria-hidden="true" />
                    My time
                </button>
            </div>
        </OfficePanel>
    )
}

// Sets the hour in the room. Not a modal dialog, so the light can be seen changing behind it.
const OfficeClock = () => {
    const { engine, status, isPaused, panel, closePanel } = useOffice()

    return panel === "clock" && engine && status === "ready" && <ClockPanel engine={engine} isPaused={isPaused} onClose={closePanel} />
}

export default OfficeClock
