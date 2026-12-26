"use client"
import React, { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { createPortal } from "react-dom"
import { motion } from 'framer-motion'
import { Volume, Volume2, VolumeX } from "lucide-react"
import { getLevelsAt, loadMusicLevels } from "./musicLevels"

// Changing the track means measuring it again with scripts/music-levels.html.
const TRACK = "/audio/invasion-freebeats.mp3"
const TRACK_LEVELS = "/audio/invasion-freebeats.json"
// The liveliest part of the track, in seconds.
const LIVELY = {start: 24, end: 96}

const STORAGE_KEY = "musicConsent"
const VOLUME_KEY = "musicVolume"
const DEFAULT_VOLUME = 50
const INTERACTION_EVENTS = ["click", "keydown", "touchend"]

// The visitor's saved choice. Music stays off until they turn it on. The in-memory
// copy keeps the toggle working when localStorage is unavailable.
let preference = null
const subscribers = new Set()

const subscribe = (callback) => {
    // Turning music off in one tab turns it off in the others. Turning it on does not
    // spread, so two tabs never start playing together.
    const handleStorage = (event) => {
        if(event.key === STORAGE_KEY && event.newValue === "false"){
            preference = false
            callback()
        }
    }

    subscribers.add(callback)
    window.addEventListener("storage", handleStorage)
    return () => {
        subscribers.delete(callback)
        window.removeEventListener("storage", handleStorage)
    }
}

const getPreference = () => {
    if(preference === null){
        try {
            preference = localStorage.getItem(STORAGE_KEY) === "true"
        } catch {
            preference = false
        }
    }
    return preference
}

const setPreference = (value) => {
    preference = value
    try {
        localStorage.setItem(STORAGE_KEY, String(value))
    } catch {
        // Storage is blocked: the choice lasts until the page reloads.
    }
    subscribers.forEach((callback) => callback())
}

// Percent. Kept in memory too, like the choice above.
let volume = null

const getVolume = () => {
    if(volume === null){
        volume = DEFAULT_VOLUME
        try {
            const saved = localStorage.getItem(VOLUME_KEY)
            if(saved !== null && saved >= 0 && saved <= 100) volume = Number(saved)
        } catch {
            // Storage is blocked: use the default.
        }
    }
    return volume
}

const setVolume = (value) => {
    volume = value
    try {
        localStorage.setItem(VOLUME_KEY, String(value))
    } catch {
        // Storage is blocked: the volume lasts until the page reloads.
    }
    subscribers.forEach((callback) => callback())
}

// iPhones and iPads ignore volume set by a page, so a slider there would do nothing.
let isVolumeAdjustable = null

const canSetVolume = () => {
    if(isVolumeAdjustable === null){
        const probe = new Audio()
        probe.volume = 0.5
        isVolumeAdjustable = probe.volume === 0.5
    }
    return isVolumeAdjustable
}

// Pauses background music while other audio needs the visitor's attention. Music they
// turned on resumes once every hold is released.
let holds = 0

export const holdMusic = () => {
    let isHolding = true
    holds += 1
    subscribers.forEach((callback) => callback())

    return () => {
        if(!isHolding) return
        isHolding = false
        holds -= 1
        subscribers.forEach((callback) => callback())
    }
}

const isMusicHeld = () => holds > 0

// Whether music is on, as the button shows it. A hold does not count as turning it off.
let isOn = false

const setIsOn = (value) => {
    isOn = value
    subscribers.forEach((callback) => callback())
}

const getIsMuted = () => !isOn || !getPreference() || getVolume() === 0

export const useIsMuted = () => useSyncExternalStore(subscribe, getIsMuted, () => true)

// The audio element, for anything that moves with the music or turns it on.
let player = null

const setIsMusicOn = (value) => {
    // Straight from the click, because browsers may block audio that starts any later.
    if(value) player.play().catch(() => {})
    else player.pause()
    setPreference(value)
}

// For the headphones and speakers in the office. Clicking them at volume 0 should be heard too.
export const setIsMuted = (value) => {
    if(!player) return
    if(!value && getVolume() === 0) setVolume(DEFAULT_VOLUME)
    setIsMusicOn(!value)
}

// Null while nothing is audible. Read it every frame instead of subscribing.
export const getMusicLevels = () => player && !player.paused && getVolume() > 0 ? getLevelsAt(player.currentTime) : null

// What Alec hears in his headphones while the site is silent: the same track over and over, but
// only its levels, so nothing plays. Null until they have loaded.
export const getHeadphoneLevels = (seconds) => getLevelsAt(LIVELY.start + seconds % (LIVELY.end - LIVELY.start))
export const loadHeadphoneLevels = () => loadMusicLevels(TRACK_LEVELS)

// The expanded office is a modal dialog, which puts the page's own button out of reach. The
// controls move into this slot while it is mounted. The audio element stays put and keeps playing.
let slot = null
let hasReturned = false

const setSlot = (node) => {
    slot = node
    hasReturned = node === null
    subscribers.forEach((callback) => callback())
}

const getSlot = () => slot
const getHasReturned = () => hasReturned

export const SoundSlot = ({className}) => <div ref={setSlot} className={className} />

const Sound = () => {
    const audioRef = useRef(null)
    const buttonRef = useRef(null)
    const [isPlaying, setIsPlaying] = useState(false)
    const [hasAppeared, setHasAppeared] = useState(false)
    const slot = useSyncExternalStore(subscribe, getSlot, () => null)
    const hasReturned = useSyncExternalStore(subscribe, getHasReturned, () => false)
    const musicEnabled = useSyncExternalStore(subscribe, getPreference, () => false)
    const isHeld = useSyncExternalStore(subscribe, isMusicHeld, () => false)
    const volume = useSyncExternalStore(subscribe, getVolume, () => DEFAULT_VOLUME)
    const hasSlider = useSyncExternalStore(subscribe, canSetVolume, () => false)

    useEffect(() => {
        player = audioRef.current
        return () => {
            player = null
        }
    }, [])

    // Runs before the effect below, so music never starts at full volume.
    useEffect(() => {
        audioRef.current.volume = volume / 100
    }, [volume])

    // Resume music for visitors who opted in. Browsers may block playback until the
    // visitor interacts with the page, so keep trying on interaction until it starts.
    useEffect(() => {
        if(!musicEnabled || isHeld) return

        const audio = audioRef.current

        const removeListeners = () => {
            INTERACTION_EVENTS.forEach((event) => document.removeEventListener(event, handleInteraction))
        }

        const start = () => {
            audio.play().then(removeListeners, () => {})
        }

        function handleInteraction(event){
            // Whatever turns the music on or off handles its own clicks and key presses.
            if(!buttonRef.current?.contains(event.target) && !event.target.closest?.("[data-music-toggle]")) start()
        }

        INTERACTION_EVENTS.forEach((event) => document.addEventListener(event, handleInteraction))
        start()

        return () => {
            removeListeners()
            audio.pause()
        }
    }, [musicEnabled, isHeld])

    const toggle = () => setIsMusicOn(!isPlaying)

    // Raising the volume while music is off also turns it on.
    const changeVolume = (event) => {
        const value = Number(event.target.value)
        setVolume(value)
        if(value > 0 && !musicEnabled) setPreference(true)
    }

    const PlayingIcon = volume === 0 ? Volume : Volume2

    const controls = (
        <div className={`sound-control fixed top-4 right-2.5 xs:right-4 z-50 group ${hasReturned ? "sound-returned" : ""}`}>
        <motion.button

            ref={buttonRef}
            onClick={toggle}
            initial={hasAppeared ? false : {scale: 0}}
            animate={{scale: 1}}
            onAnimationComplete={() => setHasAppeared(true)}
            transition={{delay: 1}}

            className='w-10 h-10 xs:w-14 xs:h-14 text-foreground rounded-full flex items-center justify-center cursor-pointer z-50 p-2.5 xs:p-4 custom-bg'
            aria-label={"Background music"}
            aria-pressed={isPlaying}
            name={"Sound control button"}
        >
        {
            isPlaying ?
            <PlayingIcon className='w-full h-full text-foreground group-hover:text-accent' strokeWidth={1.5} />
            :
            <VolumeX className='w-full h-full text-foreground group-hover:text-accent' strokeWidth={1.5} />

        }
                    
        </motion.button>

            {/* Opens beside the button on hover, tap or keyboard focus, over whatever is there. */}
            {hasSlider && (
                <div className='sound-volume absolute top-0 right-full pr-2'>
                    <div className='flex items-center h-10 xs:h-14 px-3 rounded-full border border-accent/30 bg-background'>
                        <input
                            type="range"
                            min={0}
                            max={100}
                            step={5}
                            value={volume}
                            onChange={changeVolume}
                            aria-label="Music volume"
                            aria-valuetext={`${volume}%`}
                            className='w-16 h-10 accent-accent cursor-pointer rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent'
                        />
                    </div>
                </div>
            )}
        </div>
    )

    return (
        <>
            <audio
                ref={audioRef}
                loop
                preload="none"
                onPlay={() => {
                    loadMusicLevels(TRACK_LEVELS)
                    setIsPlaying(true)
                    setIsOn(true)
                }}
                onPause={() => {
                    setIsPlaying(false)
                    if(!isMusicHeld()) setIsOn(false)
                }}
            >
                <source src={TRACK} type="audio/mpeg" />
                your browser does not support the audio element
            </audio>

            {slot ? createPortal(controls, slot) : controls}
        </>
    )
}

export default Sound
