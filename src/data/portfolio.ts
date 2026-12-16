export type AppId =
  | 'workspace'
  | 'projects'
  | 'career'
  | 'arsenal'
  | 'experiments'
  | 'connect';

export interface AppDefinition {
  id: AppId;
  index: string;
  label: string;
  shortLabel: string;
  path: string;
  description: string;
  icon: 'workspace' | 'projects' | 'career' | 'arsenal' | 'experiments' | 'connect';
}

export const apps: AppDefinition[] = [
  {
    id: 'workspace',
    index: '01',
    label: 'WORKSPACE',
    shortLabel: 'WORK',
    path: '/',
    description: 'Introduction and selected work',
    icon: 'workspace',
  },
  {
    id: 'projects',
    index: '02',
    label: 'PROJECT LAB',
    shortLabel: 'LAB',
    path: '/projects',
    description: 'Case studies and system decisions',
    icon: 'projects',
  },
  {
    id: 'career',
    index: '03',
    label: 'CAREER PATH',
    shortLabel: 'CAREER',
    path: '/career',
    description: 'Roles, responsibilities, and growth',
    icon: 'career',
  },
  {
    id: 'arsenal',
    index: '04',
    label: 'TECH ARSENAL',
    shortLabel: 'STACK',
    path: '/arsenal',
    description: 'Tools and how they are used',
    icon: 'arsenal',
  },
  {
    id: 'experiments',
    index: '05',
    label: 'EXPERIMENTS',
    shortLabel: 'LABS',
    path: '/experiments',
    description: 'Interactive playground',
    icon: 'experiments',
  },
  {
    id: 'connect',
    index: '06',
    label: 'CONNECT',
    shortLabel: 'CONTACT',
    path: '/connect',
    description: 'Start a conversation',
    icon: 'connect',
  },
];

export const profile = {
  name: 'Rajesh Anuragi',
  firstName: 'Rajesh',
  role: 'Full-Stack Software Developer',
  location: 'Bengaluru, India',
  email: 'rajeshanuragi2003@gmail.com',
  github: 'https://github.com/AnuragiRajesh',
  githubHandle: '@AnuragiRajesh',
  linkedin: 'https://www.linkedin.com/in/rajesh-anuragi-976256223/',
  linkedinHandle: '/in/rajesh-anuragi-976256223',
  resume: '/resume/Rajesh-Anuragi-Resume.pdf',
  resumeFileName: 'Rajesh-Anuragi-Resume.pdf',
  stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB'],
  headline: ['Building software.', 'Solving problems.', 'Creating experiences.'],
  intro:
    "I'm a software developer who enjoys turning ideas into functional products. I work across frontend and backend development, building applications that solve real problems and deliver meaningful user experiences.",
  availability: {
    defaultLabel:
      (import.meta.env.VITE_DEFAULT_AVAILABILITY as string | undefined)?.trim() ||
      'Open to opportunities',
    presets: [
      { label: 'Open to opportunities', tone: 'open' as const },
      { label: 'Open to freelance', tone: 'open' as const },
      { label: 'Selective about roles', tone: 'limited' as const },
      { label: 'Not available right now', tone: 'closed' as const },
    ],
  },
  contact: {
    endpointKey: (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined)?.trim() ?? '',
    web3formsEndpoint: 'https://api.web3forms.com/submit',
  },
} as const;

export const socialLinks = [
  {
    label: 'GitHub',
    handle: profile.githubHandle,
    href: profile.github,
    description: 'Source code and experiments',
  },
  {
    label: 'LinkedIn',
    handle: profile.linkedinHandle,
    href: profile.linkedin,
    description: 'Experience and professional network',
  },
];

export function getAppByPath(pathname: string): AppDefinition {
  if (pathname.startsWith('/projects')) return apps[1];
  if (pathname.startsWith('/career')) return apps[2];
  if (pathname.startsWith('/arsenal')) return apps[3];
  if (pathname.startsWith('/experiments')) return apps[4];
  if (pathname.startsWith('/connect')) return apps[5];
  return apps[0];
}
