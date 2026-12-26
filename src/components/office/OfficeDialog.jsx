"use client"
import { useLayoutEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { X } from "lucide-react"
import ViolinStory from "./ViolinStory"
import { useOffice } from "./OfficeProvider"
import { DIPLOMA, VIOLIN, objectDetails } from "./content"
import diploma from "../../../public/diploma.webp"

const DetailLink = ({href, children}) => {
    const className = "block py-4 border-t border-foreground/15 font-semibold text-accent hover:underline underline-offset-4"

    return href.startsWith("/")
        ? <Link href={href} className={className}>{children}</Link>
        : <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>
}

const titles = {
    [DIPLOMA]: "My diploma",
    [VIOLIN]: "Music has always been part of my life",
}

const DialogContent = ({selection}) => {
    if (selection === DIPLOMA) {
        return (
            <Image
                src={diploma}
                sizes="(min-width: 480px) 400px, 85vw"
                alt="Bachelor of Science in Computer Science diploma, University of Florida, December 2024"
                className="w-full h-auto max-h-[62dvh] object-contain rounded-lg"
            />
        )
    }

    if (selection === VIOLIN) return <ViolinStory />

    const { description, link, more } = objectDetails[selection]
    return (
        <>
            <p className="font-light pb-4">{description}</p>
            {link && <DetailLink href={link.href}>{link.label}</DetailLink>}
            {more && <DetailLink href={more.href}>{more.label}</DetailLink>}
        </>
    )
}

const StoryDialog = ({selection, onClose}) => {
    const dialogRef = useRef(null)

    // Closing through the element returns focus to whatever opened the dialog.
    useLayoutEffect(() => {
        const dialog = dialogRef.current
        dialog.showModal()
        return () => dialog.close()
    }, [])

    const handleKeyDown = (event) => {
        // Keeps Escape from reaching the overlay underneath.
        event.stopPropagation()
        if (event.key !== "Escape") return
        event.preventDefault()
        onClose()
    }

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="office-dialog-title"
            className="office-dialog"
            onKeyDown={handleKeyDown}
            onClick={(event) => event.target === event.currentTarget && onClose()}
            onClose={(event) => !event.currentTarget.open && onClose()}
        >
            <div className="p-6 xs:p-8">
                <div className="flex items-start justify-between gap-4 mb-5">
                    <h2 id="office-dialog-title" className="pt-1.5 text-xl xs:text-2xl font-semibold text-accent">
                        {titles[selection] ?? objectDetails[selection].title}
                    </h2>
                    <button type="button" aria-label="Close dialog" onClick={onClose} className="office-close custom-bg -mt-1 -mr-1">
                        <X aria-hidden="true" />
                    </button>
                </div>
                <DialogContent selection={selection} />
            </div>
        </dialog>
    )
}

// The details of the object that a visitor chose, in the hero or the expanded office.
const OfficeDialog = () => {
    const { selection, select } = useOffice()

    return selection !== null && <StoryDialog key={selection} selection={selection} onClose={() => select(null)} />
}

export default OfficeDialog
