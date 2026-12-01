export interface Service {
  icon: string;
  number: string;
  title: string;
  description: string;
  tags: string[];
}

export const SERVICES: Service[] = [
  {
    icon: 'panels-top-left',
    number: '01',
    title: 'Web applications',
    description: 'Enterprise-grade custom web platforms that help businesses serve customers, manage teams, and run daily operations.',
    tags: ['SaaS platforms', 'Customer portals', 'Booking platforms', 'Marketplace platforms'],
  },
  {
    icon: 'boxes',
    number: '02',
    title: 'Business systems',
    description: 'Software that brings sales, support, finance, delivery, and workflows into one connected system.',
    tags: ['CRM systems', 'Inventory systems', 'Operations management', 'HR systems'],
  },
  {
    icon: 'smartphone',
    number: '03',
    title: 'Mobile products',
    description: 'Mobile apps built for customers, employees, field teams, and new digital services.',
    tags: ['iOS & Android', 'Cross-platform', 'Offline-ready'],
  },
  {
    icon: 'network',
    number: '04',
    title: 'API & Integration',
    description: 'Connect your existing software so data moves automatically between systems without repeated manual work.',
    tags: ['API design', 'System integration', 'Data migration'],
  },
  {
    icon: 'bot',
    number: '05',
    title: 'AI & automation',
    description: 'Use AI and automation to process information, support decisions, and complete repetitive tasks faster.',
    tags: ['AI chatbot', 'Document processing', 'Automations'],
  },
  {
    icon: 'wrench',
    number: '06',
    title: 'Modernisation & support',
    description: 'Transform paper-based records and manual processes into secure, organised digital systems accessible from anywhere.',
    tags: ['Legacy upgrades', 'Cloud', 'Ongoing support'],
  },
];

export const FAQS = [
  { q: 'What kinds of software do you build?', a: 'We build web applications, internal business systems, mobile products, APIs, integrations, and AI-enabled workflows. If software can remove friction or unlock a new service, it is likely in our wheelhouse.' },
  { q: 'Can you work with an existing product or codebase?', a: 'Yes. We can audit, stabilise, modernise, or extend an existing system, then create a practical roadmap that balances immediate improvements with long-term maintainability.' },
  { q: 'How long does a project take?', a: 'A focused first release commonly takes 2–4 weeks. Smaller discovery or prototype engagements can be faster, while larger platforms are planned and delivered in stages.' },
  { q: 'Do you only work on AI automation?', a: 'No. AI automation is one service within a broader software practice. We recommend it only when it is the right tool for the problem, and we can build the surrounding product and systems too.' },
  { q: 'What happens after launch?', a: 'We can stay involved through monitoring, maintenance, support, feature delivery, and product iteration—or hand over clean documentation and a maintainable codebase to your team.' },
];
