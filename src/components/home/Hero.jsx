import Button from "@/components/Button";
import HeroOffice from "./HeroOffice";
import PageLink from "./PageLink";
import Backdrop from "./backdrop";

const Hero = () => {
    return (
        <section aria-labelledby="home-title" className="home-hero">
            <Backdrop />

            <div className="home-hero-grid home-container">
                <div className="home-hero-copy">
                    <p className="font-mono text-accent text-sm lg:text-base font-medium tracking-[0.2em]">
                        SOFTWARE DEVELOPER
                    </p>
                    <h1 id="home-title" className="home-title font-bold tracking-tight">
                        Alec Patterson
                    </h1>
                    <p className="text-xl xs:text-2xl lg:text-3xl font-medium [text-wrap:balance] [@media(max-height:500px)]:text-lg">
                        AI-assisted development, grounded in software engineering fundamentals.
                    </p>
                    <p className="max-w-[34rem] text-base lg:text-lg text-foreground/90 [text-wrap:pretty]">
                        I build technology solutions professionally and recreationally. Please explore my website and don&apos;t hesitate to contact me if you&apos;d like to chat.
                    </p>
                    <div className="flex flex-wrap gap-3 xs:gap-4 pt-2">
                        <Button as={PageLink} href="/projects" className="!px-4 xs:!px-6">Explore my projects</Button>
                        <Button as={PageLink} href="/about" variant="outline" className="!px-4 xs:!px-6">About</Button>
                    </div>
                    {/* <p className="font-mono text-sm text-foreground/80">
                        C# · .NET · Angular · SQL Server
                    </p> */}
                </div>

                <HeroOffice />
            </div>
        </section>
    )
}

export default Hero
