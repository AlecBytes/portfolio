/*
Scripted chats for a fictional shop. No model or service is involved.
Each node is a reply. steps are the actions shown before it, sources the passages under it and
options the visitor's next choices. A chat with answer() also takes typed questions.
*/
const thursday = [
  { label: "Thursday morning", to: "morning" },
  { label: "Thursday afternoon", to: "afternoon" },
];

const guided = {
  nodes: {
    start: {
      text: "Welcome to Thistle & Ash. What does your broom need?",
      options: [
        { label: "Book a repair", to: "repair" },
        { label: "Check on a repair", to: "check" },
        { label: "Opening hours", to: "hours" },
      ],
    },
    repair: {
      text: "What's wrong with it?",
      options: [
        { label: "It pulls to one side", to: "pulls" },
        { label: "It's losing bristles", to: "bristles" },
        { label: "Something else", to: "other" },
      ],
    },
    pulls: { text: "That's usually a loose binding. We fix it while you wait for 12 silver. When suits you?", options: thursday },
    bristles: { text: "New bristles take two days and cost 20 silver. When can you drop it off?", options: thursday },
    other: { text: "Wren will take a look and give you a price in the shop. When suits you?", options: thursday },
    morning: { text: "You're booked for Thursday at 10:30. See you then!" },
    afternoon: { text: "You're booked for Thursday at 3:00. See you then!" },
    check: {
      text: "Which number is on your ticket?",
      options: [
        { label: "118", to: "ready" },
        { label: "121", to: "waiting" },
      ],
    },
    ready: { text: "Repair 118 is finished. You can collect it any time we're open." },
    waiting: { text: "Repair 121 is waiting for bristles. It should be ready on Friday." },
    hours: {
      text: "We're open Tuesday to Saturday, 9 to 5.",
      options: [{ label: "Book a repair", to: "repair" }],
    },
  },
};

// A keyword matches any word that starts with it.
const faqAnswers = [
  { id: "hours", keywords: ["open", "clos", "hour", "saturday", "sunday", "monday"], text: "We're open Tuesday to Saturday, 9 to 5." },
  { id: "prices", keywords: ["price", "cost", "much", "charge", "silver"], text: "Fixing a binding costs 12 silver, and new bristles cost 20." },
  { id: "time", keywords: ["long", "wait", "ready", "fast", "quick"], text: "We fix bindings while you wait. New bristles take two days." },
  { id: "appointments", keywords: ["appointment", "book", "walk", "reserve"], text: "You can walk in for small repairs. Book ahead for new bristles." },
  { id: "warranty", keywords: ["warranty", "guarantee", "cover"], text: "Our repairs have a twelve-month warranty." },
];

const faqOptions = [
  { label: "How much is a repair?" },
  { label: "When are you open?" },
  { label: "Can I fly in the rain?" },
];

const faq = {
  nodes: {
    start: { text: "Hello! Ask me about hours, prices, appointments or our warranty.", options: faqOptions },
    unknown: { text: "I don't have an answer for that. I can help with hours, prices, appointments and our warranty, or you can ask Wren in the shop.", options: faqOptions },
    ...Object.fromEntries(faqAnswers.map(({ id, text }) => [id, { text, options: faqOptions }])),
  },
  // The id of the answer that shares the most keywords with the question.
  answer(question) {
    const words = question.toLowerCase().match(/[a-z]+/g) ?? [];
    let best = { id: "unknown", score: 0 };
    for (const { id, keywords } of faqAnswers) {
      const score = keywords.filter((keyword) => words.some((word) => word.startsWith(keyword))).length;
      if (score > best.score) best = { id, score };
    }
    return best.id;
  },
};

const askRain = { label: "Can I fly in the rain?", to: "rain" };
const askCovered = { label: "It pulls left since a wet flight. Is that covered?", to: "covered" };
const askCarpet = { label: "Do you repair flying carpets?", to: "carpet" };

const careGuide = { title: "Broom care guide, page 4", quote: "Dry the bristles within an hour of a wet flight. A damp binding works loose and pulls the broom to one side." };
const warranty = { title: "Repair warranty, section 2", quote: "We re-tie any binding we fitted in the past twelve months. Crash damage is not covered." };

const knowledge = {
  nodes: {
    start: { text: "Hello! I answer from the shop's care guide, warranty and price list. What would you like to know?", options: [askRain, askCovered, askCarpet] },
    rain: {
      steps: ["Searched 3 documents"],
      text: "Yes, but dry the bristles within an hour of landing. If the binding stays damp, it can work loose and make the broom pull to one side.",
      sources: [careGuide],
      options: [askCovered, askCarpet],
    },
    covered: {
      steps: ["Searched 3 documents"],
      text: "Yes, if we fitted the binding in the past twelve months. A wet flight often loosens it, and the warranty covers tying it again. It wouldn't cover a crash.",
      sources: [careGuide, warranty],
      options: [askRain, askCarpet],
    },
    carpet: {
      steps: ["Searched 3 documents"],
      text: "I couldn't find anything about carpets in the shop's documents, so I won't guess. Wren can tell you in the shop.",
      options: [askRain, askCovered],
    },
  },
};

const agent = {
  nodes: {
    start: {
      text: "Hello! I can look up repairs, book visits and arrange deliveries. What do you need?",
      options: [
        { label: "My broom pulls left again. Can you fit me in on Thursday?", to: "thursday" },
        { label: "Is repair 118 ready?", to: "ready" },
      ],
    },
    thursday: {
      steps: ["Found your last repair, a new binding in May", "Checked the warranty", "Checked Thursday's calendar"],
      text: "Yes, 10:30 is free. We fitted that binding less than a year ago, so fixing it costs nothing. Shall I book it?",
      options: [
        { label: "Yes, book it", to: "booked" },
        { label: "Is there anything later?", to: "later" },
      ],
    },
    later: {
      steps: ["Checked Thursday afternoon"],
      text: "3:00 is free too. Shall I book that?",
      options: [
        { label: "Yes, book 3:00", to: "bookedLater" },
        { label: "No, 10:30 is better", to: "booked" },
      ],
    },
    booked: { steps: ["Booked Thursday at 10:30", "Sent a confirmation"], text: "You're booked for Thursday at 10:30. The details are in your messages." },
    bookedLater: { steps: ["Booked Thursday at 3:00", "Sent a confirmation"], text: "You're booked for Thursday at 3:00. The details are in your messages." },
    ready: {
      steps: ["Looked up repair 118"],
      text: "Yes, it was finished this morning. I can have it delivered tomorrow for 2 silver. Shall I arrange that?",
      options: [
        { label: "Yes, deliver it", to: "delivery" },
        { label: "No, I'll collect it", to: "collect" },
      ],
    },
    delivery: { steps: ["Booked a delivery for tomorrow", "Added 2 silver to your bill"], text: "Done. Your broom arrives tomorrow before noon." },
    collect: { steps: ["Added a note to repair 118"], text: "It'll be at the front desk. We're open until 5." },
  },
};

export const demos = { guided, faq, knowledge, agent };
