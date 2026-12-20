// Shared seed content combining mistermunib.tech profile data + user-supplied skills & MSRC recognition.
export interface ProfileSeed {
  fullName: string;
  firstName: string;
  lastName: string;
  handle: string;
  domain: string;
  title: string;
  eyebrow: string;
  recognitionBadge: string;
  heroHeadlineMuted: string;
  heroHeadlineStrong: string;
  heroSubtext: string;
  heroLeadBold: string;
  location: string;
  timeZone: string;
  gmtLabel: string;
  email: string;
  phoneDisplay: string;
  phoneHref: string;
  portrait: string;
  aboutIntro: string;
  journey: string[];
  contactIntro: string;
  socials: { label: string; handle: string; url: string }[];
}

export interface DisciplineSeed {
  id: string;
  index: string;
  title: string;
  shortTitle: string;
  summary: string;
  headline: string;
  body: string[];
  stack: string[];
  deliverables: string[];
  metrics: { value: string; label: string }[];
  image: string;
  badge?: string;
}

export interface SkillGroupSeed {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  items: string[];
}

export interface ProcessStepSeed {
  index: string;
  title: string;
  description: string;
  tags: string[];
  image: string;
}

export interface FaqCategorySeed {
  id: string;
  label: string;
  items: { q: string; a: string }[];
}

export const SEED_PROFILE: ProfileSeed = {
  fullName: 'Munib Ahmad',
  firstName: 'Munib',
  lastName: 'Ahmad',
  handle: 'mistermunib',
  domain: 'mistermunib.tech',
  title: 'Full Stack, AI Automation & Security Research Engineer',
  eyebrow: '(Web · AI Automation · Security)',
  recognitionBadge: 'Bug Hunter · Rewarded by Microsoft MSRC',
  heroHeadlineMuted: 'Web apps, AI automation & security research.',
  heroHeadlineStrong: 'Engineered to last.',
  heroSubtext:
    'Building full-stack MERN products, production AI automation systems (RAG, n8n, agentic apps), and offensive security engineering — rewarded by Microsoft MSRC.',
  heroLeadBold: 'Product velocity without compromising security.',
  location: 'Lahore, Pakistan',
  timeZone: 'Asia/Karachi',
  gmtLabel: 'GMT +05',
  email: 'admin@mistermunib.tech',
  phoneDisplay: '+92 3211315 706',
  phoneHref: 'tel:+923211315706',
  portrait: '/munib-portrait.webp',
  aboutIntro:
    "I'm Munib Ahmad — a Full Stack Developer, AI Automation Builder, and Security Research Engineer creating fast, intelligent, and hardened digital systems.",
  journey: [
    'With a strong foundation in the MERN stack (MongoDB, Express, React, Node.js), TypeScript, Next.js, and Python, I build full-stack web applications that combine refined UI/UX with reliable backend architecture.',
    'For modern businesses, I design practical AI automation solutions — Retrieval-Augmented Generation (RAG) knowledge systems, end-to-end n8n workflow automations, and agentic applications that turn repetitive manual operations into autonomous pipelines.',
    'As a Security Research Engineer and bug hunter rewarded by Microsoft MSRC, I bring an adversarial mindset into every line of code — mapping attack surfaces, hardening APIs, and preventing vulnerabilities before release.',
  ],
  contactIntro:
    'Need a full-stack web product, an AI automation pipeline (RAG / n8n / agents), or security research expertise? Reach out directly or send a message below — submissions are stored securely in the backend.',
  socials: [
    { label: 'GitHub', handle: '@mistermunib', url: 'https://github.com/mistermunib' },
    { label: 'LinkedIn', handle: '/in/mistermunib', url: 'https://www.linkedin.com/in/mistermunib' },
    { label: 'X / Twitter', handle: '@mistermunib', url: 'https://x.com/mistermunib' },
  ],
};

export const SEED_HERO_STATS = [
  { value: 'MSRC', label: 'Rewarded by Microsoft', serif: false },
  { value: '3', label: 'Core engineering tracks', serif: true },
  { value: 'RAG·n8n', label: 'Agentic AI systems', serif: false },
];

export const SEED_RAIL_SLIDES = [
  { value: 'MSRC', caption: 'Bug hunter recognized and rewarded by Microsoft Security Response Center' },
  { value: 'RAG', caption: 'Business AI automation: retrieval pipelines, n8n workflows & agentic apps' },
  { value: 'MERN', caption: 'End-to-end TypeScript, React, Next.js, Node.js, Python & SQL/NoSQL systems' },
];

export const SEED_TECHNOLOGIES = [
  'React',
  'Next.js',
  'TypeScript',
  'JavaScript',
  'Node.js',
  'Express',
  'MongoDB',
  'SQLite / SQL',
  'Python',
  'RAG Systems',
  'n8n Automation',
  'Agentic AI',
  'Security Research',
  'MSRC Bug Hunting',
  'RESTful APIs',
  'GraphQL',
  'Redux',
  'Tailwind CSS',
  'Docker',
  'AWS',
  'Jest',
  'CI/CD',
  'Firebase',
  'Git',
];

