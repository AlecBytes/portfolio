"use client"
import { useState } from "react"
import RenderModel from "@/components/RenderModel"
import { Wizard } from "@/components/models"
import { hasWebGL } from "@/components/hasWebGL"

// Only rendered in the browser. See GraduationWizard.
const GraduationCanvas = ({isVisible, onLoad}) => {
    const [isSupported] = useState(() => hasWebGL())

    if (!isSupported) return null

    return (
        // The narrower field of view fits the wizard to its column. The canvas ignores
        // the pointer so touches scroll the page.
        <RenderModel
            className="!pointer-events-none"
            camera={{fov: 56}}
            {...(!isVisible && {frameloop: "never"})}
        >
            <Wizard onLoad={onLoad} />
        </RenderModel>
    )
}

export default GraduationCanvas
