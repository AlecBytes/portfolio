"use client"
import { useEffect, useRef } from "react"
import clsx from "clsx"
import { X } from "lucide-react"

// A small panel that changes something in the room. Not a modal dialog, so the change can be seen behind
// it. focusRef is the control to start on, and action an optional button beside the title.
const OfficePanel = ({label, closeLabel, title, note, action, className, focusRef, onClose, children}) => {
    const opener = useRef(null)

    useEffect(() => {
        opener.current ??= document.activeElement
        focusRef.current.focus()
    }, [focusRef])

    const close = () => {
        opener.current?.focus({ preventScroll: true })
        onClose()
    }

    const handleKeyDown = (event) => {
        // Keeps Escape from also closing the expanded office.
        if (event.key !== "Escape") return
        event.preventDefault()
        event.stopPropagation()
        close()
    }

    return (
        <section aria-label={label} className={clsx("office-panel", className)} onKeyDown={handleKeyDown}>
            <div className="flex items-center gap-2">
                <p className="flex-1 min-w-0">
                    {title}
                    <span className="block text-sm text-accent">{note}</span>
                </p>
                {action}
                <button type="button" aria-label={closeLabel} onClick={close} className="office-close custom-bg">
                    <X aria-hidden="true" />
                </button>
            </div>

            {children}
        </section>
    )
}

export default OfficePanel