export const SEED_DISCIPLINES: DisciplineSeed[] = [
  {
    id: 'ai-automation',
    index: '01',
    title: 'AI Automation Solutions',
    shortTitle: 'AI & Agents',
    summary:
      'Production RAG pipelines, n8n workflow automation, and agentic applications engineered for real business ROI.',
    headline: 'RAG knowledge systems, n8n automation, and agentic apps built for real operations.',
    body: [
      'Move beyond fragile demo prompts. I design Retrieval-Augmented Generation (RAG) architectures that ground LLMs directly on your private company data with reliable indexing, source attribution, and strict access boundaries.',
      'Combined with visual n8n workflow orchestration and custom Python/TypeScript agentic applications, businesses automate lead qualification, internal knowledge lookup, support triage, and multi-step tool execution safely and efficiently.',
    ],
    stack: ['RAG Systems', 'n8n Automation', 'Agentic AI', 'Python', 'RESTful APIs', 'Docker'],
    deliverables: [
      'Private-data RAG search & chat pipelines',
      'End-to-end n8n business workflow automations',
      'Tool-calling agentic web applications',
      'Secure API connectors & evaluation guardrails',
    ],
    metrics: [
      { value: 'RAG', label: 'Grounded retrieval' },
      { value: 'n8n', label: 'Autonomous workflows' },
    ],
    image: '/images/ai-automation.jpg',
    badge: 'Business AI',
  },
  {
    id: 'security-research',
    index: '02',
    title: 'Security Research & Bug Hunting',
    shortTitle: 'Security',
    summary:
      'Security Research Engineer and bug hunter rewarded by Microsoft MSRC — adversarial testing and hardened engineering.',
    headline: 'Adversarial security thinking, proven through Microsoft MSRC recognition.',
    body: [
      'As a Security Research Engineer and bug hunter rewarded by Microsoft MSRC, I approach web applications and APIs the same way real-world researchers do — dissecting authentication flows, trust boundaries, authorization logic, and edge-case inputs.',
      'Every product built together inherits defense-in-depth engineering: strict server-side validation, timing-safe auth comparisons, security headers, rate limiting, and clean responsible-disclosure rigor.',
    ],
    stack: ['Security Research', 'MSRC Bug Hunting', 'RESTful APIs', 'Docker', 'AWS', 'CI/CD'],
    deliverables: [
      'Application & API security reviews',
      'Vulnerability discovery & root-cause fixes',
      'Auth, validation & rate-limit hardening',
      'Security-first SDLC & threat modeling',
    ],
    metrics: [
      { value: 'MSRC', label: 'Rewarded by Microsoft' },
      { value: 'AppSec', label: 'By design' },
    ],
    image: '/images/security-msrc.jpg',
    badge: 'Microsoft MSRC Rewarded',
  },
  {
    id: 'web-development',
    index: '03',
    title: 'Web Development',
    shortTitle: 'Web Dev',
    summary:
      'Full-stack MERN & Next.js web applications crafted with award-level UI/UX, motion choreography, and clean architecture.',
    headline: 'High-craft full-stack products engineered from database schema to kinetic UI.',
    body: [
      'Using React, Next.js, TypeScript, Tailwind CSS, Node.js, Express, MongoDB, and SQL/SQLite, I ship responsive digital products designed for both visual distinction and long-term maintainability.',
      'Clean separation of concerns, strict type safety, efficient API contracts, and tested backend services ensure interfaces feel effortless while handling real-world load cleanly.',
    ],
    stack: ['React', 'Next.js', 'TypeScript', 'Node.js', 'Express', 'MongoDB', 'SQLite / SQL'],
    deliverables: [
      'Full-stack MERN & Next.js applications',
      'RESTful & GraphQL API backends',
      'Interactive UI/UX systems & motion',
      'Database design, Docker & AWS deployment',
    ],
    metrics: [
      { value: 'MERN', label: '+ Next.js & TS' },
      { value: 'API', label: 'REST & GraphQL' },
    ],
    image: '/images/web-dev.jpg',
    badge: 'Full Stack',
  },
];

