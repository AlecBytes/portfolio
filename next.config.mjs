/** Public GitHub Pages deployment of the ROMnomicon web demo (no trailing slash). */
const ROMNOMICON_DEMO = 'https://alecbytes.github.io/romnomicon-demo';

/** Public GitHub Pages deployment of the Aligner Tray Tracker demo. */
const ALIGNER_DEMO = 'https://alecbytes.github.io/Aligner-Tray-Tracker';

// The chatbot is deployed separately and proxied at /chatbot/chat. /chatbot is a local page.
// The chatbot's own code expects the api and static paths below. Without NEXT_CHATBOT_DOMAIN
// (origin, no trailing slash) these are skipped.
// Offline since December 2026 for an upgrade. Set this to false once the upgraded chatbot is
// deployed, and restore the link in the /chatbot page.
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
  
    async redirects() {
      return CHATBOT
        ? []
        : [{ source: '/chatbot/chat', destination: '/chatbot', permanent: false }];
    },

    // These files keep their names when they change, so a browser may show an old one for this long.
    // Skipped in development, where a new version should show at once.
    async headers() {
      if (process.env.NODE_ENV !== 'production') return [];

      const cacheFor = (source, seconds) => ({
        source,
        headers: [{ key: 'Cache-Control', value: `public, max-age=${seconds}` }],
      });
      return [
        cacheFor('/:folder(audio|models|skills)/:file', 24 * 60 * 60),
        // Shorter, because an old still would not match the live room.
        cacheFor('/office/previews/:file', 60 * 60),
      ];
    },

    async rewrites() {
      return [
        ...chatbotRewrites,

        // The room sets its document base to /homeoffice/ on the portfolio.
        { source: '/homeoffice', destination: 'https://homeoffice.alecbytes.com/' },
        { source: '/homeoffice/:path+', destination: 'https://homeoffice.alecbytes.com/:path+' },

        // Expo exports assets and its isolation worker at the project base path.
        // The demo entry is a file, not a directory; avoid a trailing slash.
        {
          source: '/Aligner-Tray-Tracker/demo',
          destination: `${ALIGNER_DEMO}/demo.html`,
        },
        {
          source: '/Aligner-Tray-Tracker/:path*',
          destination: `${ALIGNER_DEMO}/:path*`,
        },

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
  