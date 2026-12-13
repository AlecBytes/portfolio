import Button from "@/components/Button";
import HeroWizard from "./HeroWizard";

const Hero = () => {
    return (
        <section aria-labelledby="home-title" className="home-hero home-container">
            <div className="home-hero-copy">
                <p className="text-accent text-sm lg:text-base font-medium tracking-[0.2em]">
                    SOFTWARE DEVELOPER
                </p>
                <h1 id="home-title" className="home-title font-bold tracking-tight">
                    Alec Patterson
                </h1>
                <p className="text-xl xs:text-2xl lg:text-3xl font-medium [text-wrap:balance]">
                    Building software. Always learning.
                </p>
                <p className="max-w-[34rem] text-base lg:text-lg text-foreground/90">
                    I&apos;m a software developer working with C#, .NET, Angular and SQL Server. I also build personal projects that combine technology with the things I enjoy.
                </p>
                <div className="flex flex-wrap gap-3 xs:gap-4 pt-2">
                    <Button href="/projects" className="!px-4 xs:!px-6">Explore my projects</Button>
                    <Button href="/resume" variant="outline" className="!px-4 xs:!px-6">View resume</Button>
                </div>
                <p className="text-sm text-foreground/80">
                    C# · .NET · Angular · SQL Server
                </p>
            </div>

            <HeroWizard />
        </section>
    )
}

export default Hero
