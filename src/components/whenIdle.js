// Runs after the page and its images have loaded. Safari may lack requestIdleCallback.
// Returns a function that cancels.
export const whenIdle = (callback) => {
    let cancelIdle = () => {}

    const schedule = () => {
        if (window.requestIdleCallback) {
            const id = window.requestIdleCallback(callback, { timeout: 2000 })
            cancelIdle = () => window.cancelIdleCallback(id)
        } else {
            const id = setTimeout(callback, 200)
            cancelIdle = () => clearTimeout(id)
        }
    }

    if (document.readyState === "complete") schedule()
    else window.addEventListener("load", schedule, { once: true })

    return () => {
        window.removeEventListener("load", schedule)
        cancelIdle()
    }
}
