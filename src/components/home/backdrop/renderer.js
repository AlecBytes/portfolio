import {
    AdditiveBlending, AmbientLight, BufferAttribute, BufferGeometry, Color, CylinderGeometry, DirectionalLight, Fog,
    Group, IcosahedronGeometry, InstancedMesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PerspectiveCamera,
    PointLight, Points, Scene, ShaderMaterial, Vector3, WebGLRenderer,
} from "three-office"
import { TRANSITION_MS } from "@/components/office/transition"
import {
    CAMERA_DISTANCE, COLORS, EDGE_RADIUS, FOG, WIDTH_IN_UNITS, depthFirstWalk, firstMove, tailLook,
    walkState,
} from "./graph"

// About 30 frames per second, like the office.
const FRAME_MS = 30

// Units per second along an edge. Going back is quicker.
const VISIT_SPEED = 1
const RETURN_SPEED = 2.8
const REST_SECONDS = 2.5
const CLEAR_SECONDS = 1.2

const DRIFT = 0.022
const HOVER_PIXELS = 130
const UP = new Vector3(0, 1, 0)

// Glow size as a multiple of the graph's vertex radius.
const GLOW = { idle: 7, open: 20, done: 9 }
const PULSE_GLOW = 38
// A vertex flares when the pulse reaches it, then settles.
const FLARE_GLOW = 44
// How much larger the newest vertices on the current path are.
const OPEN_SCALE = 1.35

// Denser screens would draw many more pixels for almost the same picture.
const MAX_PIXEL_RATIO = 1.5

const glowMaterial = () => new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { pixels: { value: 1 } },
    vertexShader: `
        attribute float size;
        attribute vec3 tint;
        uniform float pixels;
        varying vec3 vTint;
        void main() {
            vec4 position4 = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * position4;
            gl_PointSize = size * pixels / -position4.z;
            vTint = tint * clamp((${FOG.far.toFixed(2)} + position4.z) / ${(FOG.far - FOG.near).toFixed(2)}, 0.0, 1.0);
        }`,
    fragmentShader: `
        varying vec3 vTint;
        void main() {
            float fade = max(0.0, 1.0 - 2.0 * length(gl_PointCoord - 0.5));
            gl_FragColor = vec4(vTint, 0.55 * fade * fade);
            #include <colorspace_fragment>
        }`,
})

const toColors = (names) => Object.fromEntries(Object.entries(names).map(([state, value]) => [state, new Color(value)]))

