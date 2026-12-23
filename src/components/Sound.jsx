"use client"
import React, { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { motion } from 'framer-motion'
import { Volume2, VolumeX } from "lucide-react"

const STORAGE_KEY = "musicConsent"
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

const Sound = () => {
    const audioRef = useRef(null)
    const buttonRef = useRef(null)
    const [isPlaying, setIsPlaying] = useState(false)
    const musicEnabled = useSyncExternalStore(subscribe, getPreference, () => false)
    const isHeld = useSyncExternalStore(subscribe, isMusicHeld, () => false)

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
            // The toggle handles its own clicks and key presses.
            if(!buttonRef.current?.contains(event.target)) start()
        }

        INTERACTION_EVENTS.forEach((event) => document.addEventListener(event, handleInteraction))
        start()

        return () => {
            removeListeners()
            audio.pause()
        }
    }, [musicEnabled, isHeld])

    const toggle = () => {
        if(isPlaying){
            audioRef.current.pause()
            setPreference(false)
        }else{
            audioRef.current.play().catch(() => {})
            setPreference(true)
        }
    }

    return (
        <div className='sound-control fixed top-4 right-2.5 xs:right-4 z-50 group'>

            <audio
                ref={audioRef}
                loop
                preload="none"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
            >
                <source src={"/audio/birds39-forest-20772.mp3"} type="audio/mpeg" />
                your browser does not support the audio element
            </audio>
            
        <motion.button

            ref={buttonRef}
            onClick={toggle}
            initial={{scale: 0}}
            animate={{scale: 1}}
            transition={{delay: 1}}

            className='w-10 h-10 xs:w-14 xs:h-14 text-foreground rounded-full flex items-center justify-center cursor-pointer z-50 p-2.5 xs:p-4 custom-bg'
            aria-label={"Background music"}
            aria-pressed={isPlaying}
            name={"Sound control button"}
        >
        {
            isPlaying ?
            <Volume2 className='w-full h-full text-foreground group-hover:text-accent' strokeWidth={1.5} />
            :
            <VolumeX className='w-full h-full text-foreground group-hover:text-accent' strokeWidth={1.5} />

        }
                    
        </motion.button>
        </div>
    )
}

export default Sound
