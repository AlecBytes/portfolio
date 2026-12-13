import Image from "next/image";
import bg from "../../../../public/background/about-background.png";
import Button from "@/components/Button";
import { pageMetadata } from "../../metadata";

export const metadata = pageMetadata({
  title: "Chatbot",
  description: "Alec Patterson's AI chatbot is undergoing a magical metamorphosis and will return soon.",
  path: "/chatbot",
});

// Shown while the chatbot is offline. See CHATBOT_OFFLINE in next.config.mjs.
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
          The chatbot will return soon
        </h1>
        <p className="font-light">
          My chatbot is undergoing a magical metamorphosis. Until it returns, you can learn about my background and work here:
        </p>
        <div className="flex flex-col xs:flex-row items-center justify-center gap-4">
          <Button href="/about">About me</Button>
          <Button href="/projects">View projects</Button>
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
