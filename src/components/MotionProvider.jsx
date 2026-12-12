"use client"
import { MotionConfig } from "framer-motion"

// Skips transform animations for visitors who prefer reduced motion.
const MotionProvider = ({children}) => {
    return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}

export default MotionProvider
