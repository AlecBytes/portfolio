# **Portfolio Website – Built with Next.js, Tailwind CSS & Three.js**  

🚀 **Live Demo:** [AlecBytes.com](https://alecbytes.com)  

---

## ⭐ **Please Star This Project**  ⭐

If you find this project useful, consider **starring** ⭐ the repo! Your support helps others discover it and motivates further development. Thank you! 🙏  

---

## 📌 **Portfolio Website Features**  

### **🌍 Pages & Sections**  

- **Home** → Introduction, animated 3D home office, and featured project
- **Home Office** → Explore the office full screen, with project links and personal stories
- **Resume** → Experience, skills, projects, and education
- **About** → Professional summary, skill icons, and education with a 3D graduation wizard
- **Projects** → Project cards with tech stacks, demos, and source links
- **ROMnomicon** → Project details for my retro game library and SD card manager
- **Aligner Tracker** → Project details for my local-first orthodontic aligner tracking app
- **MinPoke** → Project details for my offline Pokémon companion for retro handhelds
- **Contact** → Send me an email
- **Chatbot** → Ask questions about me ([GPT-4o RAG](https://github.com/AlecBytes/rag-chatbot-alec)). Temporarily offline

Background music is off by default and can be turned on with the sound button.

### **🔗 External Links**  

- 📄 **Resume PDF**  
- 🔗 **GitHub Profile**  
- 🔗 **LinkedIn Profile**  

---

## 🎨 **Resources Used in This Project**

### **🤖 AI-Generated Images**  

- Created with the help of [Playground AI](https://playgroundai.com/)  

---

### **🤖 AI-Generated 3D Model**  

Used [meshy.ai](https://www.meshy.ai) to generate a **3D model and texture** based on a picture from my graduation ceremony.  

🎓 **["UF Grad Wizard"](https://www.meshy.ai/3d-models/Graduate-in-Blue-Stole-v2-01953f03-77dc-77eb-9eba-8d092d50f1e6)**  

![3D model generation](./public/readme/3D-model-gen.png)  
![3D texture generation](./public/readme/3D-texture-gen.png)  

### **📦 3D Models Used**  

- **["Magic Book"](https://sketchfab.com/3d-models/magic-book-560340d959d142959fea81b8f262b476)**  
- **["Wizard Hat"](https://skfb.ly/ozxOQ)**  
- **["Wizard Staff"](https://skfb.ly/6QYZw)**  

The home office is drawn in code with Three.js ([license](public/office/three-LICENSE.txt)).  

## 🏗 **Development Resources**  

### **🛠 Tech Stack**  

- **Frontend:** [Next.js](https://nextjs.org/), [Tailwind CSS](https://tailwindcss.com/), [Three.js](https://threejs.org/)  
- **3D Rendering:** [Three.js](https://threejs.org/), [Gltf JSX](https://github.com/pmndrs/gltfjsx)  
- **Animations:** [Framer Motion](https://www.framer.com/motion/)  
- **Forms & Emails:** [React Hook Form](https://react-hook-form.com/), [Email.js](https://www.emailjs.com/)  
- **Notifications:** [Sonner](https://sonner.emilkowal.ski/)  
- **Icons & Fonts:** [Lucide Icons](https://lucide.dev/), [Google Fonts](https://fonts.google.com/)  

### **📊 GitHub Stats & Details**  

- 📈 [GitHub ReadMe Stats](https://github.com/anuraghazra/github-readme-stats)  
- 🎯 [GitHub ReadMe Streak Stats](https://github.com/denvercoder1/github-readme-streak-stats)  
- 🛠 [Skill Icons](https://github.com/tandpfun/skill-icons), with extra logos from [Devicon](https://github.com/devicons/devicon), [Lobe Icons](https://github.com/lobehub/lobe-icons), Microsoft Azure, [ImageMagick](https://github.com/ImageMagick/ImageMagick/blob/main/logo/wand.svg), and Progress Telerik  

### **🎵 Audio**  

- **Music by** [Shiden Beats Music](https://pixabay.com/users/shidenbeatsmusic-25676252/?utm_source=link-attribution&utm_medium=referral&utm_campaign=music&utm_content=20772) from [Pixabay](https://pixabay.com/music//?utm_source=link-attribution&utm_medium=referral&utm_campaign=music&utm_content=20772)  
- **Violin recording** in the home office: [Bach, Violin Sonata No. 1, Adagio](https://commons.wikimedia.org/wiki/File:J._S._Bach_%E2%80%93_Violin_Sonata_No.1_in_G_minor,_BWV_1001,_I._Adagio.ogg) from Wikimedia Commons, [CC0](public/office/bach-violin-license.txt)  

---

## 📷 **Images of the Portfolio Website**

### Home

![Home page](public/readme/home.webp)

### Home Office

![Home Office page](public/readme/office.webp)

### Projects

![Projects page](public/readme/projects.webp)

### ROMnomicon Case Study

![ROMnomicon Case Study page](public/readme/romnomicon.webp)

### About

![About page](public/readme/about.webp)

### Resume

![Resume page](public/readme/resume.webp)

### Contact

![Contact page](public/readme/contact.webp)

### Chatbot Notice

![Chatbot Notice page](public/readme/chatbot.webp)

---

## 🚀 **Project Setup**

Requires Node.js 20.9 or later. See the [project guides](docs/README.md) for architecture, content updates, integrations and testing.

```sh
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build && npm start
```

The site builds without any environment variables. To send email from the contact form, add your [Email.js](https://www.emailjs.com/) values to `.env.local`:

```sh
NEXT_PUBLIC_SERVICE_ID=
NEXT_PUBLIC_TEMPLATE_ID=
NEXT_PUBLIC_PUBLIC_KEY=
```

### Integration routes

| Route | Status |
| --- | --- |
| `/romnomicon-demo` | The interactive ROMnomicon demo. Proxied to a separate GitHub Pages deployment in `next.config.mjs`. |
| `/Aligner-Tray-Tracker/demo` | Interactive Aligner Tray Tracker demo, proxied to its GitHub Pages deployment in `next.config.mjs`. |
| `/chatbot` | Local notice page. The chatbot is temporarily offline, so `/chatbot/chat` redirects here. |

The legacy chatbot remains offline pending an upgrade. See the [integration guide](docs/integrations.md) for the current routing and proposed browser-only replacement.

## 🙌 Credits

Inspired by a [freeCodeCamp.org](https://www.youtube.com/watch?v=aZZrEE_UsIk&t=2236s) tutorial.
