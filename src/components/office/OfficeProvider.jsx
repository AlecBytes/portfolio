"use client"
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"
import { hasWebGL } from "@/components/hasWebGL"
import { whenIdle } from "@/components/whenIdle"
import { getHeadphoneLevels, getMusicLevels, loadHeadphoneLevels, setIsMuted, useIsMuted } from "@/components/Sound"
import { WATCH } from "./content"
import { requestPictures } from "./pictures"
import { TRANSITION_MS } from "./transition"

const TRANSITION = { duration: TRANSITION_MS, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }

// The room's shape in office-poster.webp. The live scene fits its stage the same way.
const ROOM_ASPECT = 1.17

const OfficeContext = createContext(null)

export const useOffice = () => useContext(OfficeContext)

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"

const subscribeToMotion = (callback) => {
    const query = window.matchMedia(REDUCED_MOTION)
    query.addEventListener("change", callback)
    return () => query.removeEventListener("change", callback)
}

// Null until the browser reports a preference, so nothing loads on a guess.
const useReducedMotionPreference = () => useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => null
)

// Where the room sits on screen, inside the stage's padding and including any animation.
const measureRoom = (stage) => {
    const box = stage.getBoundingClientRect()
    const css = getComputedStyle(stage)
    const scale = box.width / stage.offsetWidth
    const [top, right, bottom, left] = [css.paddingTop, css.paddingRight, css.paddingBottom, css.paddingLeft]
        .map((value) => parseFloat(value) * scale)
    const width = box.width - left - right
    const height = box.height - top - bottom
    return {
        x: box.left + left + width / 2,
        y: box.top + top + height / 2,
        width: Math.min(width, height * ROOM_ASPECT),
    }
}

// Plays a stage from where the room was to where it is now.
const moveRoom = (stage, from) => {
    // An earlier move may still be playing if the visitor reversed midway.
    stage.getAnimations().forEach((animation) => animation.cancel())
    const box = stage.getBoundingClientRect()
    const to = measureRoom(stage)
    const scale = from.width / to.width
    const x = from.x - box.left - (to.x - box.left) * scale
    const y = from.y - box.top - (to.y - box.top) * scale
    stage.animate([
        { transformOrigin: "0 0", transform: `translate(${x}px, ${y}px) scale(${scale})` },
        { transformOrigin: "0 0", transform: "none" },
    ], TRANSITION)
}

