"use client"
import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useReducedMotion } from "framer-motion";

// These pages, and any below them, show the graph instead.
const GRAPH_PAGES = ["/about", "/projects", "/resume", "/contact", "/chatbots", "/office"];

const hasGraph = (pathname) => (
    pathname === "/" || GRAPH_PAGES.some((page) => pathname === page || pathname.startsWith(`${page}/`))
);

const createFirefly = () => ({
    id: Math.random(),
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    animationDuration: `${Math.random() * 5 + 5}s`
})

const FireFliesBackground = () => {
    const [fireflies, setFireflies] = useState([]);

    const reduceMotion = useReducedMotion();
    const isHidden = hasGraph(usePathname());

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