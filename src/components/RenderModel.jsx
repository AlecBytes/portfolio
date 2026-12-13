"use client"
import React, { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import clsx from 'clsx'
import { Environment } from '@react-three/drei'
import { useReducedMotion } from 'framer-motion'

const RenderModel = ({children, className, ...props}) => {
    const reduceMotion = useReducedMotion()

    return (
        <Canvas
        className={clsx("w-screen h-screen -z-10 relative", className)}
        // "demand" draws a still model instead of animating every frame
        frameloop={reduceMotion ? "demand" : "always"}
        {...props}
        >
            <Suspense fallback={null}>
                {children}
            </Suspense>
            <Environment preset='dawn'/>
        </Canvas>
    )
}

export default RenderModel