// Shares one office between the homepage hero, the overlay and /office. The newest
// expanded stage gets the canvas. When it goes away, the canvas returns to the hero.
const OfficeProvider = ({children}) => {
    const reduceMotion = useReducedMotionPreference()
    const isMuted = useIsMuted()
    const [motionChoice, setMotionChoice] = useState(null)
    const [stages, setStages] = useState([])
    const [engine, setEngine] = useState(null)
    const [status, setStatus] = useState("loading")
    const [selection, setSelection] = useState(null)
    const [isClockOpen, setIsClockOpen] = useState(false)
    const [isHatOn, setIsHatOn] = useState(true)
    const [isPlaying, setIsPlaying] = useState(false)
    // Not drawn until a visitor asks, so the homepage loads and runs faster.
    const [pets, setPets] = useState({ dog: false, tortoise: false })
    const [storyStage, setStoryStage] = useState(null)
    const [isStarted, setIsStarted] = useState(false)
    const [isBackdropFailed, setIsBackdropFailed] = useState(false)
    const expandRef = useRef(null)
    const leavingRoom = useRef(null)
    const lastStage = useRef(null)

    const activeStage = stages.filter((stage) => stage.isExpanded).at(-1) ?? stages.at(-1) ?? null
    const pausePreference = motionChoice ?? reduceMotion
    const isPaused = pausePreference ?? false
    const canAnimate = pausePreference === false
    const isExpanded = activeStage?.isExpanded ?? false

    // A story or the time panel closes with the hero, overlay or page it was opened from.
    if (activeStage !== storyStage) {
        setStoryStage(activeStage)
        setSelection(null)
        setIsClockOpen(false)
    }

    // A paused hero looks the same as its poster, so the 3D download waits until it is needed.
    const isNeeded = activeStage !== null && (isExpanded || canAnimate)
    if (isNeeded && !isStarted) setIsStarted(true)

    // Also true until the browser reports a motion preference, because the room may be about to load.
    const isRoomLoading = reduceMotion === null || (isStarted && status === "loading")

    useEffect(() => {
        if (!isStarted) return

        let isCancelled = false
        let created = null

        const load = async () => {
            try {
                if (!hasWebGL(["webgl2"])) throw new Error("WebGL 2 is unavailable")
                const { createEngine } = await import("./scene/engine")
                if (isCancelled) return

                // The pictures download while the room is built, which keeps the page busy. Any
                // earlier, they would slow down a visitor who follows a link.
                requestPictures()
                await new Promise((resolve) => setTimeout(resolve))
                if (isCancelled) return

                const nextEngine = await createEngine({
                    // The watch and the wall clock open a panel beside the room, so the light can be seen changing.
                    onSelect: (id) => id === WATCH ? setIsClockOpen(true) : setSelection(id),
                    onMute: setIsMuted,
                    onPlay: setIsPlaying,
                    getMusicLevels,
                    getHeadphoneLevels,
                    onLost: () => setStatus("failed"),
                    onRestored: () => setStatus("ready"),
                })
                if (isCancelled) {
                    nextEngine.dispose()
                    return
                }
                created = nextEngine
                setEngine(nextEngine)
                setStatus("ready")
            } catch (error) {
                if (isCancelled) return
                console.warn("The office is showing its still image.", error)
                setStatus("failed")
            }
        }

        const cancelIdle = whenIdle(load)
        return () => {
            isCancelled = true
            cancelIdle()
            created?.dispose()
            setEngine(null)
            setIsPlaying(false)
            setStatus("loading")
        }
    }, [isStarted])

    // Layout effects move the canvas before the browser paints.
    useLayoutEffect(() => {
        engine?.setPaused(isPaused)
    }, [engine, isPaused])

    // Without them the lights on his headphones glow and stay still.
    useEffect(() => {
        if (engine && !isPaused) loadHeadphoneLevels()
    }, [engine, isPaused])

    // Alec wears his headphones while the site is silent. The speakers light up when it is not.
    useLayoutEffect(() => {
        engine?.setMuted(isMuted)
    }, [engine, isMuted])

    useLayoutEffect(() => {
        engine?.setHat(isHatOn)
    }, [engine, isHatOn])

    useLayoutEffect(() => {
        engine?.setPets(pets)
    }, [engine, pets])

    useLayoutEffect(() => {
        engine?.setDialogOpen(selection !== null)
    }, [engine, selection])

    useLayoutEffect(() => {
        if (!engine) return
        if (activeStage) engine.attach(activeStage.node, activeStage)
        else engine.detach()
    }, [engine, activeStage])

    // Expanding starts from the hero, which stays mounted under the overlay. Closing starts from
    // the place that the overlay recorded before it closed.
    useLayoutEffect(() => {
        const previous = lastStage.current
        const room = leavingRoom.current
        lastStage.current = activeStage
        leavingRoom.current = null
        if (!activeStage || !previous || reduceMotion) return

        if (room) moveRoom(activeStage.node, room)
        else if (activeStage.isExpanded && previous.node.isConnected && previous !== activeStage) {
            moveRoom(activeStage.node, measureRoom(previous.node))
        }
    }, [activeStage, reduceMotion])

    // Call while the overlay is still on screen.
    const rememberRoom = useCallback(() => {
        const stage = lastStage.current?.node
        if (stage?.offsetWidth) leavingRoom.current = measureRoom(stage)
    }, [])

    const registerStage = useCallback((stage) => {
        setStages((current) => [...current, stage])
        return () => setStages((current) => current.filter((item) => item !== stage))
    }, [])

    const focusExpand = useCallback(() => {
        expandRef.current?.focus({ preventScroll: true })
    }, [])

    const value = useMemo(() => ({
        engine,
        status,
        isPaused,
        canAnimate,
        isExpanded,
        isRoomLoading,
        isBackdropFailed,
        setIsBackdropFailed,
        reduceMotion,
        liveNode: engine && status === "ready" ? activeStage?.node : null,
        selection,
        isClockOpen,
        closeClock: () => setIsClockOpen(false),
        toggleClock: () => setIsClockOpen(!isClockOpen),
        hasHat: engine?.hasHat ?? false,
        isHatOn,
        toggleHat: () => setIsHatOn(!isHatOn),
        isPlaying,
        toggleGame: () => engine.playGame(!isPlaying, !reduceMotion),
        pets,
        togglePet: (name) => setPets({ ...pets, [name]: !pets[name] }),
        expandRef,
        togglePaused: () => setMotionChoice(!isPaused),
        select: setSelection,
        registerStage,
        focusExpand,
        rememberRoom,
    }), [engine, status, isPaused, canAnimate, isExpanded, isRoomLoading, isBackdropFailed, reduceMotion, activeStage, selection, isClockOpen, isHatOn, isPlaying, pets, registerStage, focusExpand, rememberRoom])

    return <OfficeContext.Provider value={value}>{children}</OfficeContext.Provider>
}

export default OfficeProvider
