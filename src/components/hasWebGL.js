// Browser only. Checks for WebGL before downloading or creating a 3D scene.
export const hasWebGL = (contexts = ["webgl2", "webgl"]) => {
    try {
        const canvas = document.createElement("canvas")
        const gl = contexts.reduce((found, name) => found || canvas.getContext(name), null)
        gl?.getExtension("WEBGL_lose_context")?.loseContext()
        return Boolean(gl)
    } catch {
        return false
    }
}
