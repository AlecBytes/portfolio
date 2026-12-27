"use client"
import { motion } from "framer-motion"
import clsx from "clsx";

// isOpen leaves out the card, so the graph shows. Add graph-copy to className around text.
const ItemLayout = ({children, className, isOpen}) => {
    return (
        <motion.div

            initial={{opacity: 0, scale: 0.9}}
            whileInView={{opacity: 1, scale: 1}}
            transition={{duration: 0.5}}
            viewport={{once: true}}

            className={clsx(!isOpen && 'custom-bg page-card p-6 sm:p-8 rounded-xl flex items-center justify-center space-y-8',
            className)} >
            {children}
        </motion.div>
    )
}

export default ItemLayout