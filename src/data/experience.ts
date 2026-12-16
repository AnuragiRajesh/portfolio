export interface Experience {
  id: string;
  company: string;
  role: string;
  period: string;
  start: string;
  end: string;
  duration: string;
  location: string;
  summary: string;
  responsibilities: string[];
  contributions: string[];
  tech: string[];
  accent: string;
}

export const experiences: Experience[] = [
  {
    id: 'gdt',
    company: 'General Datatech India Pvt. Ltd. (GDT)',
    role: 'Automation Associate Intern',
    period: 'June 2026 – July 2026',
    start: '2026.06',
    end: '2026.07',
    duration: '2 mos',
    location: 'Bangalore, India',
    summary:
      'Worked on internal automation projects for company use cases, using Pandas to streamline data workflows and build Python scripts.',
    responsibilities: [
      'Automate internal data workflows using Pandas.',
      'Build Python scripts for company use cases.',
      'Gain hands-on experience with real-world automation tasks.',
    ],
    contributions: [
      'Streamlined recurring data workflows through automation.',
      'Built reusable scripts to support internal company processes.',
      'Applied Python and Pandas to practical operational use cases.',
    ],
    tech: ['Python', 'Pandas', 'Automation', 'Scripting'],
    accent: '#a7d98b',
  },
  {
    id: 'amaranth',
    company: 'Amaranth Medical Analytics',
    role: 'Part-time Full-Stack Developer',
    period: 'December 2024 – February 2026',
    start: '2024.12',
    end: '2026.02',
    duration: '1 yr 3 mos',
    location: 'Bengaluru, India · Part-time',
    summary:
      'Product work across responsive interfaces, PostgreSQL-backed APIs, and internal tooling for the testing team.',
    responsibilities: [
      'Build responsive UI features and resolve interface issues across the product.',
      'Design UI components and logos in Figma.',
      'Develop API features with PostgreSQL and Conda.',
      'Write helper scripts that add and remove datasets and patients within projects.',
    ],
    contributions: [
      'Improved day-to-day usability by closing UI issues and refining existing flows.',
      'Added PostgreSQL-backed API functionality to support product features.',
      'Gave the testing team faster, repeatable ways to manage project datasets and patients.',
    ],
    tech: ['React', 'PostgreSQL', 'Python', 'Figma', 'Conda', 'REST APIs'],
    accent: '#8f8cff',
  },
  {
    id: 'one-paper-lane',
    company: 'One Paper Lane',
    role: 'Software Developer',
    period: 'July 2023 – December 2024',
    start: '2023.07',
    end: '2024.12',
    duration: '1 yr 6 mos',
    location: 'Bengaluru, India',
    summary:
      'Migrated an AngularJS product to React and owned frontend features from API integration to data verification.',
    responsibilities: [
      'Convert the AngularJS application to ReactJS while keeping the front-end design consistent.',
      'Add new UI features and improve usability across existing screens.',
      'Integrate backend APIs with the front end.',
      'Run database queries to verify the data shown in the interface.',
    ],
    contributions: [
      'Moved a live product from AngularJS to a React codebase without a visual redesign.',
      'Connected UI screens to backend data and debugged mismatches through direct queries.',
      'Kept the codebase simple and maintainable while adding features.',
    ],
    tech: ['React', 'AngularJS', 'JavaScript', 'REST APIs', 'SQL'],
    accent: '#78b7ff',
  },
  // {
  //   id: 'seshaasai',
  //   company: 'Seshaasai',
  //   role: 'Software Developer / SDE 1',
  //   period: 'December 2022 – July 2023',
  //   start: '2022.12',
  //   end: '2023.07',
  //   duration: '8 mos',
  //   location: 'Bengaluru, India',
  //   summary:
  //     'Built a gold loan dashboard and improved an internal platform on both the front end and the server.',
  //   responsibilities: [
  //     'Develop a gold loan dashboard with Angular and TypeScript.',
  //     'Create backend APIs with .NET.',
  //     'Improve frontend interfaces and server-side processes on a second platform.',
  //     'Add new features requested by users.',
  //   ],
  //   contributions: [
  //     'Delivered a clearer view of loan data for dashboard users.',
  //     'Made the platform faster and easier to use through UI and server-side fixes.',
  //     'Expanded the product with new user-facing features.',
  //   ],
  //   tech: ['Angular', 'TypeScript', '.NET', 'REST APIs'],
  //   accent: '#7ed6c5',
  // },
  
];
