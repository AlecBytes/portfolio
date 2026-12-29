"use client"
import { useLayoutEffect, useRef } from "react"

// Arrives as visitors scroll to it. Add graph-copy to className around text. The server sends it
// visible, so on the first load everything already on the screen can be read before React starts.
// After a move between pages the whole page is new, so what is on the screen arrives as well.
const ItemLayout = ({as: Component = "div", children, className}) => {
    const itemRef = useRef(null)

    useLayoutEffect(() => {
        const item = itemRef.current
        if (item.closest("[data-moved]")) item.dataset.arrival = "waiting"

        const observer = new IntersectionObserver((entries) => {
            if (!entries.some(({isIntersecting}) => isIntersecting)) {
                item.dataset.arrival = "waiting"
                return
            }
            if (item.dataset.arrival) item.dataset.arrival = "now"
            observer.disconnect()
        })
        observer.observe(item)

        return () => {
            observer.disconnect()
            delete item.dataset.arrival
        }
    }, [])

    return <Component ref={itemRef} className={className}>{children}</Component>
}

export default ItemLayout
