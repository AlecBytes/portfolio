// The four kinds of chatbot, from simplest to most capable. Each id matches a chat in demos.js.
export const chatbots = [
  {
    id: "guided",
    name: "Guided chatbot",
    situation: "Most visitors need one of the same few things",
    description:
      "Visitors pick from buttons, and each choice leads to the next step. It can't misread a question, because there is nothing to type.",
    bestFor: [
      "Bookings, quotes and order status",
      "Collecting details before a person takes over",
    ],
    avoid: "Visitors ask things you can't list in advance.",
    costs: "Website hosting. No AI fees.",
  },
  {
    id: "faq",
    name: "FAQ chatbot",
    situation: "We keep answering the same questions",
    description:
      "Visitors type a question, and the bot looks for the closest match among answers you wrote. It says so when it finds none.",
    bestFor: [
      "Hours, prices, returns and other short answers",
      "Answers that must be worded exactly as approved",
    ],
    avoid: "Answers depend on the details of each question.",
    costs: "Website hosting. No AI fees.",
  },
  {
    id: "knowledge",
    name: "Knowledge chatbot",
    situation: "The answer is somewhere in our documents",
    description:
      "The bot finds the relevant passages in your documents, and an AI model writes an answer from them with its sources. This is called retrieval-augmented generation, or RAG.",
    bestFor: [
      "Manuals, policies and large help centers",
      "Staff who search internal documents",
    ],
    avoid: "A wrong answer would be costly and nobody checks the sources.",
    costs: "Hosting, a search index and AI fees for each answer.",
  },
  {
    id: "agent",
    name: "Agent chatbot",
    situation: "Visitors want something done, not just answered",
    description:
      "An AI model works with your other systems. It can look up an order or change a booking, and it should ask before doing anything final.",
    bestFor: [
      "Requests that end in an action, such as rescheduling",
      "Businesses whose booking or order system has an API",
    ],
    avoid: "You haven't decided what it may do without a person.",
    costs: "Hosting and the highest AI fees, because one request takes several steps.",
  },
];

// Planned downloads. Neither exists yet. The prices are drafts in US dollars, paid once.
export const products = [
  {
    id: "guided",
    name: "Guided chatbot",
    file: "guided-chatbot.zip",
    price: "$49",
    description: "Write your steps and buttons in one settings file.",
  },
  {
    id: "faq",
    name: "FAQ chatbot",
    file: "faq-chatbot.zip",
    price: "$79",
    description: "List your questions and answers in one settings file.",
  },
];

export const plannedContents = [
  "A chat window to add to your site with one script tag",
  "Settings for your colors, name and greeting",
  "A setup guide with an example to copy",
];

export const helpOptions = [
  { value: "Customization", label: "Customize a chatbot for my business" },
  { value: "Implementation", label: "Add a chatbot to my site" },
  { value: "Not sure", label: "Help me choose" },
];
