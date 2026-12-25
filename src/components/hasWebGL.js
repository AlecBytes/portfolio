// Contexts are slow to create, so scenes that ask for the same kind share one check.
const supported = new Set()

// Browser only. Checks for WebGL before downloading or creating a 3D scene.
export const hasWebGL = (contexts = ["webgl2", "webgl"]) => {
    const key = contexts.join()
    if (supported.has(key)) return true
    try {
        const canvas = document.createElement("canvas")
        const gl = contexts.reduce((found, name) => found || canvas.getContext(name), null)
        gl?.getExtension("WEBGL_lose_context")?.loseContext()
        if (gl) supported.add(key)
        return Boolean(gl)
    } catch {
        return false
    }
}
