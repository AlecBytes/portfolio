import Form from "@/components/contact/Form";
import { pageMetadata } from "@/app/metadata";
import { socialLinks } from "@/app/data";

const linkedIn = socialLinks.find(({ label }) => label === "LinkedIn").href;

export const metadata = pageMetadata({
  title: "Contact",
  description: "Send a message to Alec Patterson, software developer.",
  path: "/contact",
});

export default function Contact() {
  return (
    <article className="contact-page home-container">
      <div className="home-hero-copy">
        <h1 className="home-title font-bold tracking-tight">
          Contact Alec
        </h1>
        <p className="text-base lg:text-lg text-foreground/90 [text-wrap:pretty]">
          The best way to reach me is to message me on <a href={linkedIn} target="_blank" rel="noopener noreferrer" className="on-graph text-accent underline underline-offset-4 hover:no-underline">LinkedIn</a>. If you prefer email, use the form on this page to send me one.
        </p>
      </div>

      <div className="custom-bg page-card rounded-xl p-6 sm:p-8 flex justify-center">
        <Form />
      </div>
    </article>
  );
}
