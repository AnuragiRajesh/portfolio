export type TechCategoryId = 'frontend' | 'backend' | 'database' | 'tools';

export interface TechCategory {
  id: TechCategoryId;
  label: string;
  index: string;
  color: string;
  description: string;
}

export interface TechItem {
  id: string;
  name: string;
  category: TechCategoryId;
  usedFor: string;
  experience: string;
  projects: string[];
}

export const techCategories: TechCategory[] = [
  {
    id: 'frontend',
    label: 'Frontend',
    index: '01',
    color: '#a99cff',
    description: 'Interfaces that stay clear, fast, and usable.',
  },
  {
    id: 'backend',
    label: 'Backend',
    index: '02',
    color: '#7ab8ff',
    description: 'APIs, auth, and real-time communication.',
  },
  {
    id: 'database',
    label: 'Database',
    index: '03',
    color: '#78d8c9',
    description: 'Models and queries that keep data trustworthy.',
  },
  {
    id: 'tools',
    label: 'Tools',
    index: '04',
    color: '#e3bc83',
    description: 'The daily environment around the code.',
  },
];

export const techItems: TechItem[] = [
  // Frontend
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'frontend',
    usedFor: 'The core language for interactive behaviour in the browser.',
    experience:
      'Used across React products and plain web projects for UI state, events, data fetching, and browser-side utilities.',
    projects: ['lead-management', 'jobflow-printflow'],
  },
  {
    id: 'react',
    name: 'React.js',
    category: 'frontend',
    usedFor: 'Component-driven interfaces with predictable state and rendering.',
    experience:
      'Built dashboards and multi-role interfaces for LeadManager and JobFlow. At One Paper Lane, migrated an AngularJS product to React.',
    projects: ['lead-management', 'jobflow-printflow'],
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'frontend',
    usedFor: 'Typed JavaScript that makes data contracts explicit before runtime.',
    experience:
      'Used for the JobFlow front end and API: domain types for customers, leads, and jobs, plus Zod schemas for form validation.',
    projects: ['jobflow-printflow'],
  },
  {
    id: 'html',
    name: 'HTML',
    category: 'frontend',
    usedFor: 'Semantic document structure and accessible content.',
    experience:
      'The base layer of every web interface I build, with attention to landmarks, labels, and keyboard flow.',
    projects: ['lead-management', 'jobflow-printflow'],
  },
  {
    id: 'css',
    name: 'CSS',
    category: 'frontend',
    usedFor: 'Layout, responsive behaviour, and visual polish.',
    experience:
      'Used for responsive grids, motion, and translating design details into production interfaces across product work.',
    projects: ['lead-management', 'jobflow-printflow'],
  },
  {
    id: 'tailwind',
    name: 'Tailwind CSS',
    category: 'frontend',
    usedFor: 'Utility-first styling that keeps component styles close to the markup.',
    experience:
      'Styled the LeadManager dashboard, forms, and auth screens with responsive utilities and a consistent spacing system.',
    projects: ['lead-management'],
  },
  {
    id: 'mui',
    name: 'Material UI',
    category: 'frontend',
    usedFor: 'A production-ready React component system for dense product interfaces.',
    experience:
      'Built JobFlow screens with Material UI and MUI DataGrid: data tables, dialogs, forms, and a shared theme.',
    projects: ['jobflow-printflow'],
  },
  // Backend
  {
    id: 'node',
    name: 'Node.js',
    category: 'backend',
    usedFor: 'A JavaScript runtime for building server-side applications and APIs.',
    experience:
      'Runtime for the LeadManager and JobFlow APIs, covering routing, authentication, and data access.',
    projects: ['lead-management', 'jobflow-printflow'],
  },
  {
    id: 'express',
    name: 'Express.js',
    category: 'backend',
    usedFor: 'A minimal web framework for organising REST endpoints and middleware.',
    experience:
      'Built REST APIs with authentication middleware, role checks, validation, and central error handling.',
    projects: ['lead-management', 'jobflow-printflow'],
  },
  {
    id: 'rest',
    name: 'REST APIs',
    category: 'backend',
    usedFor: 'Resource-based HTTP interfaces between clients and servers.',
    experience:
      'Designed and consumed endpoints for leads, notes, customers, jobs, follow-ups, and payments. Tested contracts with Postman.',
    projects: ['lead-management', 'jobflow-printflow'],
  },
  {
    id: 'socketio',
    name: 'Socket.IO',
    category: 'backend',
    usedFor: 'Event-driven, real-time communication between browser and server.',
    experience:
      'Used in separate practice work to explore rooms, events, and live client-server updates beyond request-response flows.',
    projects: [],
  },
  // Database
  {
    id: 'mongodb',
    name: 'MongoDB',
    category: 'database',
    usedFor: 'A document database for flexible, JSON-like application data.',
    experience:
      'Primary data store for LeadManager and JobFlow, holding users, leads, customers, jobs, notes, activity, and payments.',
    projects: ['lead-management', 'jobflow-printflow'],
  },
  {
    id: 'mongoose',
    name: 'Mongoose',
    category: 'database',
    usedFor: 'Schema-based modelling, validation, and relationships for MongoDB.',
    experience:
      'Defined schemas, references, indexes, and validation for auth users and CRM collections. Used lean queries and pagination on list endpoints.',
    projects: ['lead-management', 'jobflow-printflow'],
  },
  // Tools
  {
    id: 'git',
    name: 'Git',
    category: 'tools',
    usedFor: 'Version control for tracking changes and working safely across branches.',
    experience:
      'Daily version control for product features, experiments, and this portfolio.',
    projects: ['lead-management', 'jobflow-printflow'],
  },
  {
    id: 'github',
    name: 'GitHub',
    category: 'tools',
    usedFor: 'Source hosting, collaboration, and project history.',
    experience:
      'Hosts the public source for LeadManager, JobFlow, and other projects. Used for repository management, branches, and review flow.',
    projects: ['lead-management', 'jobflow-printflow'],
  },
  {
    id: 'postman',
    name: 'Postman',
    category: 'tools',
    usedFor: 'Testing HTTP requests, payloads, and auth flows outside the UI.',
    experience:
      'Checked endpoints, headers, cookies, and failure cases while building and debugging REST APIs.',
    projects: ['lead-management', 'jobflow-printflow'],
  },
  {
    id: 'linux',
    name: 'Linux',
    category: 'tools',
    usedFor: 'A Unix-like environment for development and systems programming.',
    experience:
      'Development environment and target platform for the Terminal Weather application, using ncursesw, fork, pipes, and curl.',
    projects: ['terminal-weather'],
  },
  {
    id: 'vscode',
    name: 'VS Code',
    category: 'tools',
    usedFor: 'An extensible editor for frontend, backend, and C development.',
    experience:
      'Primary editor for React, TypeScript, Node.js, and C work, with integrated terminal and Git.',
    projects: ['lead-management', 'jobflow-printflow', 'terminal-weather'],
  },
];

export const extraTools = ['AngularJS', 'Angular', '.NET', 'PostgreSQL', 'Python', 'Figma'];

export function getTech(id: string): TechItem {
  return techItems.find((item) => item.id === id) ?? techItems[0];
}

export function getCategory(id: TechCategoryId): TechCategory {
  return techCategories.find((category) => category.id === id) ?? techCategories[0];
}

export function countByCategory(category: TechCategoryId): number {
  return techItems.filter((item) => item.category === category).length;
}