// Draws the live 3D graph. It starts on the same frame as BackdropStill.
export const createRenderer = (canvas, graph, { background, onLost }) => {
    const { nodes, edges, neighbors, radius: baseRadius } = graph
    const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" })
    // Reading shader errors makes the page wait for the graphics card, so only development does it.
    renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production"
    const scene = new Scene()
    const camera = new PerspectiveCamera(50, 1, 0.1, 10)
    const world = new Group()
    camera.position.z = CAMERA_DISTANCE
    scene.fog = new Fog(new Color(background), FOG.near, FOG.far)
    scene.add(world, new AmbientLight("#ffffff", 1.3))

    const key = new DirectionalLight("#ffffff", 3.2)
    key.position.set(-1, 2, 3)
    scene.add(key)

    const nodeColors = toColors(COLORS.node)
    const edgeColors = toColors(COLORS.edge)

    const spheres = new InstancedMesh(
        new IcosahedronGeometry(1, 2), new MeshStandardMaterial({ roughness: 0.45 }), nodes.length + 1,
    )
    // The last cylinder is the part of the current edge behind the pulse.
    const tubes = new InstancedMesh(new CylinderGeometry(1, 1, 1, 6, 1, true), new MeshBasicMaterial(), edges.length + 1)
    // Instances move every frame, so their first bounds would hide them too early.
    spheres.frustumCulled = false
    tubes.frustumCulled = false

    const glowGeometry = new BufferGeometry()
    const glowPositions = new BufferAttribute(new Float32Array((nodes.length + 1) * 3), 3)
    const glowTints = new BufferAttribute(new Float32Array((nodes.length + 1) * 3), 3)
    const glowSizes = new BufferAttribute(new Float32Array(nodes.length + 1), 1)
    glowGeometry.setAttribute("position", glowPositions)
    glowGeometry.setAttribute("tint", glowTints)
    glowGeometry.setAttribute("size", glowSizes)
    const glow = new Points(glowGeometry, glowMaterial())
    glow.frustumCulled = false

    // The pulse lights the vertices it passes.
    const lamp = new PointLight(COLORS.node.open, 0.5, 1.1, 1.6)
    world.add(tubes, spheres, glow, lamp)

    const points = nodes.map(({ x, y, z }) => new Vector3(x, y, z))
    const screen = nodes.map(() => new Vector3())
    const head = new Vector3()
    const helper = new Object3D()
    const direction = new Vector3()
    const middle = new Vector3()
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0, over: null }

    let width = 0
    let height = 0
    let isRunning = false
    // Pixels per unit, and how far the scene's center sits from the canvas's center.
    const view = { unit: 1, x: 0, y: 0 }
    // The box that the scene fits. Null means the canvas itself.
    let frameBox = null
    let canvasCenter = null
    let reframing = null

    let time = 0
    let frame = 0
    let last = 0

    let root = graph.root
    let moves = depthFirstWalk(neighbors, root)
    let moveIndex = firstMove(moves)
    let travelled = 0
    let rest = 0
    let isClearing = false
    let states = walkState(graph, root, moves.slice(0, moveIndex))

    // How every vertex and edge should look in the current state of the search.
    const nodeTargets = nodes.map(() => ({ color: new Color(), glow: 0, scale: 1 }))
    const edgeTargets = edges.map(() => ({ color: new Color(), radius: 0 }))
    const setTargets = () => {
        const { nodeStates, edgeStates, path } = states
        nodeTargets.forEach((target, id) => {
            target.color.copy(nodeColors[nodeStates[id]])
            target.glow = GLOW[nodeStates[id]]
            target.scale = 1
        })
        edgeTargets.forEach((target, id) => {
            target.color.copy(edgeColors[edgeStates[id]])
            target.radius = EDGE_RADIUS[edgeStates[id]]
        })
        path.forEach(({ id, edge }, index) => {
            const { fade, nodeColor, edgeColor, edgeRadius } = tailLook(path.length - 1 - index)
            nodeTargets[id].color.set(nodeColor)
            nodeTargets[id].glow += (GLOW.done - GLOW.open) * fade
            nodeTargets[id].scale += (OPEN_SCALE - 1) * (1 - fade)
            if (edge === undefined) return
            edgeTargets[edge].color.set(edgeColor)
            edgeTargets[edge].radius = edgeRadius
        })
    }
    setTargets()

    // What is on screen eases toward the targets.
    const nodeLooks = nodes.map(({ radius }, id) => ({
        color: nodeTargets[id].color.clone(), glow: nodeTargets[id].glow, radius,
    }))
    const edgeLooks = edgeTargets.map(({ color, radius }) => ({ color: color.clone(), radius }))

    const startSearch = (id) => {
        root = id
        moves = depthFirstWalk(neighbors, root)
        moveIndex = 0
        travelled = 0
        rest = 0
        isClearing = false
        states = walkState(graph, root, [])
        setTargets()
    }

    const search = (delta) => {
        const move = moves[moveIndex]
        if (!move) {
            rest += delta
            if (rest > REST_SECONDS + CLEAR_SECONDS) {
                startSearch(Math.floor(Math.random() * nodes.length))
            } else if (rest > REST_SECONDS && !isClearing) {
                isClearing = true
                states = { nodeStates: nodes.map(() => "idle"), edgeStates: edges.map(() => "idle"), path: [] }
                setTargets()
            }
            return
        }

        const { parent, child, edge, isReturn } = move
        // The edge is already finished while the pulse goes back. The trail covers the rest.
        if (isReturn && states.nodeStates[child] === "open") {
            states.nodeStates[child] = "done"
            states.edgeStates[edge] = "done"
            states.path.pop()
            setTargets()
        }
        travelled += delta * (isReturn ? RETURN_SPEED : VISIT_SPEED)
        if (travelled < points[parent].distanceTo(points[child])) return

        if (!isReturn) {
            states.nodeStates[child] = "open"
            states.edgeStates[edge] = "open"
            states.path.push({ id: child, edge })
            setTargets()
            // The trail has already drawn this edge, so it must not fade in again.
            edgeLooks[edge].color.copy(edgeColors.open)
            edgeLooks[edge].radius = EDGE_RADIUS.open
            nodeLooks[child].color.copy(nodeColors.open)
            nodeLooks[child].glow = FLARE_GLOW
        }
        travelled = 0
        moveIndex += 1
        if (moveIndex === moves.length) {
            states.nodeStates[root] = "done"
            states.path.pop()
            setTargets()
        }
    }

    const update = (delta) => {
        time += delta
        search(delta)

        const ease = 1 - Math.exp(-delta * 4)
        pointer.x += (pointer.targetX - pointer.x) * ease
        pointer.y += (pointer.targetY - pointer.y) * ease
        nodeLooks.forEach((look, id) => {
            const { color, glow: targetGlow, scale } = nodeTargets[id]
            const isNear = pointer.over && Math.hypot(screen[id].x - pointer.over.x, screen[id].y - pointer.over.y) < HOVER_PIXELS
            look.color.lerp(color, ease)
            look.glow += (targetGlow * (isNear ? 1.9 : 1) - look.glow) * ease
            look.radius += (nodes[id].radius * scale * (isNear ? 1.3 : 1) - look.radius) * ease
        })
        edgeLooks.forEach((look, id) => {
            const { color, radius } = edgeTargets[id]
            look.color.lerp(color, ease)
            look.radius += (radius - look.radius) * ease
        })
    }

    const placeSphere = (index, position, radius, color) => {
        helper.position.copy(position)
        helper.quaternion.identity()
        helper.scale.setScalar(radius)
        helper.updateMatrix()
        spheres.setMatrixAt(index, helper.matrix)
        spheres.setColorAt(index, color)
    }

    const placeTube = (index, from, to, radius, color) => {
        direction.subVectors(to, from)
        const length = direction.length()
        helper.position.copy(middle.addVectors(from, to).multiplyScalar(0.5))
        if (length > 0) helper.quaternion.setFromUnitVectors(UP, direction.divideScalar(length))
        helper.scale.set(radius, length, radius)
        helper.updateMatrix()
        tubes.setMatrixAt(index, helper.matrix)
        tubes.setColorAt(index, color)
    }

    const placeGlow = (index, position, size, color) => {
        glowPositions.setXYZ(index, position.x, position.y, position.z)
        glowTints.setXYZ(index, color.r, color.g, color.b)
        glowSizes.setX(index, size)
    }

    const unitFor = (box) => Math.max(box.height / 2, box.width / WIDTH_IN_UNITS)
    const middleOf = (box) => ({ x: box.left + box.width / 2, y: box.top + box.height / 2 })

    // The view that shows the scene in a box somewhere on screen.
    const viewOf = (box) => {
        const { x, y } = middleOf(box)
        return { unit: unitFor(box), x: x - canvasCenter.x, y: y - canvasCenter.y }
    }

    const placeCamera = () => {
        const target = frameBox ? viewOf(frameBox) : { unit: unitFor({ width, height }), x: 0, y: 0 }
        const left = reframing ? (1 - reframing.progress) ** 3 : 0
        Object.keys(view).forEach((key) => {
            view[key] = target[key] + (reframing ? reframing.start[key] - target[key] : 0) * left
        })

        camera.aspect = width / height
        camera.fov = Math.atan(height / 2 / view.unit / CAMERA_DISTANCE) * 360 / Math.PI
        camera.setViewOffset(width, height, -view.x, -view.y, width, height)
        glow.material.uniforms.pixels.value = renderer.getPixelRatio() * view.unit * CAMERA_DISTANCE
    }

    const draw = () => {
        placeCamera()
        // Turning, leaning and drift all start at zero, where the still is.
        world.rotation.y = Math.sin(time * 0.13) * 0.4 + pointer.x * 0.12
        world.rotation.x = Math.sin(time * 0.09) * 0.1 + pointer.y * 0.08
        world.updateMatrixWorld()

        nodes.forEach(({ x, y, z }, id) => {
            points[id].set(
                x + Math.sin(time * (0.4 + id % 5 * 0.07)) * DRIFT,
                y + Math.sin(time * (0.35 + id % 7 * 0.06)) * DRIFT,
                z + Math.sin(time * (0.3 + id % 3 * 0.09)) * DRIFT * 2,
            )
            const { color, glow: size, radius } = nodeLooks[id]
            placeSphere(id, points[id], radius, color)
            placeGlow(id, points[id], size * baseRadius, color)
            screen[id].copy(points[id]).applyMatrix4(world.matrixWorld).project(camera)
            screen[id].x = (screen[id].x + 1) / 2 * width
            screen[id].y = (1 - screen[id].y) / 2 * height
        })
        edges.forEach(({ a, b }, id) => placeTube(id, points[a], points[b], edgeLooks[id].radius, edgeLooks[id].color))

        const move = moves[moveIndex]
        const from = points[move?.parent ?? root]
        head.copy(from)
        if (move) {
            const amount = Math.min(1, travelled / from.distanceTo(points[move.child]))
            head.lerp(points[move.child], move.isReturn ? 1 - amount : amount)
        }
        const strength = move ? 1 : Math.max(0, 1 - rest)
        placeTube(edges.length, from, head, EDGE_RADIUS.open * strength, edgeColors.open)
        placeSphere(nodes.length, head, baseRadius * 1.7 * strength, nodeColors.open)
        placeGlow(nodes.length, head, PULSE_GLOW * baseRadius * strength, nodeColors.open)
        lamp.position.copy(head)
        lamp.intensity = 0.5 * strength

        spheres.instanceMatrix.needsUpdate = true
        spheres.instanceColor.needsUpdate = true
        tubes.instanceMatrix.needsUpdate = true
        tubes.instanceColor.needsUpdate = true
        glowPositions.needsUpdate = true
        glowTints.needsUpdate = true
        glowSizes.needsUpdate = true
        renderer.render(scene, camera)
    }

    // Reframing also plays while the search is paused.
    const tick = (now) => {
        frame = isRunning || reframing ? requestAnimationFrame(tick) : 0
        if (!reframing && now - last < FRAME_MS) return
        const delta = last ? Math.min(0.1, (now - last) / 1000) : 0
        last = now
        if (reframing) {
            reframing.progress += delta * 1000 / TRANSITION_MS
            if (reframing.progress >= 1) reframing = null
        }
        if (isRunning) update(delta)
        draw()
    }

    const begin = () => {
        if (frame) return
        last = 0
        frame = requestAnimationFrame(tick)
    }

    const setRunning = (value) => {
        isRunning = value
        if (isRunning) begin()
        else if (!reframing) {
            cancelAnimationFrame(frame)
            frame = 0
        }
    }

    const resize = () => {
        if (width === canvas.clientWidth && height === canvas.clientHeight) return
        width = canvas.clientWidth
        height = canvas.clientHeight
        if (!width || !height) return
        renderer.setPixelRatio(Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio))
        renderer.setSize(width, height, false)
        draw()
    }

    canvas.addEventListener("webglcontextlost", onLost)

    return {
        resize,
        // Moves the scene from one box on screen to another without moving the canvas, whose
        // place is canvasBox. A second call continues from the current view.
        reframe(from, to, canvasBox) {
            const before = canvasCenter
            canvasCenter = middleOf(canvasBox)
            const start = reframing
                ? { unit: view.unit, x: view.x + before.x - canvasCenter.x, y: view.y + before.y - canvasCenter.y }
                : viewOf(from)
            frameBox = to
            reframing = { start, progress: 0 }
            resize()
            draw()
            begin()
        },
        // Fits the scene to its canvas again.
        settle() {
            frameBox = null
            reframing = null
            resize()
            draw()
        },
        setRunning,
        // From -1 to 1 across the backdrop, plus the position in pixels.
        lean(x, y, over) {
            Object.assign(pointer, { targetX: x, targetY: y, over })
        },
        startNear(x, y) {
            const distances = screen.map((point) => Math.hypot(point.x - x, point.y - y))
            startSearch(distances.indexOf(Math.min(...distances)))
        },
        dispose() {
            reframing = null
            setRunning(false)
            canvas.removeEventListener("webglcontextlost", onLost)
            ;[spheres, tubes, glow].forEach((object) => {
                object.geometry.dispose()
                object.material.dispose()
            })
            spheres.dispose()
            tubes.dispose()
            renderer.dispose()
            renderer.forceContextLoss()
        },
    }
}
