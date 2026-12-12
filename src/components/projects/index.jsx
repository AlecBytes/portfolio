"use client"
import { motion } from "framer-motion"
import ProjectLayout from "./ProjectLayout"

const container = {
    hidden: {opacity: 0},
    show: {
      opacity: 1,
      transition:{
        staggerChildren: 0.15,
        delayChildren: 0.2,
      }
    }
  }

const ProjectList = ({projects}) => {
    const featured = projects.filter((project) => project.featured)
    const earlier = projects.filter((project) => !project.featured)

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className='w-full xl:max-w-5xl mx-auto space-y-10'
        >
            <h1 className='font-bold text-4xl xs:text-5xl text-accent text-center'>Projects</h1>

            <section aria-label="Featured projects" className='grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8'>
                {featured.map((project, index) => (
                    <ProjectLayout key={project.id} {...project} isFlagship={index === 0} />
                ))}
            </section>

            <section aria-labelledby="earlier-projects" className='space-y-6'>
                <h2 id="earlier-projects" className='font-semibold text-2xl text-center'>Earlier & Academic Projects</h2>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8'>
                    {earlier.map((project) => (
                        <ProjectLayout key={project.id} {...project} />
                    ))}
                </div>
            </section>
        </motion.div>
    )
}

export default ProjectList
