/** Public GitHub Pages deployment of the ROMnomicon web demo (no trailing slash). */
const ROMNOMICON_DEMO = 'https://alecbytes.github.io/romnomicon-demo';

// The chatbot is deployed separately and proxied at /chatbot/chat. /chatbot is a local page. The chatbot's own code expects the api and static paths below. Without
// NEXT_CHATBOT_DOMAIN (origin, no trailing slash) these are skipped.
// Offline since December 2026: its Next.js version has a critical vulnerability. Set this to
// false only after the chatbot is upgraded, and restore the link in the /chatbot page.
const CHATBOT_OFFLINE = true;
const CHATBOT = CHATBOT_OFFLINE ? undefined : process.env.NEXT_CHATBOT_DOMAIN;
const chatbotRewrites = CHATBOT
  ? [
      { source: '/chatbot/chat', destination: `${CHATBOT}/` },
      { source: '/chatbot/api/:path*', destination: `${CHATBOT}/api/:path*` },
      {
        source: '/chatbot-static/_next/:path*',
        destination: `${CHATBOT}/chatbot-static/_next/:path*`,
      },
    ]
  : [];

/** @type {import('next').NextConfig} */
const nextConfig = {
    // Any other config here (e.g. reactStrictMode)
    reactStrictMode: true,
  
    // Send old chatbot links to the local page while there is no chatbot to proxy.
    async redirects() {
      return CHATBOT
        ? []
        : [{ source: '/chatbot/chat', destination: '/chatbot', permanent: false }];
    },

    async rewrites() {
      return [
        ...chatbotRewrites,

        // ROMnomicon web demo, deployed separately to GitHub Pages by the ROMnomicon
        // repository. The demo is built with <base href="/romnomicon-demo/">, so the same
        // build works here and at the Pages URL. Point the bare path at the Pages URL
        // with its trailing slash: Pages would otherwise redirect visitors to github.io.
        {
          source: '/romnomicon-demo',
          destination: `${ROMNOMICON_DEMO}/`,
        },
        {
          source: '/romnomicon-demo/:path*',
          destination: `${ROMNOMICON_DEMO}/:path*`,
        },

      ];
    },
  };
  
  export default nextConfig;
  