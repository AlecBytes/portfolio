import clsx from "clsx";
import ItemLayout from "./ItemLayout";

// Large numbers with a label below. They share a row until there is room for them beside the text.
const Stats = ({stats, className}) => {
    return (
        <ItemLayout className={clsx("graph-copy grid grid-cols-3 lg:grid-cols-1 gap-4", className)}>
            {stats.map(([value, label]) => (
                <p key={label} className="font-semibold text-accent">
                    <span className="block text-3xl sm:text-5xl lg:text-6xl">{value}</span>{" "}
                    <span className="block mt-1 lg:mt-2 text-sm sm:text-base lg:text-lg leading-snug text-foreground">{label}</span>
                </p>
            ))}
        </ItemLayout>
    )
}

export default Stats
