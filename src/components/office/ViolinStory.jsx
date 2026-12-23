"use client"
import { useEffect, useRef, useState } from "react"
import { holdMusic } from "@/components/Sound"

const ViolinStory = () => {
    const audioRef = useRef(null)
    const [isPlaying, setIsPlaying] = useState(false)
    const [hasError, setHasError] = useState(false)

    // Background music waits while the recording plays.
    useEffect(() => {
        if (isPlaying) return holdMusic()
    }, [isPlaying])

    useEffect(() => {
        const audio = audioRef.current
        return () => audio.pause()
    }, [])

    return (
        <div className="space-y-3 text-[0.9375rem] font-light">
            <p>
                I started playing clarinet in elementary school. When I switched schools in fifth grade, my new school didn&apos;t have a band. An orchestra teacher came in and played the theme from <em>Jaws</em> on a viola. I was instantly hooked.
            </p>
            <p>
                I began playing violin that year and took to it quickly. I continued through middle school and went on to a performing arts high school, where I studied violin for all four years. During that time, I also played with the Florida Youth Orchestra.
            </p>
            <p>
                I took classical guitar lessons at school, too, and experimented with electric guitar on my own.
            </p>
            <section aria-label="Classical violin recording" className="!mt-5 p-4 rounded-xl border border-accent/30 space-y-2">
                <p>
                    <strong className="block font-semibold">J. S. Bach</strong>
                    <span className="text-sm">Violin Sonata No. 1 in G minor, BWV 1001 · Adagio</span>
                </p>
                <audio
                    ref={audioRef}
                    controls
                    preload="none"
                    src="/office/bach-violin-adagio.mp3"
                    aria-label="Play Bach's Adagio"
                    className="block w-full h-[42px]"
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onError={() => {
                        setIsPlaying(false)
                        setHasError(true)
                    }}
                />
                {hasError && <p role="status" className="text-sm">The recording could not load.</p>}
                <p className="text-xs text-foreground/80">
                    Recording from{" "}
                    <a
                        href="https://commons.wikimedia.org/wiki/File:J._S._Bach_%E2%80%93_Violin_Sonata_No.1_in_G_minor,_BWV_1001,_I._Adagio.ogg"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-accent"
                    >
                        Wikimedia Commons
                    </a>
                    {" "}· CC0
                </p>
            </section>
        </div>
    )
}

export default ViolinStory
