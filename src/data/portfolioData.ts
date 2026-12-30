import type { ProjectCategory, ProjectItem, ResumeData } from '../utils/portfolioLogic';

export const OWNER = {
  fullName: 'Azibapu Success Elijah',
  shortBrand: 'Azibapu Elijah',
  roleHeadline: 'Engineer, Security Strategist & Creative Director',
  studioName: 'Lino Studios',
  studioRole: 'Founder & Chief Executive Officer',
  email: 'Azibapusuccess@gmail.com',
  location: 'Lagos & Remote Worldwide',
  availability: 'Available for select engineering, security, and studio commissions',
  portraitUrl: '/src/assets/images/hero_portrait_1798649113418.jpg',
  studioImageUrl: '/src/assets/images/lino_studios_workspace_1798649114051.jpg',
};

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'Software',
  'Cybersecurity',
  'Graphic Design',
  'Illustration',
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'kestrel-ledger',
    title: 'Kestrel Operations Suite',
    category: 'Software',
    year: '2026',
    client: 'Kestrel Financial Systems',
    role: 'Lead Full-Stack Engineer',
    summary:
      'High-contrast financial telemetry workspace engineered for real-time treasury reporting and multi-currency reconciliation.',
    overview:
      'Designed and built a modular web platform that unifies settlement pipelines, role-scoped audit views, and executive forecasting into a calm, keyboard-first interface with sub-second query feedback.',
    outcome:
      'Cut weekly reconciliation preparation from 14 hours to under 2 hours for finance operations teams across three regions.',
    deliverables: ['System Architecture', 'TypeScript Frontend', 'REST API Layer', 'Design System'],
    tools: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
    imageUrl: '/src/assets/images/project_software_fintech_1798649115217.jpg',
    imageAlt:
      'Matte dark aluminum laptop on deep navy slate plinth displaying the Kestrel monochrome software dashboard.',
    featured: true,
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'aegis-vault',
    title: 'Aegis Zero-Trust Vault',
    category: 'Cybersecurity',
    year: '2026',
    client: 'Internal R&D at Lino Studios',
    role: 'Security Architect',
    summary:
      'Layered cryptographic access architecture protecting client deliverables, secrets rotation, and hardware-backed session identity.',
    overview:
      'Architected a defense-in-depth blueprint combining mutual authentication, short-lived signed tokens, anomaly audit logging, and automated dependency hardening tailored for boutique product teams.',
    outcome:
      'Eliminated standing shared credentials across 18 active client environments while streamlining onboarding audits.',
    deliverables: ['Threat Model', 'Key Rotation Workflow', 'Audit Framework', 'Hardening Guide'],
    tools: ['OWASP Standards', 'OAuth 2.0', 'Linux Hardening', 'WebCrypto API', 'Threat Modeling'],
    imageUrl: '/src/assets/images/project_cybersecurity_vault_1798649114678.jpg',
    imageAlt:
      'Precision-machined interlocking deep navy anodized aluminum plates protecting a frosted soft white optical glass prism.',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'avery-morgan-identity',
    title: 'Avery & Morgan Monograph Identity',
    category: 'Graphic Design',
    year: '2025',
    client: 'Avery & Morgan Advisory',
    role: 'Creative Director & Designer',
    summary:
      'Tactile print identity and editorial monograph pairing blind-debossed cotton stock with disciplined Swiss typography.',
    overview:
      'Created a comprehensive identity spanning stitched monograph booklets, letterpress business stationery, custom seal emblems, and digital presentation guidelines anchored in deep navy and soft ivory.',
    outcome:
      'Adopted across executive briefings, investor monographs, and flagship office touchpoints in London and Lagos.',
    deliverables: ['Visual Identity', 'Editorial Monograph', 'Print Stationery', 'Brand Book'],
    tools: ['Adobe InDesign', 'Illustrator', 'Typography Systems', 'Print Production'],
    imageUrl: '/src/assets/images/project_graphic_identity_1798649115322.jpg',
    imageAlt:
      'Overhead flat-lay of blind-debossed soft white stationery cards, stitched A&M monograph booklet, and brass ruler on deep navy linen.',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'meridian-profile',
    title: 'Meridian Celestial Study',
    category: 'Illustration',
    year: '2026',
    client: 'Limited Gallery Edition',
    role: 'Digital Illustrator',
    summary:
      'Architectural line portrait exploring human poise, compass geometry, and lunar equilibrium on matte textured stock.',
    overview:
      'Constructed purely through vector precision curves and tonal indigo planes, balancing serene figurative silhouettes against measured astronomical arcs in a restrained navy-and-ivory palette.',
    outcome:
      'Commissioned as the lead cover illustration for an independent design journal and produced as an archival print edition.',
    deliverables: ['Editorial Artwork', 'Archival Print Master', 'Process Grid Study'],
    tools: ['Vector Illustration', 'Procreate', 'Adobe Illustrator', 'Color Grading'],
    imageUrl: '/src/assets/images/project_digital_illustration_1798649115254.jpg',
    imageAlt:
      'Editorial digital illustration of a geometric human profile with fine architectural compass arcs and crescent moon in deep navy and soft ivory.',
    featured: true,
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'sentinel-audit-kit',
    title: 'Sentinel Web Audit Playbook',
    category: 'Cybersecurity',
    year: '2025',
    client: 'Lino Studios Enterprise Clients',
    role: 'Lead Security Reviewer',
    summary:
      'Structured penetration-testing checklist and remediation ledger helping engineering teams ship resilient web applications.',
    overview:
      'Developed a repeatable pre-launch security review covering authentication boundaries, session fixation, CSP policy enforcement, API rate limiting, and supply-chain verification.',
    outcome:
      'Guided 12 production launches through clean security sign-off with zero critical post-launch regressions.',
    deliverables: ['Security Checklist', 'Remediation Matrix', 'CSP Templates', 'Executive Brief'],
    tools: ['Burp Suite', 'OWASP ZAP', 'HTTP Security Headers', 'Static Analysis'],
    imageAlt:
      'Minimal architectural diagram representing layered web security inspection rings in deep navy and soft white.',
    svgVariant: 'security-matrix',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'solstice-vector-series',
    title: 'Solstice Orbital Poster Series',
    category: 'Illustration',
    year: '2025',
    client: 'Lino Studios Monograph',
    role: 'Art Director & Illustrator',
    summary:
      'Triptych of minimalist geometric compositions celebrating rhythm, proportion, and night-sky tonal contrast.',
    overview:
      'An experimental print and digital poster series pairing fine hairline orbits with bold architectural forms designed for studio spaces and contemporary editorial spreads.',
    outcome:
      'Featured across Lino Studios seasonal lookbooks and licensed as interior wall prints for creative offices.',
    deliverables: ['Poster Triptych', 'Digital Wallpapers', 'Exhibition Framing Specs'],
    tools: ['Adobe Illustrator', 'Grid Systems', 'Editorial Layout'],
    imageAlt:
      'Minimalist geometric orbital illustration with deep navy concentric arcs and crisp soft white focal geometry.',
    svgVariant: 'illustration-orbit',
    aspectClass: 'aspect-[4/3]',
  },
];

