"use client"
import dynamic from "next/dynamic";

// `ssr: false` is only allowed in client components, so pages import the models from here.
export const Wizard = dynamic(() => import("./Wizard"), { ssr: false });
