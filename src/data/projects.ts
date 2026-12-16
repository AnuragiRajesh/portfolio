export interface ProjectScreenshot {
  id: string;
  label: string;
  caption: string;
  src: string | null;
  alt: string;
  /** Used when no real screenshot exists yet. */
  placeholder?: 'weather-terminal';
}

export interface ProjectLink {
  label: string;
  href: string;
}

export interface TechnicalDecision {
  title: string;
  detail: string;
}

export interface Project {
  slug: string;
  index: string;
  name: string;
  shortName: string;
  category: string;
  year: string;
  tagline: string;
  description: string;
  problem: string;
  role: string;
  /** Set to null when a link is not available. The UI then shows a non-clickable state. */
  liveUrl: string | null;
  liveLabel: string;
  demoNote?: string;
  repos: ProjectLink[];
  repoNote?: string;
  tech: string[];
  decisions: TechnicalDecision[];
  features: string[];
  architecture: {
    summary: string;
    nodes: { label: string; detail: string }[];
  };
  screenshots: ProjectScreenshot[];
  accent: string;
}

export const projects: Project[] = [

  {
    slug: 'jobflow-printflow',
    index: '02',
    name: 'JobFlow / PrintFlow CRM',
    shortName: 'JobFlow',
    category: 'Full-stack · Operations CRM',
    year: '2026',
    tagline: 'One shared workflow from enquiry to delivery.',
    description:
      'A role-based CRM for a printing business. Sales captures enquiries, production moves jobs through the shop, and the owner keeps the full picture.',
    problem:
      'Print shops often coordinate sales, quotes, and production across disconnected messages and sheets. Handoffs get lost, deadlines slip, and nobody can say who owns the next step.',
    role:
      'Full-stack developer. I built the React and TypeScript interface, the Express API, role permissions, and the MongoDB data models.',
    liveUrl: null,
    liveLabel: 'Live demo offline',
    demoNote: 'The public deployment is currently offline. The complete source is available on GitHub.',
    repos: [
      { label: 'Frontend repo', href: 'https://github.com/AnuragiRajesh/JobFlow-Frontend' },
      { label: 'Backend repo', href: 'https://github.com/AnuragiRajesh/JobFlow-Backend' },
    ],
    tech: [
      'React',
      'TypeScript',
      'Material UI',
      'Vite',
      'Node.js',
      'Express.js',
      'MongoDB Atlas',
      'Mongoose',
      'JWT',
    ],
    decisions: [
      {
        title: 'A role hierarchy, not scattered checks',
        detail:
          'Owner, Sales, and Production capabilities are defined once in a permissions layer and enforced again on the API.',
      },
      {
        title: 'Typed end to end',
        detail:
          'Shared TypeScript domain types, Zod schemas, and React Hook Form connect validation in the browser with the API contract.',
      },
      {
        title: 'Workflow as the data model',
        detail:
          'Customers, leads, follow-ups, jobs, and payments link together, so a converted enquiry becomes a production job without re-entry.',
      },
      {
        title: 'Server state handled by TanStack Query',
        detail:
          'Caching, refetching, and mutations are managed per resource instead of hand-written loading state in every screen.',
      },
    ],
    features: [
      'Role-based login for Owner, Sales, and Production',
      'Customer records with repeat-order context',
      'Lead capture, follow-ups, and quote conversion',
      'Job management with line items, pricing, and due dates',
      'Production status tracking with clear job ownership',
      'Overdue detection, payments, and paginated data tables',
    ],
    architecture: {
      summary:
        'The MUI front end uses typed API modules and TanStack Query. Every request passes JWT authentication and role authorization before an Express controller touches MongoDB Atlas.',
      nodes: [
        { label: 'React + MUI', detail: 'TypeScript SPA' },
        { label: 'TanStack Query', detail: 'Server-state cache' },
        { label: 'Express API', detail: 'Typed REST controllers' },
        { label: 'Role guard', detail: 'JWT + permissions' },
        { label: 'MongoDB Atlas', detail: 'Mongoose models' },
      ],
    },
    screenshots: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        caption: 'Shared view of recent jobs and fresh enquiries.',
        src: '/projects/jobflow/dashboard.png',
        alt: 'JobFlow dashboard with job and lead totals, recent jobs, and recent leads',
      },
      {
        id: 'jobs',
        label: 'Jobs',
        caption: 'Confirmed print work, ownership, and production status.',
        src: '/projects/jobflow/jobs.png',
        alt: 'JobFlow jobs table with due dates and status labels',
      },
      {
        id: 'customers',
        label: 'Customers',
        caption: 'Customer history that makes repeat orders faster to handle.',
        src: '/projects/jobflow/customers.png',
        alt: 'JobFlow customers table',
      },
      {
        id: 'leads',
        label: 'Leads',
        caption: 'Enquiries moving from first contact to won or lost.',
        src: '/projects/jobflow/leads.png',
        alt: 'JobFlow leads table with enquiry statuses and follow-ups',
      },
    ],
    accent: '#78b7ff',
  },
  {
    slug: 'lead-management',
    index: '01',
    name: 'Lead Management System',
    shortName: 'LeadManager',
    category: 'Full-stack · Sales tooling',
    year: '2026',
    tagline: 'A clear pipeline from first contact to closed deal.',
    description:
      'A full-stack lead pipeline for sales teams, with role-based access, notes, activity history, and real-time status tracking.',
    problem:
      'Sales teams need one clear place to assign leads, track follow-ups, and see who owns each opportunity. Spreadsheets and shared inboxes make ownership and progress hard to read.',
    role:
      'Full-stack developer. I built the data models, REST API, authentication, and the responsive React interface.',
    liveUrl: 'https://lead-management-omega-cyan.vercel.app/',
    liveLabel: 'Live demo',
    repos: [
      { label: 'GitHub repo', href: 'https://github.com/AnuragiRajesh/Lead-Management' },
    ],
    tech: [
      'React 19',
      'Vite',
      'Tailwind CSS',
      'Axios',
      'React Router',
      'Node.js',
      'Express.js',
      'MongoDB',
      'Mongoose',
      'JWT',
    ],
    decisions: [
      {
        title: 'httpOnly cookie sessions',
        detail:
          'JWTs are stored in httpOnly cookies instead of localStorage. Client-side scripts cannot read the session token.',
      },
      {
        title: 'Permissions in the API',
        detail:
          'Admin and member rules live in backend middleware. Admins assign and edit leads; members update the status of their assigned leads and add notes.',
      },
      {
        title: 'Activity kept separate',
        detail:
          'Notes and activity logs are stored apart from the lead record, so follow-ups and status changes stay traceable.',
      },
      {
        title: 'Querying on the server',
        detail:
          'Search, status filters, assignment filters, and pagination run in the API instead of filtering a full dataset in the browser.',
      },
    ],
    features: [
      'JWT authentication with secure cookie-based sessions',
      'Role-based access for admins and members',
      'Lead creation, assignment, editing, and deletion',
      'Notes and an activity timeline on every lead',
      'Search, status filters, and paginated results',
      'Protected routes and a responsive dashboard',
    ],
    architecture: {
      summary:
        'A separate React SPA talks to an Express REST API. Auth middleware guards each route before controllers read or write MongoDB through Mongoose.',
      nodes: [
        { label: 'React 19', detail: 'Vite SPA + React Router' },
        { label: 'Axios', detail: 'Cookie-aware HTTP client' },
        { label: 'Express API', detail: 'Auth + REST controllers' },
        { label: 'Mongoose', detail: 'Schemas + validation' },
        { label: 'MongoDB', detail: 'Users, leads, notes, activity' },
      ],
    },
    screenshots: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        caption: 'Pipeline overview with status counts and recent leads.',
        src: '/projects/lead/dashboard.png',
        alt: 'LeadManager dashboard showing lead status totals and a recent leads table',
      },
      {
        id: 'lead-detail',
        label: 'Lead detail',
        caption: 'A single lead view with status, ownership, and history.',
        src: '/projects/lead/lead-detail.png',
        alt: 'LeadManager lead detail screen with lead information and activity',
      },
      {
        id: 'create-lead',
        label: 'Create lead',
        caption: 'A focused form for adding and assigning a new lead.',
        src: '/projects/lead/create-lead.png',
        alt: 'LeadManager form for creating a new lead',
      },
      {
        id: 'users',
        label: 'Team',
        caption: 'User list for admin-side team and assignment management.',
        src: '/projects/lead/users.png',
        alt: 'LeadManager users table',
      },
    ],
    accent: '#8f8cff',
  },
  {
    slug: 'terminal-weather',
    index: '03',
    name: 'Terminal Weather Application',
    shortName: 'Terminal Weather',
    category: 'Systems · Linux / C',
    year: '2025',
    tagline: 'Weather, without leaving the shell.',
    description:
      'A Linux terminal client that fetches weather data with curl and renders it with ncursesw. Built around processes, pipes, and a keyboard-first interface.',
    problem:
      'A quick weather check should not need a browser. The terminal version keeps that flow inside the shell and explores how a parent process, a child process, and a pipe can work together.',
    role:
      'Developer. I designed the terminal interface, the process orchestration, and the HTTP data handling in C on Linux.',
    liveUrl: null,
    liveLabel: 'Terminal build',
    demoNote: 'This is a native Linux program, so it is not hosted as a web demo. Source code is not linked yet.',
    repos: [],
    repoNote: 'Source repository not linked yet',
    tech: ['C', 'Linux', 'ncursesw', 'fork', 'pipes', 'curl', 'process management'],
    decisions: [
      {
        title: 'Process isolation with fork',
        detail:
          'The network fetch runs in a child process, keeping the terminal interface independent from the request lifecycle.',
      },
      {
        title: 'A pipe between processes',
        detail:
          'The child writes the response into a pipe and the parent reads it, with unused descriptors closed on each side.',
      },
      {
        title: 'Terminal-native rendering',
        detail:
          'ncursesw handles layout, colour, and keyboard input directly in the terminal, with no GUI toolkit in the way.',
      },
      {
        title: 'Explicit process lifecycle',
        detail:
          'The parent waits on the child and checks its exit status before parsing and drawing the response.',
      },
    ],
    features: [
      'Keyboard-first dashboard rendered with ncursesw',
      'HTTP request delegated to curl in a forked child',
      'Pipe-based transfer of the response to the parent',
      'Exit-status checks and process cleanup',
    ],
    architecture: {
      summary:
        'The parent owns the ncursesw interface. It forks a child that runs curl, connects the child output to a pipe, then reads and renders the result.',
      nodes: [
        { label: 'Parent', detail: 'ncursesw UI' },
        { label: 'fork()', detail: 'Create child process' },
        { label: 'Child + curl', detail: 'HTTP request' },
        { label: 'pipe()', detail: 'Response stream' },
        { label: 'Render', detail: 'Parse + draw' },
      ],
    },
    screenshots: [
      {
        id: 'interface-preview',
        label: 'Interface preview',
        caption: 'Illustrative layout. Replace this placeholder with a real capture of the terminal.',
        src: null,
        alt: 'Illustrative placeholder of a terminal weather interface built with ncursesw',
        placeholder: 'weather-terminal',
      },
    ],
    accent: '#7ed6c5',
  },
];

export const featuredProjectSlugs = projects.map((project) => project.slug);

export function getProject(slug: string | undefined): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
