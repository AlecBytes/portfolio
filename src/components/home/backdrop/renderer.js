import {
    FLOOR_SIGNAL_START, GRID_COLOR, NODE_COLOR, ROUTE_COLOR, floorColumns, floorPoint, floorRows,
    floorSignalPath, linkOpacity, nodeOpacity, nodeRadius, shortestPath,
} from "./graph"

// About 30 frames per second, like the office.
const FRAME_MS = 30

const PULSE_SPEED = 0.22 // Backdrop heights per second.
const REST_SECONDS = 2.5
const FADE_SECONDS = 1
const FLOOR_STEP_SECONDS = 0.7
const MIN_ROUTE_VERTICES = 4
const DRIFT = 7
const PARALLAX = 14

// Draws the live backdrop. It starts on the same frame as BackdropStill.
export const createRenderer = (canvas, scene) => {
    const context = canvas.getContext("2d")
    if (!context) throw new Error("Canvas 2D is unavailable")

    const { nodes, links, neighbors, floor } = scene
    const rows = floorRows(floor)
    const columns = floorColumns(floor)
    const signalPath = floorSignalPath(floor)
    const lengths = new Map(links.flatMap(({ a, b, length }) => [[`${a}-${b}`, length], [`${b}-${a}`, length]]))

    let width = 0
    let height = 0
    let time = 0
    let frame = 0
    let last = 0
    let signalStep = FLOOR_SIGNAL_START
    let rest = REST_SECONDS
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 }

    const createRoute = (path) => {
        const steps = path.slice(1).map((id, index) => lengths.get(`${path[index]}-${id}`))
        return { path, steps, total: steps.reduce((sum, step) => sum + step, 0), progress: 0, opacity: 1 }
    }

    let route = createRoute(shortestPath(neighbors, ...scene.route))
    route.progress = route.total
    let fading = null

    const startRoute = (start) => {
        const paths = nodes.map((_, id) => shortestPath(neighbors, start, id))
        const longest = Math.max(...paths.map(({ length }) => length))
        const choices = paths.filter(({ length }) => length >= Math.min(MIN_ROUTE_VERTICES, longest))
        fading = route
        route = createRoute(choices[Math.floor(Math.random() * choices.length)])
        rest = REST_SECONDS
    }

    const update = (delta) => {
        time += delta
        signalStep = (signalStep + delta / FLOOR_STEP_SECONDS) % signalPath.length
        const ease = 1 - Math.exp(-delta * 4)
        pointer.x += (pointer.targetX - pointer.x) * ease
        pointer.y += (pointer.targetY - pointer.y) * ease

        if (fading) {
            fading.opacity -= delta / FADE_SECONDS
            if (fading.opacity <= 0) fading = null
        }
        if (route.progress < route.total) {
            route.progress = Math.min(route.total, route.progress + delta * PULSE_SPEED)
        } else {
            rest -= delta
            if (rest <= 0) startRoute(route.path.at(-1))
        }
    }

    // Drift is zero at the start, where the still is.
    const place = ({ x, y, depth }, index) => ({
        x: x * width + depth * (Math.sin(time * (0.35 + index % 5 * 0.06)) * DRIFT - pointer.x * PARALLAX),
        y: y * height + depth * (Math.sin(time * (0.3 + index % 7 * 0.05)) * DRIFT - pointer.y * PARALLAX),
    })

    const mix = (from, to, amount) => ({
        x: from.x + (to.x - from.x) * amount,
        y: from.y + (to.y - from.y) * amount,
    })

    const line = (from, to) => {
        context.beginPath()
        context.moveTo(from.x, from.y)
        context.lineTo(to.x, to.y)
        context.stroke()
    }

    const dot = ({ x, y }, radius, color, opacity) => {
        context.globalAlpha = opacity
        context.fillStyle = color
        context.beginPath()
        context.arc(x, y, radius, 0, Math.PI * 2)
        context.fill()
    }

    const drawFloor = () => {
        const shift = -pointer.x * PARALLAX * 0.4
        const onScreen = ({ x, y }) => ({ x: x * width + shift, y: y * height })

        context.lineWidth = 1
        context.strokeStyle = GRID_COLOR
        rows.forEach(({ y, opacity }) => {
            context.globalAlpha = opacity
            line({ x: 0, y: y * height }, { x: width, y: y * height })
        })

        const fade = context.createLinearGradient(0, floor.horizon * height, 0, height)
        fade.addColorStop(0, `${GRID_COLOR}00`)
        fade.addColorStop(1, `${GRID_COLOR}cc`)
        context.globalAlpha = 1
        context.strokeStyle = fade
        columns.forEach(({ from, to }) => line(onScreen(from), onScreen(to)))

        // The signal rests at the last crossing while it fades out.
        const step = Math.floor(signalStep)
        const crossing = (index) => onScreen(floorPoint(floor, ...signalPath[Math.min(index, signalPath.length - 1)]))
        const signal = mix(crossing(step), crossing(step + 1), signalStep - step)
        const opacity = Math.min(1, signalStep, signalPath.length - signalStep)
        dot(signal, 7, ROUTE_COLOR, 0.18 * opacity)
        dot(signal, 2.5, ROUTE_COLOR, opacity)
    }

    const drawRoute = ({ path, steps, total, progress, opacity }, points) => {
        let remaining = progress
        let head = points[path[0]]
        const visited = [path[0]]

        context.strokeStyle = ROUTE_COLOR
        context.lineWidth = 1.75
        context.globalAlpha = 0.85 * opacity
        steps.forEach((length, index) => {
            if (remaining <= 0) return
            const from = points[path[index]]
            head = mix(from, points[path[index + 1]], Math.min(1, remaining / length))
            line(from, head)
            if (remaining >= length - 1e-9) visited.push(path[index + 1])
            remaining -= length
        })
        visited.forEach((id) => {
            const radius = nodeRadius(nodes[id].depth)
            dot(points[id], radius + 5, ROUTE_COLOR, 0.18 * opacity)
            dot(points[id], radius, ROUTE_COLOR, opacity)
        })
        if (progress < total) {
            dot(head, 11, ROUTE_COLOR, 0.16 * opacity)
            dot(head, 3.5, ROUTE_COLOR, opacity)
        }
    }

    const draw = () => {
        const points = nodes.map(place)
        context.clearRect(0, 0, width, height)
        drawFloor()

        context.lineWidth = 1
        context.strokeStyle = GRID_COLOR
        links.forEach(({ a, b, depth }) => {
            context.globalAlpha = linkOpacity(depth)
            line(points[a], points[b])
        })
        nodes.forEach(({ depth }, index) => dot(points[index], nodeRadius(depth), NODE_COLOR, nodeOpacity(depth)))
        if (fading) drawRoute(fading, points)
        drawRoute(route, points)
    }

    const tick = (now) => {
        frame = requestAnimationFrame(tick)
        if (now - last < FRAME_MS) return
        update(last ? Math.min(0.1, (now - last) / 1000) : 0)
        last = now
        draw()
    }

    return {
        resize() {
            const ratio = Math.min(2, window.devicePixelRatio)
            width = canvas.clientWidth
            height = canvas.clientHeight
            canvas.width = Math.round(width * ratio)
            canvas.height = Math.round(height * ratio)
            context.setTransform(ratio, 0, 0, ratio, 0, 0)
            draw()
        },
        setRunning(isRunning) {
            if (isRunning && !frame) {
                last = 0
                frame = requestAnimationFrame(tick)
            } else if (!isRunning && frame) {
                cancelAnimationFrame(frame)
                frame = 0
            }
        },
        // From -1 to 1 across the backdrop. The scene leans away from the pointer.
        lean(x, y) {
            pointer.targetX = x
            pointer.targetY = y
        },
        startNear(x, y) {
            const distances = nodes.map(place).map((point) => Math.hypot(point.x - x, point.y - y))
            startRoute(distances.indexOf(Math.min(...distances)))
        },
    }
}
