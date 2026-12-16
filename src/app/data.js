/*
Websites:

- https://github.com/pmndrs/gltfjsx (GLTF JSX for 3D Models)
- https://lucide.dev/icons/ (Lucide Icons)
- https://github.com/anuraghazra/github-readme-stats (Github Readme Stats)
- https://skillicons.dev (Skill Icons to show skills)
- https://github-readme-streak-stats.herokuapp.com (Github Readme Streak Stats)

:root {
  --background: 27 27 27;
  --foreground: 225 225 225;
  --muted: 115 115 115;
  --accent: 254 254 91; #FEFE5B
}

*/

/*
Shared by the Projects page (cards) and the Resume page (highlights).
- id: unique, stable slug; also used as the React key
- featured: true for current work, false for "Earlier & Academic Projects"
- links: only verified, public URLs. Use `note` to explain a missing one.
- image or images: optional, and only for real screenshots
*/
export const projectsData = [
  {
    id: "romnomicon",
    name: "ROMnomicon",
    tagline: "Retro Game Library & SD Card Manager",
    description:
      "A Windows desktop app for managing retro game libraries and the SD cards that go into handheld consoles. It grew out of setting up several Miyoo Mini Plus and Mini Flip handhelds as gifts, and now covers curated game lists, verified transfers, firmware installation, and save backups.",
    stack: ["Angular", "TypeScript", "Rust", "Tauri", "SQLite", "GitHub Actions"],
    status: "Public Beta",
    date: "2026 - Present",
    featured: true,
    image: {
      src: "/projects/romnomicon-sd-cards.webp",
      width: 1440,
      height: 900,
      alt: "ROMnomicon web demo showing registered SD cards, storage, and the default ROM list for a handheld",
    },
    links: [
      { label: "Details", href: "/projects/romnomicon" },
      { label: "Download Beta", href: "https://github.com/AlecBytes/romnomicon/releases/download/v1.3.0/ROMnomicon-v1.3.0-Windows-x64.zip" },
      // Absolute because the demo is a separate app, so it needs a full page load.
      { label: "Live demo", href: "https://www.alecbytes.com/romnomicon-demo" },
      { label: "Source", href: "https://github.com/AlecBytes/romnomicon" },
    ],
    highlights: [
      "Building a desktop app that organizes ROM libraries, curated game lists, handheld SD cards, firmware installation, and versioned save backups.",
      "Pairs an Angular and TypeScript interface with a Rust backend in Tauri, using SQLite for the local library index.",
      "Built an interactive web demo that runs the same interface against a simulated library.",
    ],
  },
  {
    id: "aligner-tracker",
    name: "Aligner Tracker",
    tagline: "Local-First Orthodontic Aligner Tracking",
    description:
      "An offline-first iPhone app for tracking aligner wear time, tray changes, and treatment progress. It records timestamped in/out events, provides wear statistics and local reminders, and works without an account or internet connection. Coming soon to the Apple App Store, with an Android release planned to follow.",
    stack: ["React Native", "TypeScript", "Expo", "SwiftUI", "SQLite"],
    status: "In development",
    date: "2026 - Present",
    featured: true,
    images: [
      { src: "/projects/aligner-tracker/tray-in.png", width: 750, height: 1631, alt: "Aligner Tracker — trays in" },
      { src: "/projects/aligner-tracker/tray-out.png", width: 750, height: 1631, alt: "Aligner Tracker — trays out" },
    ],
    links: [
      { label: "Details", href: "/projects/aligner-tracker" },
      { label: "Live demo", href: "https://www.alecbytes.com/Aligner-Tray-Tracker/demo" },
      { label: "Source", href: "https://github.com/AlecBytes/Aligner-Tray-Tracker" },
    ],
    highlights: [
      "Developing a local-first mobile app for recording aligner wear, tray changes, and treatment history.",
      "Uses SQLite and persisted timestamps to calculate wear time without a continuously running timer or network connection.",
      "Built with React Native, TypeScript, Expo, and native SwiftUI interfaces, with on-device reminders.",
    ],
  },
  {
    id: "minpoke",
    name: "MinPoke",
    tagline: "Offline Pokémon Companion for Retro Handhelds",
    description:
      "An unofficial, offline reference for the first three generations of Pokémon games. It runs as a Game Boy Advance homebrew ROM with Pokédexes, type matchups, moves, and locations, and is designed for handhelds like the Miyoo Mini Plus and Flip.",
    stack: ["C++", "Butano", "Python", "GitHub Actions"],
    status: "In development",
    date: "2026 - Present",
    featured: true,
    images: [
      { src: "/projects/minpoke/home.png", width: 240, height: 160, alt: "MinPoke home menu" },
      { src: "/projects/minpoke/game-selection.png", width: 240, height: 160, alt: "MinPoke game selection" },
      { src: "/projects/minpoke/controller-search.png", width: 240, height: 160, alt: "MinPoke controller search for Deoxys" },
      { src: "/projects/minpoke/charizard-defense.png", width: 240, height: 160, alt: "MinPoke Charizard defensive type matchups" },
    ],
    links: [
      { label: "Details", href: "/projects/minpoke" },
      { label: "Source", href: "https://github.com/AlecBytes/MinPoke" },
    ],
    highlights: [
      "Developing a Game Boy Advance homebrew app that puts an offline game reference on retro handhelds.",
      "Compiles reference data for eleven game editions, covering generations 1 to 3, into a single ROM with a Python build pipeline.",
    ],
  },
  {
    id: "rag-chatbot",
    name: "RAG Chatbot",
    tagline: "Retrieval Augmented Generation",
    description:
      "A chatbot that answers questions about my background by retrieving relevant resume data from a vector database. It's undergoing a magical metamorphosis and will return soon.",
    stack: ["Next.js", "Tailwind CSS", "Vercel AI SDK", "OpenAI API", "PostgreSQL"],
    status: "Temporarily offline",
    date: "Mar 2025",
    featured: true,
    links: [
      { label: "Chatbot", href: "/chatbot" },
      { label: "Source", href: "https://github.com/AlecBytes/rag-chatbot-alec" },
    ],
    highlights: [
      "Built a chatbot using retrieval-augmented generation (RAG) to answer questions based on external data.",
      "Started with a Vercel AI SDK template, refining the prompt and embedding structured resume data into a vector database.",
      "Tested and iterated on a working prototype, improving response accuracy by fine-tuning embeddings.",
    ],
  },
  {
    id: "advent-of-code-2026",
    name: "Advent of Code 2026",
    tagline: "Python Coding Challenges",
    description:
      "My Python solutions to this year's Advent of Code puzzles, as ongoing practice with algorithms, data structures, and problem solving.",
    stack: ["Python"],
    status: "In progress",
    date: "Dec 2026",
    featured: true,
    links: [{ label: "Source", href: "https://github.com/AlecBytes/AdventOfCode-2026" }],
    highlights: [
      "Solving daily programming puzzles in Python to practice algorithms and data structures.",
    ],
  },
  {
    id: "portfolio",
    name: "AlecBytes Portfolio",
    tagline: "This Website",
    description:
      "An interactive, wizard-themed portfolio with animated 3D models, including one generated from my graduation photo.",
    stack: ["Next.js", "React", "Three.js", "Tailwind CSS", "Framer Motion", "Vercel"],
    status: "Live",
    date: "Feb 2025 - Present",
    featured: true,
    links: [
      { label: "Live site", href: "https://www.alecbytes.com/" },
      { label: "Source", href: "https://github.com/AlecBytes/portfolio" },
    ],
    highlights: [
      "Skill Icons: Displayed the programming languages and developer tools I've used as visual icons.",
      "Gen AI 3D Model: Used meshy.ai to generate a 3D model from my graduation photo, alongside 3D assets from Sketchfab.",
      "Engaging Animations & Effects: Combined Framer Motion and Three.js for smooth transitions and interactive elements.",
      "Email Contact Form: Implemented react-hook-form so anyone can send me an email.",
    ],
  },
  {
    id: "chainlink",
    name: "ChainLink",
    tagline: "Social App for Cyclists",
    description:
      "A social app where cyclists find and share group rides. I worked on security enhancements and features such as the friend system, ride sharing, and password reset.",
    stack: ["React", "JavaScript", "Node.js", "MongoDB", "AWS"],
    date: "Sept 2024 - Dec 2024",
    featured: false,
    links: [
      { label: "Live demo", href: "https://chainlink.connexx-ai.com/" },
      { label: "Source", href: "https://github.com/AlecBytes/connexx-chainlink" },
    ],
    highlights: [
      "Led security enhancements and new features (friend system, ride sharing, password reset flow).",
      "Collaborated with a 3-person dev team for production readiness using AWS.",
    ],
  },
  {
    id: "pantrypal",
    name: "PantryPal",
    tagline: "Food Donation Platform",
    description:
      "A platform connecting restaurants' surplus food with local charities through a dynamic feed and notifications.",
    stack: ["Vue.js", "Node.js", "PostgreSQL", "Supabase Auth", "Vercel"],
    date: "Aug 2023 - Dec 2023",
    featured: false,
    links: [{ label: "Source", href: "https://github.com/AlecBytes/PantryPal" }],
    note: "Live app no longer available",
    highlights: [
      "Engineered a dynamic feed & notification system connecting restaurants' surplus food with local charities.",
      "Led a 3-person team, focusing on secure architecture, efficient data flow, and real-time concurrency.",
    ],
  },
  {
    id: "baseball-data-trends",
    name: "Baseball Data Trends",
    tagline: "Interactive Visualizations",
    description:
      "Five interactive visualizations of trends in baseball statistics, backed by a REST API and an Oracle Cloud database.",
    stack: ["SQL", "Vue.js", "Node.js", "Oracle Cloud"],
    date: "Aug 2023 - Dec 2023",
    featured: false,
    links: [{ label: "Source", href: "https://github.com/AlecBytes/dbProject" }],
    note: "Live site no longer available",
    highlights: [
      "Five interactive visualizations of baseball statistical data, hosted on Oracle Cloud with an Autonomous SQL Database.",
      "Frontend built with Vue.js & Quasar, backend powered by Node.js & Express.",
      "REST API for querying and fetching data with SQL.",
      "Authored optimized SQL queries to uncover key data trends in baseball statistics.",
    ],
  },
  {
    id: "song-prediction",
    name: "AI Song Prediction",
    tagline: "Predicting Song Genre and Popularity",
    description:
      "Random Forest and Neural Network models that predict a song's genre and popularity from Spotify audio features.",
    stack: ["Python", "Jupyter", "PyTorch", "scikit-learn"],
    date: "May 2023 - Jul 2023",
    featured: false,
    links: [
      { label: "Source", href: "https://github.com/AlecBytes/DataScienceFinalProject" },
    ],
    highlights: [
      "Analyzed a Spotify dataset, exploring and visualizing correlations between audio features and song popularity.",
      "Preprocessed data using Python and pandas with dimensionality reduction techniques for optimized model inputs.",
      "Developed and evaluated Random Forest and Neural Network models for genre and popularity prediction.",
    ],
  },
];

