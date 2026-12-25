"use client"
import { useState } from "react"
import Link from "next/link"
import { useOffice } from "@/components/office/OfficeProvider"

// A link to another page. While the 3D room is still loading, its page is fetched ahead only once
// a visitor points at, touches or focuses the link. After that, Next.js does so as usual.
const PageLink = (props) => {
    const { isRoomLoading } = useOffice()
    const [isLikely, setIsLikely] = useState(false)
    const expect = () => setIsLikely(true)

    return <Link prefetch={isRoomLoading && !isLikely ? false : null} onPointerEnter={expect} onFocus={expect} {...props} />
}

export default PageLink