export const SEED_SKILL_GROUPS: SkillGroupSeed[] = [
  {
    id: 'web',
    index: '01',
    title: 'Web Development',
    subtitle: 'Full-stack MERN, Next.js, TypeScript, APIs & relational/NoSQL databases.',
    items: [
      'React & Next.js',
      'TypeScript & JavaScript',
      'Node.js & Express',
      'MongoDB & SQL / SQLite',
      'RESTful APIs & GraphQL',
      'Redux & Tailwind CSS',
      'Material UI & Firebase',
      'UI/UX & Motion Design',
    ],
  },
  {
    id: 'ai',
    index: '02',
    title: 'AI Automation Solutions',
    subtitle: 'Reliable business automation grounded on private data and autonomous tools.',
    items: [
      'RAG Pipelines',
      'n8n Automation',
      'Agentic Applications',
      'Python Tooling',
      'Multi-Step Workflows',
      'Data Extraction & Analysis',
      'API Orchestration',
      'Prompt & Output Guardrails',
    ],
  },
  {
    id: 'security',
    index: '03',
    title: 'Security Research & Cloud',
    subtitle: 'Offensive mindset backed by Microsoft MSRC recognition & reliable delivery.',
    items: [
      'Security Research Engineer',
      'Bug Hunter (Microsoft MSRC)',
      'Vulnerability Analysis',
      'Secure Coding & Hardening',
      'Docker & AWS',
      'Jest & Automated Testing',
      'CI/CD Pipelines',
      'Git / GitHub & Agile',
    ],
  },
];

export const SEED_PROCESS_STEPS: ProcessStepSeed[] = [
  {
    index: '01',
    title: 'Map the workflow, data & threat surface.',
    description:
      'Every project starts by identifying business bottlenecks, RAG/n8n automation leverage, data architecture, and security risks before writing the first line of code.',
    tags: ['Discovery', 'RAG Scope', 'Threat Model'],
    image: '/images/process-studio.jpg',
  },
  {
    index: '02',
    title: 'Architect & ship as one connected system.',
    description:
      'Frontend interfaces, strict TypeScript APIs, SQLite/MongoDB persistence, and n8n/agentic Python workflows are built together so nothing breaks at the seams.',
    tags: ['MERN & Next.js', 'n8n & Agents', 'SQL / APIs'],
    image: '/images/ai-automation.jpg',
  },
  {
    index: '03',
    title: 'Audit, test, harden & deploy.',
    description:
      'Input validation, rate limiting, security headers, automated tests, Docker packaging, and CI/CD rollouts deliver software engineered to hold up under real usage.',
    tags: ['AppSec Audit', 'Testing', 'Docker · AWS'],
    image: '/images/security-msrc.jpg',
  },
];

export const SEED_FAQ_CATEGORIES: FaqCategorySeed[] = [
  {
    id: 'general',
    label: 'General',
    items: [
      {
        q: 'Who is Munib Ahmad and what do you specialize in?',
        a: 'Munib Ahmad (mistermunib) is a Full Stack Developer, AI Automation builder, and Security Research Engineer based in Lahore, Pakistan — rewarded by Microsoft MSRC as a bug hunter.',
      },
      {
        q: 'How does the contact backend work on this site?',
        a: 'This portfolio runs on an Express 5 + SQLite backend. Messages submitted via Send a message are validated server-side, rate-limited, stored persistently in SQLite, and accessible only through an authenticated admin key.',
      },
      {
        q: 'Where can I connect or inspect public code?',
        a: 'Reach out at admin@mistermunib.tech, +92 3211315 706, github.com/mistermunib, linkedin.com/in/mistermunib, or x.com/mistermunib.',
      },
    ],
  },
  {
    id: 'ai',
    label: 'AI Automation',
    items: [
      {
        q: 'What AI automation solutions do you build for businesses?',
        a: 'Retrieval-Augmented Generation (RAG) knowledge assistants, end-to-end n8n workflow automations, and custom agentic applications that execute real multi-step business tasks via Python and TypeScript APIs.',
      },
      {
        q: 'Can you connect automations to internal tools and databases?',
        a: 'Yes — n8n workflows and agentic backends integrate cleanly with RESTful APIs, GraphQL endpoints, SQL/MongoDB databases, and existing web products.',
      },
    ],
  },
  {
    id: 'security',
    label: 'Security',
    items: [
      {
        q: 'What is your background in cybersecurity research?',
        a: 'I work as a Security Research Engineer and bug hunter rewarded by Microsoft MSRC, bringing adversarial testing, secure API design, and vulnerability remediation into every engagement.',
      },
      {
        q: 'How is this portfolio itself hardened?',
        a: 'The Express API enforces security headers (nosniff, frame denial, strict referrer policy), strict request schema validation, per-IP rate limiting, parameterized SQLite queries, and timing-safe admin key verification.',
      },
    ],
  },
  {
    id: 'web',
    label: 'Web Dev',
    items: [
      {
        q: 'Which technologies power your web applications?',
        a: 'React, Next.js, TypeScript, Node.js, Express, MongoDB, SQL/SQLite, Python, Redux, Tailwind CSS, Material UI, GraphQL, RESTful APIs, Docker, AWS, and Jest.',
      },
    ],
  },
  {
    id: 'contact',
    label: 'Contact',
    items: [
      {
        q: 'Are you available for freelance, consulting, or full-time roles?',
        a: 'Yes — open to discussing web development builds, business AI automation engagements (RAG, n8n, agentic apps), and security research collaborations.',
      },
    ],
  },
];
