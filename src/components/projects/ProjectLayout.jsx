import { motion } from 'framer-motion';
import Image from 'next/image';
import clsx from 'clsx';
import ProjectLinks from './ProjectLinks';

const ProjectLayout = ({name, tagline, description, stack, status, date, image, images, links, note, isFlagship}) => {
    // Phone screenshots are narrower than those of a handheld console.
    const isPortrait = images?.some(({width, height}) => height > width)

    return(
        <motion.article
            initial={{opacity: 0, scale: 0.9}}
            whileInView={{opacity: 1, scale: 1}}
            transition={{duration: 0.5}}
            viewport={{once: true}}
            className={clsx('graph-copy flex flex-col gap-4', isFlagship && 'md:col-span-2')}
        >
            <header>
                <div className='flex flex-wrap items-center gap-x-4 gap-y-2'>
                    <h3 className={clsx('font-semibold text-accent', isFlagship ? 'text-2xl lg:text-3xl' : 'text-xl md:text-2xl')}>{name}</h3>
                    {status && <span className='px-3 py-1 text-xs rounded-full border border-accent/30 bg-background/60 whitespace-nowrap'>{status}</span>}
                </div>
                <p className='text-foreground/80 mt-1'>{tagline} | {date}</p>
            </header>

            <div className={clsx('flex flex-col gap-4', image && 'lg:grid lg:grid-cols-2 lg:gap-12 lg:items-center')}>
                {image && (
                    <Image
                        {...image}
                        alt={image.alt}
                        sizes="(min-width: 1440px) 650px, (min-width: 1024px) 45vw, 90vw"
                        className='w-full h-auto rounded-lg border border-accent/30'
                    />
                )}
                {images?.length > 0 && (
                    <div className={clsx('grid grid-cols-2 gap-3 items-start w-full', isPortrait ? 'max-w-[302px]' : 'max-w-[420px]')}>
                        {images.map((screenshot) => (
                            <Image
                                key={screenshot.src}
                                {...screenshot}
                                alt={screenshot.alt}
                                sizes="(min-width: 768px) 200px, 42vw"
                                className={clsx(
                                    'w-full h-auto rounded-lg border border-accent/30',
                                    !isPortrait && '[image-rendering:pixelated]'
                                )}
                            />
                        ))}
                    </div>
                )}
                <div className='flex flex-col gap-4'>
                    <p className='text-foreground/90'>{description}</p>
                    <ul aria-label="Technology stack" className='flex flex-wrap gap-2'>
                        {stack.map((tech) => (
                            <li key={tech} className='px-2 py-1 text-xs rounded bg-foreground/10'>{tech}</li>
                        ))}
                    </ul>
                    <ProjectLinks name={name} links={links} note={note} />
                </div>
            </div>
        </motion.article>
    )
}

export default ProjectLayout
