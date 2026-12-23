"use client"
import { useLayoutEffect, useRef } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { X } from "lucide-react"
import { holdMusic } from "@/components/Sound"
import OfficeExperience from "./OfficeExperience"
import { useOffice } from "./OfficeProvider"
import bg from "../../../public/background/home-background.png"

// Shown above the mounted homepage when a visitor expands the hero. The browser's modal
// dialog traps focus and makes the page behind it inert.
const OfficeOverlay = () => {
    const router = useRouter()
    const { focusExpand } = useOffice()
    const dialogRef = useRef(null)
    const isClosing = useRef(false)

    useLayoutEffect(() => {
        const dialog = dialogRef.current
        const page = document.documentElement
        const overflow = page.style.overflow

        if (!dialog.open) dialog.showModal()
        page.style.overflow = "hidden"
        // The sound button is out of reach behind the dialog, so its music waits too.
        const releaseMusic = holdMusic()

        return () => {
            page.style.overflow = overflow
            releaseMusic()
            dialog.close()
            focusExpand()
        }
    }, [focusExpand])

    // The overlay only opens on top of a history entry, so going back once always closes it.
    const close = () => {
        if (isClosing.current) return
        isClosing.current = true
        router.back()
    }

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="office-title"
            className="office-overlay"
            onKeyDown={(event) => {
                if (event.key !== "Escape") return
                event.preventDefault()
                close()
            }}
            onCancel={(event) => {
                if (event.target !== event.currentTarget) return
                event.preventDefault()
                close()
            }}
            onClose={(event) => event.target === event.currentTarget && !event.currentTarget.open && close()}
        >
            <Image src={bg} alt="" sizes="100vw" className="absolute inset-0 w-full h-full object-cover object-center opacity-50" />
            <OfficeExperience heading="h2">
                <button type="button" aria-label="Close the office" onClick={close} className="office-close office-corner custom-bg">
                    <X aria-hidden="true" />
                </button>
            </OfficeExperience>
        </dialog>
    )
}

export default OfficeOverlay