// [file name in public/skills, accessible name]. Additive only: never remove an entry.
const professionalSkills = [
  // Entries display in array order. Move a row to change its position.
  // Priority developer tools
  ["claudecode", "Claude Code"],
  ["git", "Git"],
  ["vscode", "VS Code"],
  ["visualstudio", "Visual Studio"],
  // Priority Azure services
  ["azuresql", "Azure SQL Database"],
  ["azurerepos", "Azure Repos"],
  ["azurepipelines", "Azure Pipelines"],
  ["azureblob", "Azure Blob Storage"],
  // Remaining professional skills
  ["cs", "C#"],
  ["dotnet", ".NET"],
  ["angular", "Angular"],
  ["ts", "TypeScript"],
  ["js", "JavaScript"],
  ["sqlserver", "SQL Server / T-SQL"],
  ["ssms", "SQL Server Management Studio (SSMS)"],
  ["telerik", "Telerik"],
  ["azuredevops", "Azure DevOps"],
  ["mongodb", "MongoDB"],
  ["jira", "Jira"],
  ["html", "HTML"],
  ["css", "CSS"],
  ["sass", "Sass"],
  ["regex", "Regex"],
  ["md", "Markdown"],
  ["npm", "npm"],
  ["postman", "Postman"],
  ["powershell", "PowerShell"],
  ["windows", "Windows"],
];

