import React from "react";
import ItemLayout from "../ItemLayout";
import SkillIcons from "../SkillIcons";
import Stats from "../Stats";
import Button from "../Button";
import ProjectLinks from "../projects/ProjectLinks";
import { projectsData, resumeSkillCategories } from "@/app/data";

const ResumeDetails = () => {
    return (
        <section aria-label="Resume details" className="home-container isolate pt-2 pb-10">
            <div className="grid grid-cols-12 gap-x-4 xs:gap-x-6 md:gap-x-8 lg:gap-x-12 gap-y-10 md:gap-y-12 w-full">
                {/* Experience Section */}
                <h2 className="on-graph col-span-full justify-self-start mt-4 -mb-4 md:-mb-6 text-2xl md:text-3xl font-semibold text-accent">
                    Experience
                </h2>

                <ItemLayout className="graph-copy col-span-full lg:col-span-6 text-foreground/90 md:text-lg">
                    <div className="space-y-6">
                        <div>
                            <h3 className="font-semibold text-xl md:text-2xl text-accent">Johnson & Johnson Insurance</h3>
                            <p className="text-base text-foreground/80">St. Petersburg, FL (Remote)</p>
                        </div>
                        <div>
                            <h4 className="font-semibold text-lg md:text-xl text-foreground">Programmer I</h4>
                            <p>May 2026 - <span className="text-accent">Present</span></p>
                            <ul className="list-disc ml-5 mt-2 space-y-1">
                                <li>Develop and maintain <span className="font-semibold">insurance rating portals</span> and business logic with <span className="font-semibold">C#, .NET, Angular, and TypeScript</span>.</li>
                                <li>Write <span className="font-semibold">T-SQL</span> for SQL Server in support of rating, reporting, and insurance business logic.</li>
                                <li>Develop and maintain reporting and document generation systems with <span className="font-semibold">Telerik</span>, <span className="font-semibold">Azure Blob Storage</span>, and <span className="font-semibold">Azure DevOps</span>.</li>
                                <li>Integrate <span className="font-semibold">AI-assisted development with Claude Code</span> into daily engineering workflows.</li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold text-lg md:text-xl text-foreground">Junior Developer</h4>
                            <p>April 2025 - May 2026</p>
                            <ul className="list-disc ml-5 mt-2 space-y-1">
                                <li>Developed and maintained <span className="font-semibold">T-SQL stored procedures</span> and database functions supporting Motion&apos;s Flood and High Value Homes rating platform.</li>
                                <li>Enhanced system reliability with <span className="font-semibold">debug logging, new database tables, and versioned schema changes</span> to meet compliance and audit needs.</li>
                                <li>Maintained <span className="font-semibold">Telerik reports</span> and PDF delivery via <span className="font-semibold">Azure Blob Storage</span>.</li>
                            </ul>
                        </div>
                    </div>
                </ItemLayout>

                <ItemLayout className="graph-copy col-span-full lg:col-span-6 text-foreground/90 md:text-lg">
                    <div className="space-y-6">
                        <div>
                            <h3 className="font-semibold text-xl md:text-2xl text-accent">Enumerate (formerly TOPS Software)</h3>
                            <p className="text-base text-foreground/80">Clearwater, FL (Remote)</p>
                        </div>
                        <div>
                            <h4 className="font-semibold text-lg md:text-xl text-foreground">Data Conversion Team Lead</h4>
                            <p>January 2021 - April 2025</p>
                            <ul className="list-disc ml-5 mt-2 space-y-1">
                                <li>Led the data conversion team for SaaS customer onboarding projects.</li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold text-lg md:text-xl text-foreground">Data Conversion Specialist</h4>
                            <p>January 2020 - December 2020</p>
                        </div>
                        <div>
                            <h4 className="font-semibold text-lg md:text-xl text-foreground">Highlights across both roles</h4>
                            <ul className="list-disc ml-5 mt-2 space-y-1">
                                <li>Developed & deployed a Python automation tool that cut manual data validation time by 50%.</li>
                                <li>Reduced file transfer size by up to 90% through a custom JavaScript filter, accelerating enterprise data migration.</li>
                                <li>Collaborated with engineers to refine the &quot;New Community Setup Wizard&quot;, leveraging data migration expertise.</li>
                                <li>Accelerated data-migration workflows, reducing time-to-value from 90 days to 60 days.</li>
                                <li>Completed 3-15 data conversion projects each month.</li>
                            </ul>
                        </div>
                    </div>
                </ItemLayout>

                <ItemLayout className="graph-copy col-span-full lg:col-span-6 text-foreground/90 md:text-lg">
                    <div>
                        <div>
                            <h3 className="font-semibold text-xl md:text-2xl text-accent">Project Manager: Customer Onboarding</h3>
                            <p>TOPS Software | November 2017 - December 2019</p>
                            <p className="text-base text-foreground/80">Clearwater, FL (On-Site)</p>
                            <ul className="list-disc ml-5 mt-2 space-y-1">
                                <li>Coordinated 3-10 customer onboarding projects/month, migrating clients to a new SaaS platform.</li>
                                <li>Streamlined communication between product, engineering, and client stakeholders.</li>
                            </ul>
                        </div>
                    </div>
                </ItemLayout>

                <ItemLayout className="graph-copy col-span-full lg:col-span-6 text-foreground/90 md:text-lg">
                    <div>
                        <div>
                            <h3 className="font-semibold text-xl md:text-2xl text-accent">Customer Support Specialist</h3>
                            <p>TOPS Software | October 2013 - October 2017</p>
                            <p className="text-base text-foreground/80">Clearwater, FL (On-Site)</p>
                            <ul className="list-disc ml-5 mt-2 space-y-1">
                                <li>Resolved 5-20 customer support tickets daily as a top-tier service provider.</li>
                                <li>Conducted advanced troubleshooting and partnered with engineering to document and fix bugs.</li>
                                <li>Collaborated with internal teams to translate user pain points into improvements.</li>
                            </ul>
                        </div>
                    </div>
                </ItemLayout>

                {/* Skills Section */}
                <h2 className="on-graph col-span-full justify-self-start mt-4 -mb-4 md:-mb-6 text-2xl md:text-3xl font-semibold text-accent">
                    Skills
                </h2>

                <ItemLayout className="graph-copy col-span-full">
                    <div className="grid w-full grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 lg:gap-x-12 gap-y-6">
                        {resumeSkillCategories.map(({title, skills}) => (
                            <div key={title} className="min-w-0">
                                <h3 className="font-semibold text-lg text-accent">{title}</h3>
                                <p className="mt-1 text-foreground/90">{skills.join(", ")}</p>
                            </div>
                        ))}
                    </div>
                </ItemLayout>

                <ItemLayout className="col-span-full">
                    <SkillIcons />
                </ItemLayout>

                {/* Education Section */}
                <h2 className="on-graph col-span-full justify-self-start mt-4 -mb-4 md:-mb-6 text-2xl md:text-3xl font-semibold text-accent">
                    Education
                </h2>

                <ItemLayout className="graph-copy col-span-full lg:col-span-8">
                    <div className="text-foreground/90 md:text-lg">
                        <h3 className="font-semibold text-xl md:text-2xl text-accent">University of Florida</h3>
                        <p>Bachelor of Science in <span className="font-semibold">Computer Science</span>, <em>Cum Laude</em></p>
                        <p>College of Liberal Arts and Sciences</p>
                        <p>December 2024 | Gainesville, FL</p>
                        <p>3.93 GPA</p>
                        <p className="mt-2"><span className="font-semibold">Relevant Courses:</span> Software Engineering, Data Structures and Algorithms, Operating Systems, Information and Database Management Systems, Information Security, Data Science</p>
                    </div>
                </ItemLayout>

                <Stats stats={[["3.93", "GPA"], ["2024", "Grad"]]} className="col-span-full lg:col-span-4 lg:self-center lg:justify-self-start lg:gap-8" />

                {/* Projects Section */}
                <h2 className="on-graph col-span-full justify-self-start mt-4 -mb-4 md:-mb-6 text-2xl md:text-3xl font-semibold text-accent">
                    Projects
                </h2>

                {projectsData.map(({id, name, tagline, stack, date, highlights, links, note}) => (
                    <ItemLayout key={id} className="graph-copy col-span-full lg:col-span-6">
                        <div>
                            <h3 className="font-semibold text-lg md:text-xl text-accent">{name}: {tagline}</h3>
                            <p className="mt-1 text-foreground/80">{stack.join(", ")} | {date}</p>
                            <ul className="list-disc ml-5 mt-2 space-y-1">
                                {highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                            </ul>
                            <ProjectLinks name={name} links={links} note={note} className="mt-4" />
                        </div>
                    </ItemLayout>
                ))}
            </div>

            <p className="mt-10 text-center">
                <Button href="/contact">Contact Me</Button>
            </p>
        </section>
    )
}

export default ResumeDetails;
