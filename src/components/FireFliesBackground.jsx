"use client"
import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useReducedMotion } from "framer-motion";

// These pages have their own backdrop.
const PAGES_WITHOUT_FIREFLIES = ["/", "/about", "/office"];

const createFirefly = () => ({
    id: Math.random(),
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    animationDuration: `${Math.random() * 5 + 5}s`
})

const FireFliesBackground = () => {
    const [fireflies, setFireflies] = useState([]);

    const reduceMotion = useReducedMotion();
    const isHidden = PAGES_WITHOUT_FIREFLIES.includes(usePathname());

    useEffect(() => {
        if (reduceMotion || isHidden) return;

        const addFireflyPeriodically = () => {
            const newFirefly = createFirefly();
            setFireflies(currentFireflies =>
            [
                ...currentFireflies.slice(-14),
                newFirefly
            ]
            );
        };

        const interval = setInterval(addFireflyPeriodically, 1000);

        return () => clearInterval(interval)
    }, [reduceMotion, isHidden]);

    if (isHidden) return null;

    return (
        <div className='fixed top-0 left-0 w-full h-full -z-10 overflow-hidden'>
            {fireflies.map((firefly) => {
                return (
                    <div
                        key={firefly.id}
                        className='absolute rounded-full w-[10px] h-[10px] bg-firefly-radial'
                        style={{
                            top: firefly.top,
                            left: firefly.left,
                            animation: `move ${firefly.animationDuration} infinite alternate`
                        }}
                    ></div>
                );
            })}
        </div>
    );
};

export default FireFliesBackground