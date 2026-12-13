import HomeHeader from "./HomeHeader";
import Hero from "./Hero";
import FeaturedProject from "./FeaturedProject";
import HomeFooter from "./HomeFooter";

const HomeContent = () => {
    return (
        <div className="home-page flex min-h-screen flex-col">
            <HomeHeader />
            <main className="flex-1">
                <Hero />
                <FeaturedProject />
            </main>
            <HomeFooter />
        </div>
    )
}

export default HomeContent
