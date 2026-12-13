import Image from "next/image";
import Button from "@/components/Button";
import { projectsData } from "@/app/data";

const project = projectsData.find(({ id }) => id === "romnomicon");

const FeaturedProject = () => {
    const {name, tagline, description, stack, status, date, image, links} = project

    return (
        <section aria-labelledby="featured-project" className="home-container py-8 md:py-12">
            <div className="custom-bg project-card rounded-xl p-5 xs:p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
                <div className="flex flex-col gap-4 lg:gap-5">
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                        <p className="text-sm font-medium">Featured project</p>
                        <span className="px-3 py-1 text-xs rounded-full border border-accent/30 whitespace-nowrap">{status}</span>
                    </div>
                    <div>
                        <h2 id="featured-project" className="font-semibold text-3xl lg:text-4xl text-accent">{name}</h2>
                        <p className="text-sm text-foreground/80 mt-1">{tagline} | {date}</p>
                    </div>
                    <p className="font-light">{description}</p>
                    <ul aria-label="Technology stack" className="flex flex-wrap gap-2">
                        {stack.map((tech) => (
                            <li key={tech} className="px-2 py-1 text-xs rounded bg-foreground/10">{tech}</li>
                        ))}
                    </ul>
                    <div className="flex flex-wrap gap-3 xs:gap-4 pt-1">
                        {links.map(({label, href}, index) => (
                            <Button
                                key={href}
                                href={href}
                                variant={index === 0 ? "solid" : "outline"}
                                aria-label={`${label}: ${name}`}
                                {...(!href.startsWith("/") && {target: "_blank", rel: "noopener noreferrer"})}
                            >
                                {label}
                            </Button>
                        ))}
                    </div>
                </div>

                <Image
                    {...image}
                    alt={image.alt}
                    sizes="(min-width: 1440px) 620px, (min-width: 1024px) 45vw, 90vw"
                    className="w-full h-auto rounded-lg border border-accent/30"
                />
            </div>
        </section>
    )
}

export default FeaturedProject
