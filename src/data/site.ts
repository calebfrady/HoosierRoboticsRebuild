/**
 * Site-wide settings from Brand Kit v3 (December 2026). Program and contact records live in src/content.
 * Values marked "confirm" still need owner sign-off (see docs/migration.md).
 */
export const site = {
  name: 'Hoosier Robotics', // confirm: name approved per brand kit step 1
  crew: 'NSWC STEM Crew',
  tagline: 'Solving today. Building tomorrow.',
  supportingLines: ['Big ideas. Brighter futures.', 'Build it. Test it. Make it better.'],
  descriptor: 'K–12 STEM · NSWC Crane',
  description:
    'Hoosier Robotics is the public face of NSWC Crane’s K–12 STEM outreach: equipment loans, Engineer in Training field trips, summer camp, the NSWC Crane Science Fair, the Engineering Design Challenge, internships and a monthly newsletter for Indiana educators, students and families.',
  locale: 'en-US',
  timeZone: 'America/Indiana/Indianapolis',
  timeZoneLabel: 'Indianapolis',
  email: {
    general: 'hoosierrobotics@gmail.com',
    fieldTrips: 'brandy.m.frady2.ctr@us.navy.mil',
  },
  social: {
    facebook: 'https://www.facebook.com/profile.php?id=100064603663073',
  },
  newsletterSignup:
    'https://docs.google.com/forms/d/e/1FAIpQLSe8hEd0hYbuZS-6Yz1DQiZZDGBFPBzjwWr9Dqz3H_S7QAAvQA/viewform',
  // confirm: existing copy says the newsletter reaches more than 400 educators and parents
  newsletterAudienceClaim: 'more than 400 educators and parents',
  ogImage: '/images/brand/og-default.png',
} as const;

export type NavItem = { label: string; href: string };

/** Header navigation per the brand kit UI: Programs · Dates · Newsletter · Contact, plus a Subscribe button. */
export const primaryNav: NavItem[] = [
  { label: 'Programs', href: '/programs' },
  { label: 'Dates', href: '/dates' },
  { label: 'Newsletter', href: '/newsletter' },
  { label: 'Contact', href: '/contact' },
];

export const programNav: NavItem[] = [
  { label: 'Lending Library', href: '/lending-library' },
  { label: 'Field Trips', href: '/field-trips' },
  { label: 'Summer Camp', href: '/summer-camp' },
  { label: 'Science Fair', href: '/science-fair' },
  { label: 'Design Challenge', href: '/design-challenge' },
  { label: 'Internships', href: '/internships' },
  { label: 'Newsletter', href: '/newsletter' },
  { label: 'About', href: '/about' },
];

export const audienceGroups = [
  { id: 'educators', title: 'Educators', lead: 'Borrow equipment, request a field trip, find curriculum.', icon: 'box', accent: 'orange' },
  { id: 'students-families', title: 'Students & families', lead: 'Find camps, competitions and internships.', icon: 'flask', accent: 'green' },
  { id: 'stay-informed', title: 'Staying informed', lead: 'Subscribe, read the latest issue, contact the team.', icon: 'mail', accent: 'sky' },
] as const;

/** The engineering design process: five steps, five colors. */
export const processSteps = [
  { id: 'ask', title: 'Ask', line: 'What is the problem?', accent: 'red' },
  { id: 'research', title: 'Research', line: 'Find out more.', accent: 'orange' },
  { id: 'plan', title: 'Plan', line: 'Make a plan.', accent: 'yellow' },
  { id: 'create', title: 'Create', line: 'Build it!', accent: 'green' },
  { id: 'improve', title: 'Improve', line: 'Test it. Make it better.', accent: 'blue' },
] as const;
