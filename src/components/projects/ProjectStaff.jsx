"use client"
import { useState } from "react"
import { motion } from "framer-motion"
import RenderModel from "@/components/RenderModel"
import { Staff } from "@/components/models"

// Stays hidden until the model has loaded and the first project cards have appeared,
// so it never flashes in front of an empty page.
const ProjectStaff = () => {
    const [isLoaded, setIsLoaded] = useState(false)

    return (
        <motion.div
            initial={{opacity: 0}}
            animate={{opacity: isLoaded ? 1 : 0}}
            transition={{delay: 0.5, duration: 0.8}}
            className='flex items-center justify-center fixed top-16 lg:top-20 -translate-x-1/2 lg:translate-x-0 -z-10 left-1/2 lg:-left-24 h-screen'
        >
            <RenderModel>
                <Staff onLoad={() => setIsLoaded(true)} />
            </RenderModel>
        </motion.div>
    )
}

export default ProjectStaff
