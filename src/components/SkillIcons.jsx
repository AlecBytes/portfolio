import Image from "next/image";
import { skillIcons } from "@/app/data";

// Shared by About and Resume. Each icon has a margin of its own, so the negative one lines up the
// first and last with the page.
const SkillIcons = () => {
    return (
        <ul aria-label="Skills" className="grid grid-cols-[repeat(15,minmax(0,1fr))] -mx-[0.5%]">
            {skillIcons.map(([id, name]) => (
                <li key={id} className="p-[7.3%]">
                    <Image
                        src={`/skills/${id}.svg`}
                        alt={name}
                        title={name}
                        width={256}
                        height={256}
                        unoptimized
                        className="w-full h-auto"
                    />
                </li>
            ))}
        </ul>
    )
}

export default SkillIcons
