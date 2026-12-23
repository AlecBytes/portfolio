"use client"
import { useLayoutEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { X } from "lucide-react"
import { holdMusic } from "@/components/Sound"
import OfficeExperience from "./OfficeExperience"
import { useOffice } from "./OfficeProvider"

// Shown above the mounted homepage when a visitor expands the hero. The browser's modal
// dialog traps focus and makes the page behind it inert.
const OfficeOverlay = () => {
    const router = useRouter()
    const { focusExpand, rememberRoom } = useOffice()
    const dialogRef = useRef(null)
    const isClosing = useRef(false)

    useLayoutEffect(() => {
        const dialog = dialogRef.current
        const page = document.documentElement
        const overflow = page.style.overflow

        if (!dialog.open) dialog.showModal()
        // The page stays visible while it floats away, so the missing scrollbar must not shift it.
        const paddingRight = page.style.paddingRight
        page.style.paddingRight = `${window.innerWidth - page.clientWidth}px`
        page.style.overflow = "hidden"
        // The sound button is out of reach behind the dialog, so its music waits too.
        const releaseMusic = holdMusic()

        return () => {
            rememberRoom()
            page.style.overflow = overflow
            page.style.paddingRight = paddingRight
            releaseMusic()
            dialog.close()
            focusExpand()
        }
    }, [focusExpand, rememberRoom])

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
            <OfficeExperience heading="h2">
                <button type="button" aria-label="Close the office" onClick={close} className="office-close office-corner custom-bg">
                    <X aria-hidden="true" />
                </button>
            </OfficeExperience>
        </dialog>
    )
}

export default OfficeOverlay
