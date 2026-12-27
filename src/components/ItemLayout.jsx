"use client"
import { motion } from "framer-motion"

// Arrives as visitors scroll to it. Add graph-copy to className around text.
const ItemLayout = ({children, className}) => {
    return (
        <motion.div

            initial={{opacity: 0, scale: 0.9}}
            whileInView={{opacity: 1, scale: 1}}
            transition={{duration: 0.5}}
            viewport={{once: true}}

            className={className}
        >
            {children}
        </motion.div>
    )
}

export default ItemLayout