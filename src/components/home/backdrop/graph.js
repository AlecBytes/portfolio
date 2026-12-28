// The hero's 3D graph. One unit is half the backdrop's height at z = 0. Positive z is
// nearer. The still and the live scene share this geometry, camera and starting point.

// Matches the breakpoints where .home-hero-grid has two columns.
export const WIDE_QUERY = "(min-width: 768px), (min-width: 560px) and (max-height: 500px)"

export const CAMERA_DISTANCE = 3.4
// Very wide windows scale by width instead, so the graph still reaches both sides.
export const WIDTH_IN_UNITS = 4.2

// Waiting, on the current path, and finished.
export const COLORS = {
    node: { idle: "#A878EE", open: "#50FA7B", done: "#3FA98A" },
    edge: { idle: "#6B3F9C", open: "#50FA7B", done: "#2F7D6B" },
}

// Always gives the same numbers for the same seed, so every visit gets the same graph.
const createRandom = (seed) => {
    let state = seed
    return () => {
        state = (state + 0x6D2B79F5) | 0
        let value = Math.imul(state ^ (state >>> 15), 1 | state)
        value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
        return ((value ^ (value >>> 14)) >>> 0) / 4294967296
    }
}

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)

const CANDIDATES = 14

const createGraph = ({ count, size, radius, seed, start }) => {
    const random = createRandom(seed)
    const nodes = []

    // Keep the candidate farthest from its neighbors, for an even but irregular spread.
    while (nodes.length < count) {
        const candidates = Array.from({ length: CANDIDATES }, () => ({
            x: (random() * 2 - 1) * size.x,
            y: (random() * 2 - 1) * size.y,
            z: (random() * 2 - 1) * size.z,
        }))
        const room = candidates.map((point) => Math.min(...nodes.map((node) => distance(node, point))))
        nodes.push(candidates[room.indexOf(Math.max(...room))])
    }
    nodes.forEach((node) => {
        node.radius = radius * (1 + random())
    })

    const edges = []
    const neighbors = nodes.map(() => [])
    const connect = (a, b) => {
        if (neighbors[a].some(({ id }) => id === b)) return
        neighbors[a].push({ id: b, edge: edges.length })
        neighbors[b].push({ id: a, edge: edges.length })
        edges.push({ a, b })
    }

    // Each vertex joins its two nearest.
    nodes.forEach((node, index) => {
        const nearest = [...nodes.keys()]
            .filter((id) => id !== index)
            .sort((a, b) => distance(node, nodes[a]) - distance(node, nodes[b]))
        nearest.slice(0, 2).forEach((id) => connect(index, id))
    })

    // Then the closest pair joins any part that is still separate, so a search reaches everything.
    for (;;) {
        const reached = new Set([0])
        reached.forEach((id) => neighbors[id].forEach((next) => reached.add(next.id)))
        if (reached.size === count) break

        let best = null
        nodes.forEach((node, a) => nodes.forEach((other, b) => {
            if (!reached.has(a) || reached.has(b)) return
            const length = distance(node, other)
            if (!best || length < best.length) best = { a, b, length }
        }))
        connect(best.a, best.b)
    }

    // The first search starts at the vertex nearest the text.
    const reach = nodes.map((node) => distance(node, start))
    const root = reach.indexOf(Math.min(...reach))

    return { nodes, edges, neighbors, radius, root }
}

export const wide = createGraph({ count: 130, size: { x: 2.5, y: 1.1, z: 1 }, radius: 0.0075, seed: 31, start: { x: -1, y: 0.5, z: 0.4 } })
export const tall = createGraph({ count: 56, size: { x: 0.6, y: 1.1, z: 0.7 }, radius: 0.0055, seed: 31, start: { x: 0, y: 0.1, z: 0.2 } })

// Depth-first search as the moves a visitor sees: along an edge to a new vertex, then back
// along it once everything beyond has been visited.
export const depthFirstWalk = (neighbors, root) => {
    const visited = new Set([root])
    const stack = [{ id: root, next: 0 }]
    const moves = []

    while (stack.length) {
        const current = stack.at(-1)
        const link = neighbors[current.id][current.next]
        current.next += 1

        if (!link) {
            stack.pop()
            const parent = stack.at(-1)
            if (parent) moves.push({ parent: parent.id, child: current.id, edge: current.edge, isReturn: true })
        } else if (!visited.has(link.id)) {
            visited.add(link.id)
            moves.push({ parent: current.id, child: link.id, edge: link.edge, isReturn: false })
            stack.push({ id: link.id, edge: link.edge, next: 0 })
        }
    }
    return moves
}

// What each vertex and edge looks like after some of the moves. path runs from the root to the
// pulse, as each vertex and the edge that leads to it.
export const walkState = ({ nodes, edges }, root, moves) => {
    const nodeStates = nodes.map(() => "idle")
    const edgeStates = edges.map(() => "idle")
    const path = [{ id: root }]
    nodeStates[root] = "open"
    moves.forEach(({ child, edge, isReturn }) => {
        nodeStates[child] = isReturn ? "done" : "open"
        edgeStates[edge] = isReturn ? "done" : "open"
        if (isReturn) path.pop()
        else path.push({ id: child, edge })
    })
    return { nodeStates, edgeStates, path }
}

// The first frame joins the search once the path is long enough to follow.
const FIRST_PATH_LENGTH = 14

export const firstMove = (moves) => {
    let length = 1
    const index = moves.findIndex(({ isReturn }) => {
        length += isReturn ? -1 : 1
        return length === FIRST_PATH_LENGTH
    })
    return index + 1
}

// Where a point lands with the camera at rest. y grows downward.
export const project = ({ x, y, z }) => {
    const scale = CAMERA_DISTANCE / (CAMERA_DISTANCE - z)
    return { x: x * scale, y: -y * scale, scale }
}

// How much of a color survives the distance fog.
export const FOG = { near: CAMERA_DISTANCE - 0.7, far: CAMERA_DISTANCE + 1.9 }
export const clarity = (z) => Math.min(1, Math.max(0, (FOG.far - (CAMERA_DISTANCE - z)) / (FOG.far - FOG.near)))

export const EDGE_RADIUS = { idle: 0.0014, open: 0.0028, done: 0.0018 }

// The current path fades behind the pulse like the tail of a comet. It never fades all the way to
// the finished look, so the way back stays visible.
const TAIL_STEPS = 12
const TAIL_FADE = 0.7

const mix = (from, to, amount) => from + (to - from) * amount

const mixColors = (from, to, amount) => `#${[1, 3, 5].map((start) => {
    const [a, b] = [from, to].map((color) => parseInt(color.slice(start, start + 2), 16))
    return Math.round(mix(a, b, amount)).toString(16).padStart(2, "0")
}).join("")}`

// The looks along the tail, from the end of the path backward. fade is how far each has faded.
const TAIL = Array.from({ length: TAIL_STEPS + 1 }, (_, steps) => {
    const fade = TAIL_FADE * steps / TAIL_STEPS
    return {
        fade,
        nodeColor: mixColors(COLORS.node.open, COLORS.node.done, fade),
        edgeColor: mixColors(COLORS.edge.open, COLORS.edge.done, fade),
        edgeRadius: mix(EDGE_RADIUS.open, EDGE_RADIUS.done, fade),
    }
})

// Any part of the path farther back keeps the last look.
export const tailLook = (steps) => TAIL[Math.min(steps, TAIL_STEPS)]
