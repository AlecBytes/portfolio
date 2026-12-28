"use client"
import HomeLayout from "@/app/(home)/layout"
import SiteLayout from "@/app/(home)/(site)/layout"
import PagesLayout from "@/app/(home)/(site)/(pages)/layout"
import Button from "./Button"
import PageTitle from "./PageTitle"

// Next.js shows the 404 page outside the route groups, so it adds their layouts itself. It also
// sends the 404 page along with every other page. As a Client Component this is only a reference
// there, instead of another copy of the graph's still.
const NotFoundPage = () => (
    <HomeLayout>
        <SiteLayout>
            <PagesLayout>
                <PageTitle title="Page not found">
                    <p className="max-w-[34rem] text-base lg:text-lg text-foreground/90 [text-wrap:pretty]">
                        There is nothing at this address. The link may be old or have a typo.
                    </p>
                    <div className="flex flex-wrap gap-3 xs:gap-4 pt-2">
                        <Button href="/">Go to Home</Button>
                        <Button href="/projects" variant="outline">View projects</Button>
                    </div>
                </PageTitle>
            </PagesLayout>
        </SiteLayout>
    </HomeLayout>
)

export default NotFoundPage