export interface SkillDiscipline {
  index: string;
  title: string;
  summary: string;
  capabilities: string[];
  tooling: string;
}

export const SKILL_DISCIPLINES: SkillDiscipline[] = [
  {
    index: '01.',
    title: 'Software Development',
    summary:
      'Full-stack web applications architected for clarity, maintainability, and fast everyday responsiveness.',
    capabilities: [
      'Front-end engineering & accessible component systems',
      'RESTful API design, state modeling, and database schemas',
      'Performance profiling, automated testing, and deployment',
      'Interactive design engineering and motion choreography',
    ],
    tooling: 'TypeScript · React · Node.js · Express · PostgreSQL · Tailwind CSS',
  },
  {
    index: '02.',
    title: 'Cybersecurity',
    summary:
      'Pragmatic security architecture that embeds threat modeling, hardened defaults, and resilience from day one.',
    capabilities: [
      'Web application vulnerability assessment & OWASP hardening',
      'Authentication, authorization & zero-trust session design',
      'API rate limiting, input validation & secret hygiene',
      'Security audits, documentation, and team remediation plans',
    ],
    tooling: 'Threat Modeling · OWASP · Burp Suite · Linux · WebCrypto · OAuth 2.0',
  },
  {
    index: '03.',
    title: 'Graphic Design',
    summary:
      'Enduring visual identities, editorial layouts, and typographic systems built to command quiet confidence.',
    capabilities: [
      'Brand identity systems, logotypes, and style monographs',
      'Editorial print design, stationery, and packaging direction',
      'Pitch decks, product launch kits, and campaign collateral',
      'Grid hierarchy, color curation, and print production prep',
    ],
    tooling: 'Adobe Illustrator · InDesign · Photoshop · Figma · Typography Systems',
  },
  {
    index: '04.',
    title: 'Digital Illustration',
    summary:
      'Expressive geometric artwork, bespoke editorial illustrations, and clean vector visual storytelling.',
    capabilities: [
      'Editorial cover illustrations and feature article artwork',
      'Architectural vector compositions & abstract portraits',
      'Custom iconography sets and narrative brand motifs',
      'Limited-edition print masters and gallery-ready exports',
    ],
    tooling: 'Procreate · Vector Illustration · Color Direction · Archival Print Setup',
  },
];

export interface StudioVenture {
  index: string;
  name: string;
  focus: string;
  description: string;
}

