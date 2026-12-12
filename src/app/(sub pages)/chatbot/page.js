import Image from "next/image";
import bg from "../../../../public/background/about-background.png";
import Button from "@/components/Button";
import { pageMetadata } from "../../metadata";

export const metadata = pageMetadata({
  title: "Chatbot",
  description: "Alec Patterson's portfolio chatbot is a work in progress and needs an update.",
  path: "/chatbot",
});

// Stands in for the separately deployed chatbot. See "Restoring the chatbot" in README.md.
export default function ChatbotNotice() {
  return (
    <>
      <Image
        src={bg}
        priority
        sizes="100vw"
        alt=""
        className="-z-50 fixed top-0 left-0 w-full h-full object-cover object-center opacity-50"
      />

      <article className="custom-bg project-card max-w-2xl rounded-xl p-6 sm:p-10 text-center space-y-6">
        <h1 className="font-semibold text-3xl sm:text-4xl text-accent">
          This chatbot needs an update
        </h1>
        <p className="font-light">
          This chatbot is a work in progress and needs an update. Its information may not reflect my latest professional experience or projects. For current information, please visit my About page or résumé.
        </p>
        <div className="flex flex-col xs:flex-row items-center justify-center gap-4">
          <Button href="/about">About me</Button>
          <Button href="/resume">View résumé</Button>
        </div>
        <p className="text-sm">
          <a
            href="https://github.com/AlecBytes/rag-chatbot-alec"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline"
          >
            See how the chatbot was built
          </a>
        </p>
      </article>
    </>
  );
}
