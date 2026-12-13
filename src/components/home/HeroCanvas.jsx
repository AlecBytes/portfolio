"use client"
import { useState } from "react"
import RenderModel from "@/components/RenderModel"
import { Wizard } from "@/components/models"

const hasWebGL = () => {
    try {
        const canvas = document.createElement("canvas")
        const gl = canvas.getContext("webgl2") || canvas.getContext("webgl")
        gl?.getExtension("WEBGL_lose_context")?.loseContext()
        return Boolean(gl)
    } catch {
        return false
    }
}

// Only rendered in the browser. See HeroWizard.
const HeroCanvas = ({onLoad}) => {
    const [isSupported] = useState(hasWebGL)

    if (!isSupported) return null

    return (
        // The narrower field of view fits the wizard to its column. The canvas ignores
        // the pointer so touches scroll the page.
        <RenderModel className="!pointer-events-none" camera={{fov: 56}}>
            <Wizard onLoad={onLoad} />
        </RenderModel>
    )
}

export default HeroCanvas
