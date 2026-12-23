import {
    FLOOR_SIGNAL_START, GRID_COLOR, NODE_COLOR, ROUTE_COLOR, floorColumns, floorPoint, floorRows,
    floorSignalPath, linkOpacity, nodeOpacity, nodeRadius, shortestPath,
} from "./graph"

const at = (value) => +(value * 1000).toFixed(1)

// The SVG stretches to fill the hero. Strokes keep their width, and a dot is a line with no
// length and round ends, so it stays a circle.
const Line = ({from, to, ...props}) => (
    <path d={`M${at(from.x)} ${at(from.y)}L${at(to.x)} ${at(to.y)}`} vectorEffect="non-scaling-stroke" {...props} />
)

const Dot = ({point, radius, color, opacity}) => (
    <Line from={point} to={point} stroke={color} strokeWidth={radius * 2} strokeLinecap="round" opacity={opacity} />
)

// The first frame of the backdrop. It needs no JavaScript and stays if the canvas cannot run.
const BackdropStill = ({id, scene, className}) => {
    const { nodes, links, neighbors, route, floor } = scene
    const path = shortestPath(neighbors, ...route)
    const signal = floorPoint(floor, ...floorSignalPath(floor)[FLOOR_SIGNAL_START])

    return (
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" fill="none" className={className}>
            <defs>
                <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1={at(floor.horizon)} x2="0" y2="1000">
                    <stop stopColor={GRID_COLOR} stopOpacity="0" />
                    <stop offset="1" stopColor={GRID_COLOR} stopOpacity="0.8" />
                </linearGradient>
            </defs>

            {floorRows(floor).map(({y, opacity}) => (
                <Line key={y} from={{ x: 0, y }} to={{ x: 1, y }} stroke={GRID_COLOR} opacity={+opacity.toFixed(3)} />
            ))}
            {floorColumns(floor).map(({from, to}) => (
                <Line key={to.x} from={from} to={to} stroke={`url(#${id})`} />
            ))}
            <Dot point={signal} radius={7} color={ROUTE_COLOR} opacity={0.18} />
            <Dot point={signal} radius={2.5} color={ROUTE_COLOR} />

            {links.map(({a, b, depth}) => (
                <Line key={`${a}-${b}`} from={nodes[a]} to={nodes[b]} stroke={GRID_COLOR} opacity={+linkOpacity(depth).toFixed(3)} />
            ))}
            {path.slice(1).map((id, index) => (
                <Line key={id} from={nodes[path[index]]} to={nodes[id]} stroke={ROUTE_COLOR} strokeWidth="1.75" opacity="0.85" />
            ))}
            {nodes.map((node, index) => path.includes(index)
                ? <g key={index}>
                    <Dot point={node} radius={nodeRadius(node.depth) + 5} color={ROUTE_COLOR} opacity={0.18} />
                    <Dot point={node} radius={nodeRadius(node.depth)} color={ROUTE_COLOR} />
                </g>
                : <Dot key={index} point={node} radius={nodeRadius(node.depth)} color={NODE_COLOR} opacity={+nodeOpacity(node.depth).toFixed(3)} />
            )}
        </svg>
    )
}

export default BackdropStill
