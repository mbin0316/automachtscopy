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
    description: 'Fast, accessible products built around the way your customers and teams actually work.',
    tags: ['SaaS', 'Customer portals', 'Internal tools'],
  },
  {
    icon: 'boxes',
    number: '02',
    title: 'Business systems',
    description: 'Purpose-built operational software that replaces spreadsheets, friction, and disconnected processes.',
    tags: ['ERP modules', 'Dashboards', 'Workflow systems'],
  },
  {
    icon: 'smartphone',
    number: '03',
    title: 'Mobile products',
    description: 'Reliable mobile experiences for field teams, customers, and new digital ventures.',
    tags: ['iOS & Android', 'Cross-platform', 'Offline-ready'],
  },
  {
    icon: 'network',
    number: '04',
    title: 'APIs & integrations',
    description: 'Connect the systems you already use and make information flow cleanly between them.',
    tags: ['API design', 'System integration', 'Data migration'],
  },
  {
    icon: 'bot',
    number: '05',
    title: 'AI & automation',
    description: 'Practical AI features and automations embedded where they create measurable value.',
    tags: ['AI assistants', 'Document processing', 'Automations'],
  },
  {
    icon: 'wrench',
    number: '06',
    title: 'Modernisation & support',
    description: 'Stabilise legacy software, improve performance, and keep critical systems healthy as you grow.',
    tags: ['Legacy upgrades', 'Cloud', 'Ongoing support'],
  },
];

export const STEPS = [
  { n: '01', t: 'Discover', d: 'We align on the business problem, users, constraints, and the outcome worth building toward.' },
  { n: '02', t: 'Design', d: 'We turn the brief into a clear product plan, technical approach, and testable experience.' },
  { n: '03', t: 'Build', d: 'We ship in focused iterations, with working software and visible progress throughout.' },
  { n: '04', t: 'Evolve', d: 'We launch, measure, support, and improve the product as your needs change.' },
];

export const FAQS = [
  { q: 'What kinds of software do you build?', a: 'We build web applications, internal business systems, mobile products, APIs, integrations, and AI-enabled workflows. If software can remove friction or unlock a new service, it is likely in our wheelhouse.' },
  { q: 'Can you work with an existing product or codebase?', a: 'Yes. We can audit, stabilise, modernise, or extend an existing system, then create a practical roadmap that balances immediate improvements with long-term maintainability.' },
  { q: 'How long does a project take?', a: 'A focused first release commonly takes 6–12 weeks. Smaller discovery or prototype engagements can be faster, while larger platforms are planned and delivered in stages.' },
  { q: 'Do you only work on AI automation?', a: 'No. AI automation is one service within a broader software practice. We recommend it only when it is the right tool for the problem, and we can build the surrounding product and systems too.' },
  { q: 'What happens after launch?', a: 'We can stay involved through monitoring, maintenance, support, feature delivery, and product iteration—or hand over clean documentation and a maintainable codebase to your team.' },
];