const personalSkills = [
  // Priority personal tools and technologies
  ["py", "Python"],
  ["codex", "OpenAI Codex"],
  ["chatgpt", "ChatGPT"],
  ["github", "GitHub"],
  ["githubcopilot", "GitHub Copilot"],
  ["supabase", "Supabase"],
  ["expo", "Expo"],
  ["nodejs", "Node.js"],
  // Remaining personal skills
  ["githubactions", "GitHub Actions"],
  ["react", "React"],
  ["reactnative", "React Native"],
  ["swiftui", "SwiftUI"],
  ["nextjs", "Next.js"],
  ["tailwind", "Tailwind CSS"],
  ["rust", "Rust"],
  ["tauri", "Tauri"],
  ["sqlite", "SQLite"],
  ["cpp", "C++"],
  ["butano", "Butano"],
  ["postgres", "PostgreSQL"],
  ["vite", "Vite"],
  ["vercel", "Vercel"],
  ["pytest", "pytest"],
  ["imagemagick", "ImageMagick"],
  ["docker", "Docker"],
  ["linux", "Linux"],
  ["ubuntu", "Ubuntu"],
  ["bash", "Bash"],
  ["raspberrypi", "Raspberry Pi"],
  ["discord", "Discord"],
  ["gmail", "Gmail"],
];