export const LINO_VENTURES: StudioVenture[] = [
  {
    index: '01.',
    name: 'Lino Digital Products',
    focus: 'Engineering & Security',
    description:
      'Partnering with founders and institutions to architect secure, resilient web platforms and bespoke software tools from concept through launch.',
  },
  {
    index: '02.',
    name: 'Lino Brand & Editorial',
    focus: 'Identity & Print Craft',
    description:
      'Crafting distinguished brand identities, typographic monographs, and visual direction that give ambitious organizations unmistakable presence.',
  },
  {
    index: '03.',
    name: 'Lino Art & Illustration',
    focus: 'Original Visual Commissions',
    description:
      'Producing bespoke digital illustrations, editorial cover series, and architectural print editions for publications, brands, and collectors.',
  },
];

export const RESUME_DATA: ResumeData = {
  fullName: 'AZIBAPU SUCCESS ELIJAH',
  roleLine: 'Software Developer · Cybersecurity Specialist · Graphic Designer · Digital Illustrator',
  email: 'Azibapusuccess@gmail.com',
  company: 'CEO, Lino Studios',
  location: 'Lagos / Remote Worldwide',
  summary:
    'Multidisciplinary technologist and creative executive leading Lino Studios at the intersection of software engineering, cybersecurity architecture, graphic design, and digital illustration. Committed to building durable digital products and iconic visual systems with restraint, rigor, and craft.',
  experience: [
    {
      title: 'Founder & Chief Executive Officer',
      organization: 'Lino Studios',
      period: '2022 – Present',
      highlights: [
        'Lead multidisciplinary creative and engineering ventures spanning digital products, brand systems, and visual commissions.',
        'Direct client strategy, technical architecture, and executive creative reviews across commercial and editorial engagements.',
        'Establish studio security standards ensuring every shipped product enforces defensive, privacy-respecting engineering practices.',
      ],
    },
    {
      title: 'Software Engineer & Security Consultant',
      organization: 'Independent Practice',
      period: '2020 – Present',
      highlights: [
        'Architect and ship responsive TypeScript and React web applications backed by resilient APIs and clean relational data models.',
        'Conduct web application security reviews, OWASP Top 10 hardening, authentication audits, and launch-readiness checklists.',
        'Bridge design and code to maintain WCAG AA accessibility, fast interaction response, and consistent typographic craft.',
      ],
    },
    {
      title: 'Graphic Designer & Digital Illustrator',
      organization: 'Select Commissions & Studio Editions',
      period: '2019 – Present',
      highlights: [
        'Deliver comprehensive brand identities, monograph publications, stationery suites, and digital campaign visuals.',
        'Create bespoke editorial vector illustrations and geometric poster editions tailored for print and digital publication.',
      ],
    },
  ],
  skillGroups: SKILL_DISCIPLINES.map((d) => ({
    title: d.title,
    items: d.tooling.split(' · '),
  })),
  selectedWorks: PROJECTS.map((p) => ({
    title: p.title,
    category: p.category,
    year: p.year,
  })),
};

export const MARQUEE_ITEMS = [
  // Graphic Design & Brand Identity (excluding UX/UI)
  'Brand Identity Design',
  'Logo Systems',
  'Brand Guidelines',
  'Visual Communication',
  'Print Design',
  'Marketing & Advertising',
  'Social Media Design',
  'Packaging Design',
  'Editorial & Publication Design',
  'Typography & Layout',
  'Creative Direction',

  // Cybersecurity
  'Ethical Hacking',
  'Penetration Testing',
  'SOC Analysis',
  'GRC & Compliance',
  'Threat Modeling',
  'Vulnerability Assessment',
  'Incident Response',
  'Zero-Trust Architecture',
  'Network Security',
  'OWASP Web Hardening',

  // Digital Illustration
  'Digital Illustration',
  'Portrait Illustration',
  'Character Design',
  'Cartoon Design',
  'Album Cover Art',
  'Editorial Artwork',
  'Vector Illustration',

  // Software Development (Web Core, MERN Stack, PHP/Laravel, SQL)
  'Software Development',
  'HTML5 & CSS3',
  'JavaScript',
  'MERN Stack',
  'React.js',
  'Node.js',
  'Express.js',
  'MongoDB',
  'SQL Databases',
  'PHP & Laravel',
  'REST API Design',
  'Full-Stack Web Apps',

  // Studio
  'Lino Studios',
];

export const LEGACY_DEFAULT_MARQUEE = [
  'Software Development',
  'Cybersecurity Architecture',
  'Graphic Design',
  'Digital Illustration',
  'Lino Studios',
  'Creative Direction',
];

export const INQUIRY_DISCIPLINES = [
  'Software Development',
  'Cybersecurity Consulting',
  'Graphic Design & Identity',
  'Digital Illustration',
  'Lino Studios Partnership',
];
