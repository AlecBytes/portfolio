"use client"
import ProjectLayout from "./ProjectLayout"

const ProjectList = ({projects}) => {
    const featured = projects.filter((project) => project.featured)
    const earlier = projects.filter((project) => !project.featured)

    return (
        <div className='home-container isolate pt-6 pb-10 space-y-14'>
            <section aria-label="Featured projects" className='grid grid-cols-1 md:grid-cols-2 gap-x-8 lg:gap-x-12 gap-y-14'>
                {featured.map((project, index) => (
                    <ProjectLayout key={project.id} {...project} isFlagship={index === 0} />
                ))}
            </section>

            <section aria-labelledby="earlier-projects" className='space-y-6'>
                <h2 id="earlier-projects" className='on-graph w-fit font-semibold text-2xl md:text-3xl text-accent'>Earlier & Academic Projects</h2>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-x-8 lg:gap-x-12 gap-y-14'>
                    {earlier.map((project) => (
                        <ProjectLayout key={project.id} {...project} />
                    ))}
                </div>
            </section>
        </div>
    )
}

export default ProjectList
