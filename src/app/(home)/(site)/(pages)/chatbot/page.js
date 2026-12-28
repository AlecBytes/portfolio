import Button from "@/components/Button";
import PageTitle from "@/components/PageTitle";
import { pageMetadata } from "@/app/metadata";

export const metadata = pageMetadata({
  title: "Chatbot",
  description: "Alec Patterson's AI chatbot is undergoing a magical metamorphosis and will return soon.",
  path: "/chatbot",
});

// Shown while the chatbot is offline. See CHATBOT_OFFLINE in next.config.mjs.
export default function ChatbotNotice() {
  return (
    <PageTitle title="The chatbot will return soon">
      <p className="max-w-[34rem] text-base lg:text-lg text-foreground/90 [text-wrap:pretty]">
        My chatbot is undergoing a magical metamorphosis. Until it returns, you can learn about my background and work here:
      </p>
      <div className="flex flex-wrap gap-3 xs:gap-4 pt-2">
        <Button href="/projects">View projects</Button>
        <Button href="/about" variant="outline">About me</Button>
        <Button href="/resume" variant="outline">View résumé</Button>
      </div>
      <p className="pt-2">
        <a
          href="https://github.com/AlecBytes/rag-chatbot-alec"
          target="_blank"
          rel="noopener noreferrer"
          className="on-graph text-accent underline underline-offset-4 hover:no-underline"
        >
          See how the chatbot was built
        </a>
      </p>
    </PageTitle>
  );
}
