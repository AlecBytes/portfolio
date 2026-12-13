import { socialLinks } from "@/app/data";

const HomeFooter = () => {
    return (
        <footer className="home-container flex flex-wrap items-center justify-between gap-x-6 pb-6 text-sm text-foreground/80">
            <p>Alec Patterson</p>
            <ul className="flex gap-4">
                {socialLinks.map(({label, href}) => (
                    <li key={href}>
                        <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center min-h-11 hover:text-accent transition-colors"
                        >
                            {label}
                        </a>
                    </li>
                ))}
            </ul>
        </footer>
    )
}

export default HomeFooter
