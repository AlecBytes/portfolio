import ChatbotGuide from "@/components/chatbots";
import PageTitle from "@/components/PageTitle";
import { pageMetadata } from "@/app/metadata";

export const metadata = {
  ...pageMetadata({
    title: "Chatbots",
    description:
      "Compare four kinds of chatbot with examples you can try, and see which one suits your situation. A prototype by Alec Patterson.",
    path: "/chatbots",
  }),
  // Remove once the chatbots are for sale.
  robots: { index: false },
};

export default function Chatbots() {
  return (
    <>
      <PageTitle title="Chatbots">
        <p className="max-w-2xl text-base lg:text-lg text-foreground/90 [text-wrap:pretty]">
          Four kinds of chatbot, all working for the same made-up broom repair shop. Try each one to see what it does well, then use a ready-made one or ask me to fit one to your business.
        </p>
        <p className="max-w-2xl text-sm text-foreground/80">
          This page is a prototype. The chats are simulations and nothing is for sale yet, but the request form does reach me.
        </p>
      </PageTitle>
      <ChatbotGuide />
    </>
  );
}
