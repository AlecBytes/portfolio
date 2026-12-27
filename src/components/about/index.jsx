import React from "react";
import ItemLayout from "../ItemLayout";
import SkillIcons from "../SkillIcons";
import GraduationWizard from "./GraduationWizard";
import Image from "next/image";
import diplomaPic from "../../../public/diploma.webp"
import gradPic2 from "../../../public/grad-photo-handShake.webp"

const stats = [
    ["10+", "years in the software industry"],
    ["3.93", "GPA at UF (cum laude)"],
    ["5+", "years in data migration"],
]

const AboutDetails = () => {
    return (
        <section aria-label="Career and education" className="home-container pt-6 pb-10">
            <div className="grid grid-cols-12 gap-x-4 xs:gap-x-6 md:gap-x-8 gap-y-10 md:gap-y-12 w-full">

                <ItemLayout isOpen className="graph-copy col-span-full lg:col-span-7 space-y-5">
                    <h2 className="text-2xl md:text-3xl font-semibold text-accent">
                        Software Developer
                    </h2>
                    <div className="md:text-lg text-foreground/90 space-y-4">
                        <p>
                            I&apos;m a software developer with a background in data migration, team leadership, and enterprise software implementation. I enjoy solving complex problems, designing intuitive applications, and building practical, maintainable software.
                        </p>
                        <p>
                            I joined Johnson &amp; Johnson Insurance as a Junior Developer in April 2025 and was promoted to Programmer I in May 2026. I develop and maintain insurance rating portals, business logic, reporting, and document generation systems using C#, .NET, Angular, TypeScript, SQL Server, Telerik, Azure DevOps, and Azure Blob Storage.
                        </p>
                        <p>
                            I use Claude Code and OpenAI Codex both at work and on my own projects. They help me get a prototype running quickly, and then I refine it step by step into something that&apos;s easy to maintain. Giving them the right context, without wasting tokens, makes a big difference.
                        </p>
                        <p>
                            Before development, I progressed from technical support to Data Conversion Team Lead at Enumerate, leading data migration and customer onboarding projects.
                        </p>
                        <p>
                            I earned my B.S. in Computer Science from the University of Florida in December 2024, graduating <em>cum laude</em> with a 3.93 GPA.
                        </p>
                        <p>
                            Outside of work, I build personal projects and sharpen my programming and algorithmic problem-solving skills through challenges like Advent of Code.
                        </p>
                    </div>
                </ItemLayout>

                <ItemLayout isOpen className="graph-copy col-span-full lg:col-span-4 lg:col-start-9 lg:self-center lg:justify-self-start grid grid-cols-3 lg:grid-cols-1 gap-4 lg:gap-12">
                    {stats.map(([value, label]) => (
                        <p key={label} className="font-semibold text-accent">
                            <span className="block text-3xl sm:text-5xl lg:text-6xl">{value}</span>{" "}
                            <span className="block mt-1 lg:mt-2 text-sm sm:text-base lg:text-lg leading-snug text-foreground">{label}</span>
                        </p>
                    ))}
                </ItemLayout>

                {/* <ItemLayout
                    className={"col-span-full sm:col-span-6 md:col-span-4 !p-0"}
                    >
                    <img
                        className="w-full h-auto"
                        src={`${process.env.NEXT_PUBLIC_GITHUB_STATS_URL}/api/top-langs?username=alecbytes&theme=transparent&hide_border=true&title_color=FEFE5B&text_color=FFFFFF&icon_color=FEFE5B&text_bold=false&langs_count=6&hide_progress=false&size_weight=0.6&count_weight=0.4&hide=makefile,shell,scss,vue,css,html,cmake,PHP`}
                        alt="AlecBytes-Top Languages"
                        loading="lazy"
                    />
                </ItemLayout> */}

                {/* <ItemLayout className={"col-span-full md:col-span-8 !p-0"}>
                    <img className="w-full h-auto"
                        src={`${process.env.NEXT_PUBLIC_GITHUB_STATS_URL}/api?username=alecbytes&theme=transparent&hide_border=true&title_color=FEFE5B&text_color=FFFFFF&icon_color=FEFE5B&text_bold=false&show=prs_merged&rank_icon=github`}
                        alt="AlecBytes - Github Stats"
                        loading="lazy" 
                    />
                </ItemLayout> */}

                {/* <ItemLayout className={"col-span-full md:col-span-6 !p-0"}>
                    <img className="w-full h-auto"
                        src={`${process.env.NEXT_PUBLIC_GITHUB_STREAK_STATS_URL}?user=alecbytes&theme=dark&hide_border=true&background=FEFE5B00&ring=FEFE5B&currStreakLabel=FEFE5B`}
                        alt="GitHub Streak"
                        loading="lazy" 
                    />
                </ItemLayout>  */}

                {/* <ItemLayout className={"col-span-full md:col-span-6 !p-0"}>
                    <a 
                        href="https://github.com/AlecBytes/pantrypal" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="block w-full hover:scale-105 transition-transform"
                    >
                        <img className="w-full h-auto"
                            src={`${process.env.NEXT_PUBLIC_GITHUB_STATS_URL}/api/pin/?username=alecbytes&repo=PantryPal&theme=transparent&hide_border=true&title_color=FEFE5B&text_color=FFFFFF&icon_color=FEFE5B&text_bold=false&description_lines_count=2`}
                            alt="AlecBytes-PantryPal"
                            loading="lazy"
                        />
                    </a>
                </ItemLayout> */}

                {/* <ItemLayout className={"col-span-full md:col-span-6 !p-0"}>
                    <a 
                        href="https://github.com/AlecBytes/dbProject" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="block w-full hover:scale-105 transition-transform"
                    >
                        <img className="w-full h-auto"
                            src={`${process.env.NEXT_PUBLIC_GITHUB_STATS_URL}/api/pin/?username=alecbytes&repo=dbProject&theme=transparent&hide_border=true&title_color=FEFE5B&text_color=FFFFFF&icon_color=FEFE5B&text_bold=false&description_lines_count=2`}
                            alt="AlecBytes-Baseball-Stats"
                            loading="lazy"
                        />
                    </a>
                </ItemLayout> */}

                {/* <ItemLayout className={"col-span-full md:col-span-6 !p-0"}>
                    <a 
                        href="https://github.com/AlecBytes/portfolio" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="block w-full hover:scale-105 transition-transform"
                    >
                        <img className="w-full h-auto"
                            src={`${process.env.NEXT_PUBLIC_GITHUB_STATS_URL}/api/pin/?username=alecbytes&repo=portfolio&theme=transparent&hide_border=true&title_color=FEFE5B&text_color=FFFFFF&icon_color=FEFE5B&text_bold=false&description_lines_count=2`}
                            alt="AlecBytes-Portfolio"
                            loading="lazy"
                        />
                    </a>
                </ItemLayout> */}

                <ItemLayout isOpen className="col-span-full space-y-4">
                    <h2 className="on-graph w-fit text-2xl md:text-3xl font-semibold text-accent">
                        Skills
                    </h2>
                    {/* Lines up the first and last icons with the page. Each has a margin of its own. */}
                    <div className="-mx-[0.5%]">
                        <SkillIcons />
                    </div>
                </ItemLayout>

                <h2 className="on-graph col-span-full justify-self-start -mb-6 md:-mb-8 text-2xl md:text-3xl font-semibold text-accent">
                    Education
                </h2>

                <ItemLayout isOpen className="col-span-full lg:col-span-6">
                    <Image
                        src={diplomaPic}
                        alt="Bachelor of Science in Computer Science diploma, University of Florida, December 2024"
                        placeholder="blur"
                        loading="lazy"
                        sizes="(min-width: 1024px) 50vw, 100vw"
                        className="w-full h-auto rounded-lg"
                    />
                </ItemLayout>

                {/* Below the pictures on wide screens, so all three share one height. */}
                <ItemLayout isOpen className="col-span-full lg:order-last lg:col-span-6 -mt-6 md:-mt-8 space-y-2">
                    <p>
                        <a
                            href="https://services.student.ufl.edu/cediploma/?p=ceDiplomaValidate"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="on-graph underline sm:text-lg hover:text-accent transition-colors"
                        >
                            UF Certified Electronic Credential Validation
                        </a>
                    </p>
                    <p className="on-graph w-fit text-sm text-foreground/80">Credential ID available on request</p>
                </ItemLayout>

                <ItemLayout isOpen className="col-span-full xs:col-span-6 lg:col-span-3">
                    <Image
                        src={gradPic2}
                        alt="Graduation Photo at University of Florida"
                        placeholder="blur"
                        loading="lazy"
                        sizes="(min-width: 1024px) 25vw, (min-width: 480px) 50vw, 100vw"
                        className="w-full h-full object-cover rounded-lg"
                    />
                </ItemLayout>

                <ItemLayout isOpen className="col-span-full xs:col-span-6 lg:col-span-3 flex items-center">
                    <GraduationWizard />
                </ItemLayout>

            </div>
        </section>
    )
}

export default AboutDetails