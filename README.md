# Rajesh Anuragi — Developer Portfolio

An interactive, OS-inspired personal portfolio showcasing my projects, career journey, technology stack, and engineering experiments.

Built with React and Vite, the experience combines a focused developer aesthetic with responsive layouts, motion, keyboard navigation, and playful terminal-style interactions.

## Highlights

- Immersive portfolio workspace with a custom visual identity
- Detailed project case studies and engineering decisions
- Career timeline with roles and contributions
- Technology arsenal organized by area
- Interactive demos and playground experiments
- Contact form with email-draft fallback
- Command palette, mobile navigation, and keyboard shortcuts
- Recruiter-friendly and reduced-motion experiences
- Responsive layout across desktop and mobile

## Tech Stack

- React 19
- TypeScript
- Vite
- React Router
- Tailwind CSS
- Motion
- Three.js / React Three Fiber
- Lucide React

## Getting Started

### Requirements

- Node.js 20 or newer
- npm

### Installation

```bash
git clone https://github.com/AnuragiRajesh/portfolio.git
cd portfolio
npm install
```

### Development

```bash
npm run dev
```

The development server is available at `http://127.0.0.1:5173`.

### Production Build

```bash
npm run build
npm run preview
```

### Type Check

```bash
npm run typecheck
```

## Environment Variables

The portfolio supports optional environment variables for availability and contact configuration.

Create a `.env.local` file in the project root:

```env
VITE_DEFAULT_AVAILABILITY=Open to opportunities
VITE_WEB3FORMS_ACCESS_KEY=your_web3forms_access_key
```

- `VITE_DEFAULT_AVAILABILITY` sets the displayed availability status.
- `VITE_WEB3FORMS_ACCESS_KEY` enables direct contact-form submissions through Web3Forms.

If no Web3Forms key is configured, the contact form safely falls back to creating an email draft.

## Project Structure

```text
src/
├── components/       Reusable UI and application shell components
├── context/          Shared state providers
├── data/             Portfolio, project, experience, and technology data
├── features/         Interactive demos and visual experiments
├── hooks/            Custom React hooks
├── lib/              Routing, SEO, utilities, and shared helpers
└── pages/            Main portfolio sections
public/
├── projects/         Project screenshots
└── resume/           Downloadable resume
```

## Navigation

The main sections are available through the application shell:

- **Workspace** — introduction and selected work
- **Project Lab** — project case studies
- **Career Path** — professional experience
- **Tech Arsenal** — tools and technologies
- **Experiments** — interactive demonstrations
- **Connect** — contact information

Keyboard shortcuts include:

- `Ctrl/Cmd + K` — open the command palette
- `/` — open the command palette
- `Esc` — close open overlays

## Deployment

The project can be deployed to Vercel, Netlify, GitHub Pages, or any static host that supports Vite applications.

Because the portfolio uses hash-based routing, refreshing individual section URLs does not require server-side rewrite rules.

## Customization

Primary content is stored in the `src/data` directory:

- `portfolio.ts` — profile, navigation, links, and availability
- `projects.ts` — project details and screenshots
- `experience.ts` — career timeline
- `tech.ts` — tools and technology skills

Update these files to change portfolio content without editing the page components directly.

## Author

**Rajesh Anuragi**  
Full-Stack Software Developer

- GitHub: [AnuragiRajesh](https://github.com/AnuragiRajesh)
- LinkedIn: [Rajesh Anuragi](https://www.linkedin.com/in/rajesh-anuragi-976256223/)
- Email: [rajeshanuragi2003@gmail.com](mailto:rajeshanuragi2003@gmail.com)

## License

This project is shared for portfolio and educational purposes. Reuse of personal content, project assets, or identity elements should include appropriate attribution.
