import Link from "next/link";
import clsx from "clsx";

const linkClass = "px-4 py-2 text-sm rounded-md border border-accent/30 bg-background/60 hover:border-accent hover:text-accent focus-visible:text-accent transition-colors";

// Internal links stay in the tab; external ones open a new one. The demos are plain links too.
// Link would see this site's address and try to fetch them ahead, but they are not pages here.
const ProjectLinks = ({name, links, note, className}) => {
    return (
        <div className={clsx("flex flex-wrap items-center gap-3", className)}>
            {links.map(({label, href}) => {
                const isInternal = href.startsWith("/")
                const Component = isInternal ? Link : "a"
                return (
                    <Component
                        key={href}
                        href={href}
                        className={linkClass}
                        aria-label={`${label}: ${name}`}
                        {...(!isInternal && {target: "_blank", rel: "noopener noreferrer"})}
                    >
                        {label}
                    </Component>
                )
            })}
            {note && <p className="text-sm text-foreground/80">{note}</p>}
        </div>
    )
}

export default ProjectLinks
