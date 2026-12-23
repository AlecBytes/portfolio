import ModelBoundary from "@/components/ModelBoundary";
import RenderModel from "@/components/RenderModel";

// Compact 3D header shared by About and Resume.
const PageHero = ({model, title, subtitle, children}) => {
    return (
        <div className="relative w-full h-[55vh] min-h-[22rem] flex flex-col items-center justify-end text-center">
            <div className="absolute inset-x-0 top-0 h-3/4">
                <ModelBoundary>
                    <RenderModel>
                        {model}
                    </RenderModel>
                </ModelBoundary>
            </div>

            <h1 className="relative font-bold text-5xl xs:text-6xl lg:text-7xl text-accent">
                {title}
            </h1>
            <p className="relative font-light text-foreground text-lg mt-2">
                {subtitle}
            </p>
            {children}
        </div>
    )
}

export default PageHero
