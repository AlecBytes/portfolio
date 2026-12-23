import Link from "next/link";
import clsx from "clsx";
import { Github, Linkedin } from "lucide-react";
import { navLinks, socialLinks } from "@/app/data";

const socialIcons = {
    GitHub: Github,
    LinkedIn: Linkedin,
}

// One row from md up. Below that, the page links wrap to a full-width second row.
const HomeHeader = () => {
    return (
        <header className="relative z-10 home-container flex flex-wrap items-center gap-x-2 pt-3.5 xs:pt-[22px]">
            <Link href="/" className="flex items-center min-h-11 font-semibold text-lg xs:text-xl">
                AlecBytes<span className="text-accent">.com</span>
            </Link>

            <nav aria-label="Main" className="order-last md:order-none w-full md:w-auto md:ml-auto mt-1 md:mt-0">
                <ul className="flex justify-between xs:justify-start xs:gap-2 lg:gap-4 -mx-2 md:mx-0">
                    {navLinks.map(({label, href}) => {
                        const isActive = href === "/"
                        return (
                            <li key={href}>
                                <Link
                                    href={href}
                                    aria-current={isActive ? "page" : undefined}
                                    className={clsx(
                                        "flex items-center justify-center min-w-11 min-h-11 px-1.5 xs:px-2 text-sm xs:text-base underline-offset-8 decoration-2 transition-colors",
                                        isActive ? "text-accent underline" : "hover:text-accent"
                                    )}
                                >
                                    {label}
                                </Link>
                            </li>
                        )
                    })}
                </ul>
            </nav>

            {/* The right margin leaves room for the fixed sound button. */}
            <ul className="flex ml-auto md:ml-2 mr-11 xs:mr-14 md:mr-12 lg:mr-10 min-[1616px]:mr-0">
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
                                className="flex items-center justify-center w-11 h-11 hover:text-accent transition-colors"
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
