// The hero's floating graph and floor grid. Every position is a fraction of the backdrop's
// width and height, so the still and the canvas agree at any size.

// Matches the breakpoints where .home-hero-grid has two columns.
export const WIDE_QUERY = "(min-width: 768px), (min-width: 560px) and (max-height: 500px)"

export const GRID_COLOR = "#7944AA"
export const NODE_COLOR = "#BB86FC"
export const ROUTE_COLOR = "#50FA7B"

// Vertices are [x, y, depth]. A depth of 1 is nearest to the visitor.
const compose = ({ aspect, vertices, edges, ...rest }) => {
    const nodes = vertices.map(([x, y, depth]) => ({ x, y, depth }))
    const links = edges.map(([a, b]) => ({
        a,
        b,
        depth: (nodes[a].depth + nodes[b].depth) / 2,
        // Measured at rest and at a fixed aspect, so drift and resizing never change a route.
        length: Math.hypot((nodes[a].x - nodes[b].x) * aspect, nodes[a].y - nodes[b].y),
    }))
    const neighbors = nodes.map(() => [])
    links.forEach(({ a, b, length }) => {
        neighbors[a].push([b, length])
        neighbors[b].push([a, length])
    })
    return { nodes, links, neighbors, ...rest }
}

// Two columns: the graph crosses above the copy and passes behind the room.
export const wide = compose({
    aspect: 1.8,
    vertices: [
        [0.016, 0.3, 0.7], [0.09, 0.15, 0.4], [0.012, 0.5, 0.9], [0.19, 0.185, 0.6],
        [0.3, 0.13, 0.35], [0.385, 0.205, 0.75], [0.46, 0.115, 0.5], [0.478, 0.33, 1],
        [0.455, 0.49, 0.55], [0.56, 0.18, 0.7], [0.63, 0.125, 0.3], [0.715, 0.2, 0.6],
        [0.79, 0.13, 0.8], [0.865, 0.245, 0.5], [0.905, 0.42, 0.9], [0.95, 0.16, 0.35],
        [0.978, 0.33, 0.65], [0.54, 0.43, 0.4], [0.8, 0.4, 0.4],
    ],
    edges: [
        [0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [3, 4], [3, 5], [4, 5], [4, 6], [5, 6], [5, 7],
        [6, 7], [6, 9], [7, 8], [7, 9], [7, 17], [8, 17], [9, 10], [9, 11], [10, 12], [11, 12],
        [11, 13], [11, 18], [12, 13], [12, 15], [13, 14], [13, 15], [13, 16], [14, 16], [14, 18],
        [15, 16], [17, 18],
    ],
    route: [3, 14],
    floor: { horizon: 0.56, center: 0.66, columnWidth: 0.12, start: -4 },
})

// One column: the graph hangs between the copy and the room, then down both sides of it.
export const tall = compose({
    aspect: 0.65,
    vertices: [
        [0.05, 0.37, 0.8], [0.24, 0.31, 0.5], [0.47, 0.345, 0.9], [0.71, 0.3, 0.6],
        [0.94, 0.35, 0.8], [0.14, 0.43, 0.5], [0.82, 0.385, 0.4], [0.965, 0.2, 0.5],
        [0.035, 0.54, 0.6], [0.97, 0.55, 0.7], [0.97, 0.07, 0.3],
    ],
    edges: [
        [0, 1], [0, 5], [0, 8], [1, 2], [1, 5], [2, 3], [2, 5], [2, 6], [3, 4], [3, 6], [3, 7],
        [4, 6], [4, 7], [4, 9], [5, 8], [6, 9], [7, 10],
    ],
    route: [8, 4],
    floor: { horizon: 0.74, center: 0.5, columnWidth: 0.26, start: -2 },
})

// Dijkstra's algorithm. Returns the vertices from start to end, or an empty list.
export const shortestPath = (neighbors, start, end) => {
    const distances = neighbors.map(() => Infinity)
    const previous = neighbors.map(() => null)
    const open = new Set(neighbors.keys())
    distances[start] = 0

    while (open.size) {
        let current = null
        open.forEach((id) => {
            if (current === null || distances[id] < distances[current]) current = id
        })
        if (current === end || distances[current] === Infinity) break
        open.delete(current)

        neighbors[current].forEach(([id, length]) => {
            const distance = distances[current] + length
            if (distance < distances[id]) {
                distances[id] = distance
                previous[id] = current
            }
        })
    }

    if (distances[end] === Infinity) return []
    const path = [end]
    while (path[0] !== start) path.unshift(previous[path[0]])
    return path
}

const ROWS = 22
const ROW_DEPTH = 0.24
const COLUMNS = 26

// Where a grid column and row cross on the floor. Row 0 is the bottom edge.
export const floorPoint = ({ horizon, center, columnWidth }, column, row) => {
    const distance = 1 + row * ROW_DEPTH
    return {
        x: center + column * columnWidth / distance,
        y: horizon + (1 - horizon) / distance,
    }
}

// Rows fade before they get close enough together to shimmer.
export const floorRows = (floor) => Array.from({ length: ROWS }, (_, row) => ({
    y: floorPoint(floor, 0, row).y,
    opacity: 0.85 * (1 - row / ROWS) ** 1.5,
}))

export const floorColumns = (floor) => Array.from({ length: COLUMNS * 2 + 1 }, (_, index) => ({
    from: floorPoint(floor, index - COLUMNS, ROWS),
    to: floorPoint(floor, index - COLUMNS, 0),
}))

// The [column, row] crossings the floor signal visits, from the front edge to the room.
export const floorSignalPath = ({ start }) => {
    const path = [[start, 0]]
    let column = start
    for (let row = 1; row <= 5; row += 1) {
        path.push([column, row])
        if (column < 0) {
            column += 1
            path.push([column, row])
        }
    }
    return path
}

// The crossing that the first frame shows.
export const FLOOR_SIGNAL_START = 3

// Radius in CSS pixels.
export const nodeRadius = (depth) => 1.5 + depth * 2.5
export const nodeOpacity = (depth) => 0.35 + depth * 0.5
export const linkOpacity = (depth) => 0.4 + depth * 0.35
