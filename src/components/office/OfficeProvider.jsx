"use client"
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"
import { hasWebGL } from "@/components/hasWebGL"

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

// Runs after the page and its poster have loaded. Safari may lack requestIdleCallback.
const whenIdle = (callback) => {
    let cancelIdle = () => {}

    const schedule = () => {
        if (window.requestIdleCallback) {
            const id = window.requestIdleCallback(callback, { timeout: 2000 })
            cancelIdle = () => window.cancelIdleCallback(id)
        } else {
            const id = setTimeout(callback, 200)
            cancelIdle = () => clearTimeout(id)
        }
    }

    if (document.readyState === "complete") schedule()
    else window.addEventListener("load", schedule, { once: true })

    return () => {
        window.removeEventListener("load", schedule)
        cancelIdle()
    }
}

// Shares one office between the homepage hero, the overlay and /office. The newest
// interactive stage gets the canvas. When it goes away, the canvas returns to the hero.
const OfficeProvider = ({children}) => {
    const reduceMotion = useReducedMotionPreference()
    const [motionChoice, setMotionChoice] = useState(null)
    const [stages, setStages] = useState([])
    const [engine, setEngine] = useState(null)
    const [status, setStatus] = useState("loading")
    const [selection, setSelection] = useState(null)
    const [isStarted, setIsStarted] = useState(false)
    const [isBackdropFailed, setIsBackdropFailed] = useState(false)
    const expandRef = useRef(null)

    const activeStage = stages.filter(({interactive}) => interactive).at(-1) ?? stages.at(-1) ?? null
    const pausePreference = motionChoice ?? reduceMotion
    const isPaused = pausePreference ?? false
    const canAnimate = pausePreference === false
    const isExpanded = activeStage?.interactive ?? false

    // A paused hero looks the same as its poster, so the 3D download waits until it is needed.
    const isNeeded = activeStage !== null && (isExpanded || canAnimate)
    if (isNeeded && !isStarted) setIsStarted(true)

    useEffect(() => {
        if (!isStarted) return

        let isCancelled = false
        let created = null

        const load = async () => {
            try {
                if (!hasWebGL(["webgl2"])) throw new Error("WebGL 2 is unavailable")
                const { createEngine } = await import("./scene/engine")
                if (isCancelled) return

                const nextEngine = await createEngine({
                    onSelect: setSelection,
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
            setStatus("loading")
        }
    }, [isStarted])

    // Layout effects move the canvas before the browser paints.
    useLayoutEffect(() => {
        engine?.setPaused(isPaused)
    }, [engine, isPaused])

    useLayoutEffect(() => {
        engine?.setDialogOpen(selection !== null)
    }, [engine, selection])

    useLayoutEffect(() => {
        if (!engine) return
        if (activeStage) engine.attach(activeStage.node, activeStage)
        else engine.detach()
    }, [engine, activeStage])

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
        isBackdropFailed,
        setIsBackdropFailed,
        liveNode: engine && status === "ready" ? activeStage?.node : null,
        selection,
        expandRef,
        togglePaused: () => setMotionChoice(!isPaused),
        select: setSelection,
        registerStage,
        focusExpand,
    }), [engine, status, isPaused, canAnimate, isExpanded, isBackdropFailed, activeStage, selection, registerStage, focusExpand])

    return <OfficeContext.Provider value={value}>{children}</OfficeContext.Provider>
}

export default OfficeProvider
