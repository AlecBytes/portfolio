"use client"
import { useState } from "react"
import { usePathname } from "next/navigation"
import HomeHeader from "./HomeHeader"
import HomeFooter from "./HomeFooter"
import PauseButton from "./PauseButton"

// The header and footer around Home and About. They stay in place while visitors move between
// the two, and only the page in the middle changes.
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
