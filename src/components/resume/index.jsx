import React from "react";
import ItemLayout from "./itemLayout";
import SkillIcons from "../SkillIcons";
import ProjectLinks from "../projects/ProjectLinks";
import { projectsData } from "@/app/data";

const ResumeDetails = () => {
    return (
        <section className="py-10 w-full">
            <div className="grid grid-cols-12 gap-4 xs:gap-6 md:gap-8 w-full">
                {/* Experience Section */}
                <ItemLayout className={"col-span-full row-span-1 text-accent"}>
                    <h2 className="font-semibold w-full text-center text-2xl sm:text-5xl">
                        EXPERIENCE:
                    </h2>
                </ItemLayout>

                <ItemLayout className="col-span-full xl:col-span-6 flex-col items-start">
                    <div className="space-y-6">
                        <div>
                            <h3 className="font-semibold text-lg xl:text-xl 2xl:text-2xl text-accent">Johnson & Johnson Insurance</h3>
                            <p className="text-sm xl:text-xl 2xl:text-xl text-foreground/60">St. Petersburg, FL (Remote)</p>
                        </div>
                        <div>
                            <h4 className="font-semibold xl:text-xl 2xl:text-2xl">Programmer I</h4>
                            <p className="2xl:text-2xl">May 2026 - <span className="text-accent">Present</span></p>
                            <ul className="list-disc ml-4 mt-2 space-y-1 xl:text-xl 2xl:text-2xl">
                                <li>Develop and maintain <span className="font-semibold">insurance rating portals</span> and business logic with <span className="font-semibold">C#, .NET, Angular, and TypeScript</span>.</li>
                                <li>Write <span className="font-semibold">T-SQL</span> for SQL Server in support of rating, reporting, and insurance business logic.</li>
                                <li>Develop and maintain reporting and document generation systems with <span className="font-semibold">Telerik</span>, <span className="font-semibold">Azure Blob Storage</span>, and <span className="font-semibold">Azure DevOps</span>.</li>
                                <li>Integrate <span className="font-semibold">AI-assisted development with Claude Code</span> into daily engineering workflows.</li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold xl:text-xl 2xl:text-2xl">Junior Developer</h4>
                            <p className="2xl:text-2xl">April 2025 - May 2026</p>
                            <ul className="list-disc ml-4 mt-2 space-y-1 xl:text-xl 2xl:text-2xl">
                                <li>Developed and maintained <span className="font-semibold">T-SQL stored procedures</span> and database functions supporting Motion&apos;s Flood and High Value Homes rating platform.</li>
                                <li>Enhanced system reliability with <span className="font-semibold">debug logging, new database tables, and versioned schema changes</span> to meet compliance and audit needs.</li>
                                <li>Maintained <span className="font-semibold">Telerik reports</span> and PDF delivery via <span className="font-semibold">Azure Blob Storage</span>.</li>
                            </ul>
                        </div>
                    </div>
                </ItemLayout>

                <ItemLayout className="col-span-full xl:col-span-6 flex-col items-start">
                    <div className="space-y-6">
                        <div>
                            <h3 className="font-semibold text-lg xl:text-xl 2xl:text-2xl text-accent">Enumerate (formerly TOPS Software)</h3>
                            <p className="text-sm xl:text-xl 2xl:text-xl text-foreground/60">Clearwater, FL (Remote)</p>
                        </div>
                        <div>
                            <h4 className="font-semibold xl:text-xl 2xl:text-2xl">Data Conversion Team Lead</h4>
                            <p className="2xl:text-2xl">January 2021 - April 2025</p>
                            <ul className="list-disc ml-4 mt-2 space-y-1 xl:text-xl 2xl:text-2xl">
                                <li>Led the data conversion team for SaaS customer onboarding projects.</li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold xl:text-xl 2xl:text-2xl">Data Conversion Specialist</h4>
                            <p className="2xl:text-2xl">January 2020 - December 2020</p>
                        </div>
                        <div>
                            <h4 className="font-semibold xl:text-xl 2xl:text-2xl">Highlights across both roles</h4>
                            <ul className="list-disc ml-4 mt-2 space-y-1 xl:text-xl 2xl:text-2xl">
                                <li>Developed & deployed a Python automation tool that cut manual data validation time by 50%.</li>
                                <li>Reduced file transfer size by up to 90% through a custom JavaScript filter, accelerating enterprise data migration.</li>
                                <li>Collaborated with engineers to refine the &quot;New Community Setup Wizard&quot;, leveraging data migration expertise.</li>
                                <li>Accelerated data-migration workflows, reducing time-to-value from 90 days to 60 days.</li>
                                <li>Completed 3-15 data conversion projects each month.</li>
                            </ul>
                        </div>
                    </div>
                </ItemLayout>

                <ItemLayout className={"col-span-full lg:col-span-6 flex-col items-start row-span-1"}>
                    <div className="space-y-6">
                        <div>
                            <h3 className="font-semibold text-lg 2xl:text-xl">Project Manager: Customer Onboarding</h3>
                            <p className="">TOPS Software | November 2017 - December 2019</p>
                            <p className="text-sm text-foreground/60 2xl:text-xl">Clearwater, FL (On-Site)</p>
                            <ul className="list-disc ml-4 mt-2 space-y-1 2xl:text-xl">
                                <li>Coordinated 3-10 customer onboarding projects/month, migrating clients to a new SaaS platform.</li>
                                <li>Streamlined communication between product, engineering, and client stakeholders.</li>
                            </ul>
                        </div>
                    </div>
                </ItemLayout>

                <ItemLayout className={"col-span-full lg:col-span-6 flex-col items-start row-span-1"}>
                    <div className="space-y-6">
                        <div>
                            <h3 className="font-semibold text-lg 2xl:text-xl">Customer Support Specialist</h3>
                            <p className="">TOPS Software | October 2013 - October 2017</p>
                            <p className="text-sm text-foreground/60 2xl:text-xl">Clearwater, FL (On-Site)</p>
                            <ul className="list-disc ml-4 mt-2 space-y-1 2xl:text-xl">
                                <li>Resolved 5-20 customer support tickets daily as a top-tier service provider.</li>
                                <li>Conducted advanced troubleshooting and partnered with engineering to document and fix bugs.</li>
                                <li>Collaborated with internal teams to translate user pain points into improvements.</li>
                            </ul>
                        </div>
                    </div>
                </ItemLayout>

                {/* Skills Section */}
                <ItemLayout className={"col-span-full row-span-1 text-accent"}>
                    <h2 className="font-semibold w-full text-center text-2xl sm:text-5xl">
                        SKILLS:
                    </h2>
                </ItemLayout>

                <ItemLayout className="col-span-full flex-col items-start row-span-1">
                    <div className="space-y-6">
                        <div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div>
                            <span className="font-semibold">Languages/Frameworks:</span><br />
                            C#, .NET, Angular, TypeScript, SQL Server/T-SQL, Java (OOP), Python, JavaScript (React/Node), React Native, Expo, SwiftUI (via Expo UI), GraphQL, SQL (Oracle/PostgreSQL), SQLite, C++, Butano, R, HTML/CSS, Rust, Tauri
                            </div>
                            <div>
                            <span className="font-semibold">Cloud & DevOps:</span><br />
                            Azure DevOps, Azure Repos, Azure Pipelines, Azure SQL Database, Azure Blob Storage, Linux, AWS (EC2), Oracle OCI, Supabase, MongoDB Atlas, Vercel, Docker, GitHub Actions
                            </div>
                            <div>
                            <span className="font-semibold">Developer Tools:</span><br />
                            Telerik, Claude Code, OpenAI Codex, ChatGPT, GitHub Copilot, Git, Jira, SQL Server Management Studio (SSMS), Visual Studio, VS Code, IntelliJ, Jupyter Notebook, Postman, Vite, Quasar, pytest, ImageMagick
                            </div>
                        </div>
                        </div>
                    </div>
                </ItemLayout>

                <ItemLayout className={"col-span-full"}>
                    <SkillIcons />
                </ItemLayout>

                {/* Education Section */}
                <ItemLayout className={"col-span-full row-span-1 text-accent"}>
                    <h2 className="font-semibold w-full text-center text-2xl sm:text-5xl">
                        EDUCATION:
                    </h2>
                </ItemLayout>

                <ItemLayout className={"col-span-full lg:col-span-8 row-span-2 flex-col items-start"}>
                    <div className="font-light text-base 2xl:text-xl">
                        <h3 className="font-semibold text-accent 2xl:text-xl">University of Florida</h3>
                        <p className="2xl:text-xl">Bachelor of Science in <span className="font-semibold">Computer Science</span>, <em>Cum Laude</em></p>
                        <p className="2xl:text-xl">College of Liberal Arts and Sciences</p>
                        <p className="2xl:text-xl">December 2024 | Gainesville, FL</p>
                        <p className="2xl:text-xl">3.93 GPA</p>
                        <p className="mt-2 2xl:text-xl"><span className="font-semibold">Relevant Courses:</span> Software Engineering, Data Structures and Algorithms, Operating Systems, Information and Database Management Systems, Information Security, Data Science</p>
                    </div>
                </ItemLayout>

                <ItemLayout className={"col-span-full lg:col-span-4 lg:row-span-1"}>
                    <p className="font-semibold w-full text-center text-2xl sm:text-5xl">
                        3.93 GPA
                    </p>
                </ItemLayout>

                <ItemLayout className={"col-span-full lg:col-span-4 lg:row-span-1"}>
                    <p className="font-semibold w-full text-center text-2xl sm:text-5xl">
                        2024 Grad
                    </p>
                </ItemLayout>

                {/* Projects Section */}
                <ItemLayout className={"col-span-full row-span-1 text-accent"}>
                    <h2 className="font-semibold w-full text-center text-2xl sm:text-5xl">
                        PROJECTS:
                    </h2>
                </ItemLayout>

                {projectsData.map(({id, name, tagline, stack, date, highlights, links, note}) => (
                    <ItemLayout key={id} className={"col-span-full xl:col-span-6 flex-col items-start"}>
                        <div>
                            <h3 className="font-semibold text-lg">{name}: {tagline}</h3>
                            <p>{stack.join(", ")} | {date}</p>
                            <ul className="list-disc ml-4 mt-2 space-y-1">
                                {highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                            </ul>
                            <ProjectLinks name={name} links={links} note={note} className="mt-4" />
                        </div>
                    </ItemLayout>
                ))}
            </div>
        </section>
    )
}

export default ResumeDetails;
