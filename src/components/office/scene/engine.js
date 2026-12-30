import { LoadingManager } from "three-office"
import { localHour } from "../time"
import { TRANSITION_MS } from "../transition"
import { createRoom } from "./room"

// The stills in public/office/previews show the room at this moment, so everything stays in place
// when the live scene replaces them.
const SCENE_START = 18
const AGENT_START = 25

// About 30 frames per second.
const FRAME_MS = 30

// Owns the only office renderer. React attaches its canvas to one host at a time: the
// homepage hero, the overlay or the standalone page. holiday is the one it opens with, or null.
export async function createEngine({ holiday, onSelect, onMute, onPlay, onLost, onRestored, getMusicLevels, getHeadphoneLevels }) {
    const assets = new LoadingManager()
    const texturesLoaded = new Promise((resolve, reject) => {
        assets.onLoad = resolve
        assets.onError = (url) => reject(new Error(`Could not load ${url}`))
    })
    let time = { minutes: Math.floor(localHour() * 60), isPlaying: false }
    const timeListeners = new Set()
    const room = createRoom({
        openingHoliday: holiday,
        select: onSelect,
        mute: onMute,
        onPlay,
        assets,
        onTime: (next) => {
            time = next
            timeListeners.forEach((listener) => listener())
        },
        onInput: () => {
            updateLoop()
            if (!frame) draw()
        },
    })

    // Settle both before disposing. Three.js throws if a renderer goes away mid-compile.
    const results = await Promise.allSettled([texturesLoaded, room.ready()])
    const failure = results.find(({ status }) => status === "rejected")
    if (failure) {
        room.dispose()
        throw failure.reason
    }

    let sceneTime = SCENE_START
    let agentTime = AGENT_START
    let host = null
    let isExpanded = false
    let isPaused = true
    let isDialogOpen = false
    let isVisible = false
    let isLost = false
    let frame = 0
    let last = 0
    let sharpenTimer = null

    const draw = (delta = 0) => {
        if (host && !isLost) room.render(sceneTime, agentTime, delta, !isPaused, getMusicLevels(), getHeadphoneLevels(agentTime - AGENT_START))
    }

    const tick = (now) => {
        frame = requestAnimationFrame(tick)
        if (now - last < FRAME_MS) return

        const delta = last ? Math.min(0.1, (now - last) / 1000) : 0
        last = now
        if (!isPaused) {
            sceneTime += Math.min(0.06, delta)
            agentTime += delta
        }
        draw(delta)
        updateLoop()
    }

    // An expanded room keeps drawing while paused so visitors can still look around. A paused
    // hero draws only while a visitor turns it or something they started plays out.
    const updateLoop = () => {
        const shouldRun = host && isVisible && !isLost && !document.hidden && !isDialogOpen && (isExpanded || !isPaused || room.isBusy())
        if (shouldRun && !frame) {
            last = 0
            frame = requestAnimationFrame(tick)
        } else if (!shouldRun && frame) {
            cancelAnimationFrame(frame)
            frame = 0
        }
    }

    const handleLost = () => {
        isLost = true
        updateLoop()
        onLost()
    }
    const handleRestored = () => {
        isLost = false
        draw()
        updateLoop()
        onRestored()
    }

    const intersectionObserver = new IntersectionObserver((entries) => {
        isVisible = entries.at(-1).isIntersecting
        updateLoop()
    })
    const resizeObserver = new ResizeObserver(() => {
        room.remeasure()
        if (!frame) draw()
    })
    document.addEventListener("visibilitychange", updateLoop)
    room.canvas.addEventListener("webglcontextlost", handleLost)
    room.canvas.addEventListener("webglcontextrestored", handleRestored)

    const detach = () => {
        intersectionObserver.disconnect()
        resizeObserver.disconnect()
        host = null
        room.canvas.remove()
        updateLoop()
    }

    return {
        attach(nextHost, stage) {
            detach()
            host = nextHost
            isExpanded = stage.isExpanded
            isVisible = true
            room.attach(host, isExpanded, !isPaused)
            draw()
            intersectionObserver.observe(host)
            resizeObserver.observe(host)
            updateLoop()
            // Once, after the move has finished, so it stays smooth.
            if (isExpanded) sharpenTimer ??= setTimeout(room.sharpenPictures, TRANSITION_MS)
        },
        detach,
        // Resolves once the graphics card has finished the last frame and the page can show it. The first
        // frame takes longest, because every texture goes to the card with it.
        whenPainted: () => new Promise((resolve) => {
            const gl = room.canvas.getContext("webgl2")
            const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
            gl.flush()
            const check = () => {
                const isDone = gl.isContextLost() || gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.SIGNALED
                if (isDone) gl.deleteSync(sync)
                requestAnimationFrame(isDone ? resolve : check)
            }
            requestAnimationFrame(check)
        }),
        setPaused(value) {
            isPaused = value
            updateLoop()
        },
        // While paused, the headphones and speaker lights change at once instead of in motion.
        setMuted(value) {
            room.setMuted(value)
            if (!frame) draw()
        },
        // A name from holidays/index.js, or null. It appears once its file has loaded.
        async setHoliday(name) {
            await room.setHoliday(name)
            if (!frame) draw()
        },
        // Which of the dog and the tortoise to draw, as { dog, tortoise }.
        setPets(value) {
            room.setPets(value)
            if (!frame) draw()
        },
        setDialogOpen(value) {
            isDialogOpen = value
            updateLoop()
        },
        // The same object until the minute changes, for useSyncExternalStore.
        getTime: () => time,
        subscribeToTime(listener) {
            timeListeners.add(listener)
            return () => timeListeners.delete(listener)
        },
        setTime: room.setTime,
        showLocalTime: room.showLocalTime,
        // Moves the time to just before midnight or, without motion, to midnight itself.
        toMidnight: room.toMidnight,
        playDay: room.playDay,
        activate: room.activate,
        // Starts or stops a game, and moves the camera to it and back.
        playGame: room.playGame,
        // Plays a putt and shows it from behind the ball.
        watchPutt: room.watchPutt,
        orbit: room.orbit,
        zoomBy: room.zoomBy,
        resetView: room.resetView,
        dispose() {
            clearTimeout(sharpenTimer)
            detach()
            document.removeEventListener("visibilitychange", updateLoop)
            room.canvas.removeEventListener("webglcontextlost", handleLost)
            room.canvas.removeEventListener("webglcontextrestored", handleRestored)
            room.dispose()
        },
    }
}
