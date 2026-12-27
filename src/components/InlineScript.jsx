"use client"

// Runs while the browser reads the page, before React starts. On later navigations it does nothing,
// and the other type keeps React from warning about that.
const InlineScript = ({html}) => (
    <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: html }}
    />
)

export default InlineScript
