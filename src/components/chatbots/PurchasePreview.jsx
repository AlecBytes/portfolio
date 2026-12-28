"use client"
import { useLayoutEffect, useRef, useState } from "react"
import { X } from "lucide-react"
import Button from "@/components/Button"
import JumpLink from "./JumpLink"

const PreviewDialog = ({product, onClose}) => {
    const dialogRef = useRef(null)
    const titleRef = useRef(null)
    const [isPaid, setIsPaid] = useState(false)

    // Closing through the element returns focus to the button that opened it.
    useLayoutEffect(() => {
        const dialog = dialogRef.current
        dialog.showModal()
        return () => dialog.close()
    }, [])

    const pay = () => {
        setIsPaid(true)
        titleRef.current.focus()
    }

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="purchase-title"
            className="office-dialog"
            onClick={(event) => event.target === event.currentTarget && onClose()}
            onClose={(event) => !event.currentTarget.open && onClose()}
        >
            <div className="p-6 xs:p-8 space-y-5">
                <div className="flex items-start justify-between gap-4">
                    <h2 ref={titleRef} id="purchase-title" tabIndex={-1} className="pt-1.5 text-xl xs:text-2xl font-semibold text-accent focus:outline-none">
                        {isPaid ? "Ready to download" : `Buy the ${product.name}`}
                    </h2>
                    <button type="button" aria-label="Close dialog" onClick={onClose} className="office-close custom-bg -mt-1 -mr-1">
                        <X aria-hidden="true" />
                    </button>
                </div>

                <p className="text-sm text-foreground/80">This is a simulated purchase. Nothing is charged, and there is no file yet.</p>

                {isPaid ? (
                    <>
                        <p>{product.file} would download here, and a receipt with the same link would arrive by email.</p>
                        <p>
                            Want help setting it up?{" "}
                            <JumpLink to="request" request={{help: "Implementation", chatbot: product.name}} onJump={() => dialogRef.current.close()} className="text-accent underline underline-offset-4 hover:no-underline">
                                Request implementation
                            </JumpLink>
                        </p>
                        <Button as="button" type="button" onClick={onClose}>Close</Button>
                    </>
                ) : (
                    <>
                        <dl className="flex justify-between gap-4 py-3 border-y border-foreground/15">
                            <dt>{product.name}</dt>
                            <dd>{product.price} <span className="text-foreground/80">(draft price)</span></dd>
                        </dl>
                        <p>In the finished version, you would pay on a secure checkout page and get the download right away.</p>
                        <Button as="button" type="button" onClick={pay}>Simulate payment</Button>
                    </>
                )}
            </div>
        </dialog>
    )
}

// Shows how buying a download would work. A hosted checkout would replace it. See ADR 0009.
const PurchasePreview = ({product}) => {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <>
            <Button as="button" type="button" aria-label={`Preview purchase of the ${product.name}`} onClick={() => setIsOpen(true)}>Preview purchase</Button>
            {isOpen && <PreviewDialog product={product} onClose={() => setIsOpen(false)} />}
        </>
    )
}

export default PurchasePreview
