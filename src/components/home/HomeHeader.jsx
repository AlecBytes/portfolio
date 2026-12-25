import clsx from "clsx";
import { Github, Linkedin } from "lucide-react";
import { navLinks, socialLinks } from "@/app/data";
import PageLink from "./PageLink";

const socialIcons = {
    GitHub: Github,
    LinkedIn: Linkedin,
}

// page is the path of the current page. One row from md up. Below that, the page links wrap to a full-width second row.
const HomeHeader = ({page}) => {
    return (
        <header className="relative z-10 home-container flex flex-wrap items-center gap-x-1 xs:gap-x-2 pt-3.5 xs:pt-[22px]">
            <PageLink href="/" className="flex items-center min-h-11 font-semibold text-lg xs:text-xl">
                AlecBytes<span className="text-accent">.com</span>
            </PageLink>

            <nav aria-label="Main" className="order-last md:order-none w-full md:w-auto md:ml-auto mt-1 md:mt-0">
                <ul className="flex justify-between xs:justify-start xs:gap-2 md:gap-0 lg:gap-4 -mx-2 md:mx-0">
                    {navLinks.map(({label, href}) => {
                        // A project's own page counts as Projects.
                        const isActive = href === page || (href !== "/" && page.startsWith(`${href}/`))
                        return (
                            <li key={href}>
                                <PageLink
                                    href={href}
                                    aria-current={href === page ? "page" : isActive || undefined}
                                    className={clsx(
                                        "flex items-center justify-center min-w-11 min-h-11 px-1.5 xs:px-2 text-sm xs:text-base underline-offset-8 decoration-2 transition-colors",
                                        isActive ? "text-accent underline" : "hover:text-accent"
                                    )}
                                >
                                    {label}
                                </PageLink>
                            </li>
                        )
                    })}
                </ul>
            </nav>

            {/* The right margin leaves room for the fixed pause and sound buttons. */}
            <ul className="flex ml-auto md:ml-0 lg:ml-2 mr-[4.875rem] xs:mr-[5.5rem] md:mr-20 lg:mr-[5.5rem] min-[1680px]:mr-0">
                {socialLinks.map(({label, href}) => {
                    const Icon = socialIcons[label]
                    return (
                        <li key={href}>
                            <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={label}
                                title={label}
                                className="flex items-center justify-center w-9 xs:w-11 h-11 hover:text-accent transition-colors"
                            >
                                <Icon className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
                            </a>
                        </li>
                    )
                })}
            </ul>
        </header>
    )
}

export default HomeHeader