const academicSkills = [
  ["java", "Java"],
  ["vue", "Vue.js"],
  ["aws", "AWS"],
  ["graphql", "GraphQL"],
  ["apollo", "Apollo"],
  ["fastapi", "FastAPI"],
  ["cypress", "Cypress"],
  ["r", "R"],
  ["pytorch", "PyTorch"],
  ["tensorflow", "TensorFlow"],
  ["sklearn", "scikit-learn"],
  ["anaconda", "Anaconda"],
  ["processing", "Processing"],
  ["idea", "IntelliJ IDEA"],
  ["cmake", "CMake"],
  ["qt", "Qt"],
  ["vim", "Vim"],
  ["latex", "LaTeX"],
];

// Display one continuous grid, ordered by experience. Move or add entries above.
export const skillIcons = [
  ...professionalSkills,
  ...personalSkills,
  ...academicSkills,
];

// Curated résumé text; independent of the full skill icon collection.
export const resumeSkillCategories = [
  {
    title: "Languages",
    skills: ["C#", "TypeScript", "SQL", "JavaScript", "Python", "Java", "C++", "HTML/CSS"],
  },
  {
    title: "Frameworks & Libraries",
    skills: [".NET", "Angular", "React", "React Native (Expo, Expo UI/SwiftUI)", "Next.js", "Node.js", "Vue.js", "Tauri", "Tailwind CSS"],
  },
  {
    title: "Databases",
    skills: ["SQL Server", "Azure SQL Database", "SQLite", "PostgreSQL", "MongoDB", "Oracle Database"],
  },
  {
    title: "Cloud & DevOps",
    skills: ["Azure DevOps", "Azure Repos", "Azure Pipelines", "Azure Blob Storage", "GitHub Actions", "AWS", "Supabase", "Vercel", "Docker", "Linux", "Oracle Cloud"],
  },
  {
    title: "AI-Assisted Development",
    skills: ["Claude Code", "OpenAI Codex", "ChatGPT", "GitHub Copilot", "Agentic Development Workflows", "Context Management", "MCP", "Prompt Engineering"],
  },
  {
    title: "Developer Tools & Testing",
    skills: ["Git (CLI)", "PowerShell", "Bash", "Visual Studio", "VS Code", "SSMS", "Telerik", "Jira", "Postman", "pytest", "Cypress", "IntelliJ", "Jupyter Notebook", "ImageMagick", "Vite"],
  },
];

// Homepage header. The chatbot is linked from its Projects entry instead.
export const navLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Projects", href: "/projects" },
  { label: "Resume", href: "/resume" },
  { label: "Contact", href: "/contact" },
];

// Homepage header and footer. The header picks each icon by label.
export const socialLinks = [
  { label: "GitHub", href: "https://www.github.com/alecbytes" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/alexanderjackpatterson" },
];
