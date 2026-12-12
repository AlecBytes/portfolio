import Image from "next/image";
import bg from "../../../../public/background/about-background.png";
import Button from "@/components/Button";
import { pageMetadata } from "../../metadata";

export const metadata = pageMetadata({
  title: "Chatbot",
  description: "Ask Alec Patterson's AI chatbot about his background. It has not been updated recently.",
  path: "/chatbot",
});

// Set when the separately deployed chatbot is available. See next.config.mjs.
const hasChatbot = Boolean(process.env.NEXT_CHATBOT_DOMAIN);

// Shown before the chatbot so visitors know its answers may be out of date.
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
          Before you chat
        </h1>
        <p className="font-light">
          I built this chatbot in 2025 to answer questions about my background, and I haven&apos;t updated it since. It doesn&apos;t know about my latest experience or projects, so some answers may be out of date.
        </p>
        <div className="flex flex-col xs:flex-row items-center justify-center gap-4">
          <Button href="/about">About me</Button>
          <Button href="/projects">View projects</Button>
          <Button href="/resume">View résumé</Button>
        </div>
        {hasChatbot && (
          <p>
            {/* A plain link: the chatbot is a separate app, so it needs a full page load. */}
            <a href="/chatbot/chat" className="inline-block px-6 py-3 font-medium rounded-lg border border-accent text-accent hover:bg-accent hover:text-black transition-colors">
              Continue to the chatbot
            </a>
          </p>
        )}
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
