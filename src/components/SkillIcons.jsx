import { skillIcons, textSkills } from "@/app/data";

const iconIds = skillIcons.map(([id]) => id).join(",");
const iconNames = skillIcons.map(([, name]) => name).join(", ");

// Shared by About and Resume. Render inside that page's ItemLayout.
const SkillIcons = () => {
    return (
        <>
            <img className="w-full h-auto"
                src={`https://skillicons.dev/icons?i=${iconIds}`}
                alt={`Skills: ${iconNames}`}
                loading="lazy"
            />
            <p className="w-full font-light text-sm md:text-base">
                <span className="font-semibold">Also:</span> {textSkills.join(", ")}
            </p>
        </>
    )
}

export default SkillIcons
