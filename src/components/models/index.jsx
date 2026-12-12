"use client"
import dynamic from "next/dynamic";

// `ssr: false` is only allowed in client components, so pages import the models from here.
export const Wizard = dynamic(() => import("./Wizard"), { ssr: false });
export const HatModel = dynamic(() => import("./HatModel"), { ssr: false });
export const BookModel = dynamic(() => import("./BookModel"), { ssr: false });
export const Staff = dynamic(() => import("./Staff"), { ssr: false });
