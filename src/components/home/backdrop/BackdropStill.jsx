import { COLORS, EDGE_RADIUS, clarity, depthFirstWalk, firstMove, project, walkState } from "./graph"

const round = (value) => +value.toFixed(4)

// The first frame of the backdrop. It needs no JavaScript and stays if 3D cannot run.
const BackdropStill = ({graph, className}) => {
    const { nodes, edges, neighbors, root } = graph
    const moves = depthFirstWalk(neighbors, root)
    const { nodeStates, edgeStates } = walkState(graph, root, moves.slice(0, firstMove(moves)))
    const points = nodes.map(project)
    const farthestFirst = [...nodes.keys()].sort((a, b) => nodes[a].z - nodes[b].z)

    return (
        <svg viewBox="-1 -1 2 2" className={className}>
            {edges.map(({a, b}, index) => (
                <path
                    key={index}
                    d={`M${round(points[a].x)} ${round(points[a].y)}L${round(points[b].x)} ${round(points[b].y)}`}
                    stroke={COLORS.edge[edgeStates[index]]}
                    strokeWidth={round(EDGE_RADIUS[edgeStates[index]] * (points[a].scale + points[b].scale))}
                    opacity={round(clarity((nodes[a].z + nodes[b].z) / 2))}
                />
            ))}
            {farthestFirst.map((id) => (
                <circle
                    key={id}
                    cx={round(points[id].x)}
                    cy={round(points[id].y)}
                    r={round(nodes[id].radius * points[id].scale)}
                    fill={COLORS.node[nodeStates[id]]}
                    opacity={round(clarity(nodes[id].z))}
                />
            ))}
        </svg>
    )
}

export default BackdropStill
