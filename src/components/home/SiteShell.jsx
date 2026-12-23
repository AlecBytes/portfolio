"use client"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import HomeHeader from "./HomeHeader"
import HomeFooter from "./HomeFooter"
import PauseButton from "./PauseButton"

// The header and footer around every page in (site). They stay in place while visitors move
// between pages, and only the middle changes.
const SiteShell = ({children}) => {
    const pathname = usePathname()
    // Home stays under the office overlay.
    const page = pathname === "/office" ? "/" : pathname
    const [lastPage, setLastPage] = useState(page)
    const [hasMoved, setHasMoved] = useState(false)

    if (page !== lastPage) {
        setLastPage(page)
        setHasMoved(true)
    }

    // Next.js keeps a small scroll offset when the new page's top is already in view, which would
    // cut off the header. Back and Forward keep the position the browser restores.
    const shownPage = useRef(page)
    const isHistoryMove = useRef(false)

    useEffect(() => {
        const onPopState = () => { isHistoryMove.current = true }
        window.addEventListener("popstate", onPopState)
        return () => window.removeEventListener("popstate", onPopState)
    }, [])

    useLayoutEffect(() => {
        if (page !== shownPage.current && !isHistoryMove.current) window.scrollTo(0, 0)
        shownPage.current = page
        isHistoryMove.current = false
    }, [page, pathname])

    return (
        <div className="home-page flex min-h-screen flex-col">
            <HomeHeader page={page} />
            <PauseButton hasOffice={page === "/"} />
            {/* The page fades in after a move, but not on the first load. */}
            <main className="flex-1" data-moved={hasMoved || undefined}>
                {children}
            </main>
            <HomeFooter />
        </div>
    )
}

export default SiteShell
