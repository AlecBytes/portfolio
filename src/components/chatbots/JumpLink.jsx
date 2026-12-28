"use client"
import { useFormContext } from "react-hook-form"

// Moves to a section of the page and focuses it. request fills in fields of the request form.
// The address stays the same, because SiteShell would take Back between anchors for a page change.
const JumpLink = ({to, request = {}, onJump, children, ...props}) => {
    const { setValue } = useFormContext()

    const jump = (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return
        event.preventDefault()
        onJump?.()
        Object.entries(request).forEach(([field, value]) => setValue(field, value))

        const section = document.getElementById(to)
        const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        section.focus({preventScroll: true})
        section.scrollIntoView({behavior: isReduced ? "auto" : "smooth"})
    }

    return <a href={`#${to}`} onClick={jump} {...props}>{children}</a>
}

export default JumpLink
