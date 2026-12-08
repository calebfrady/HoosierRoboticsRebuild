/**
 * Site-wide settings. Program and contact records live in src/content.
 * Values marked "confirm" come from the audited Canva site and need owner sign-off.
 */
export const site = {
  // confirm: approved organization name and wordmark
  name: 'Hoosier Robotics',
  shortName: 'Hoosier Robotics',
  tagline: 'K–12 STEM outreach with NSWC Crane',
  description:
    'STEM outreach for Indiana educators, students, and families: borrow classroom equipment, book an Engineer in Training field trip, join summer camp, enter the science fair or Engineering Design Challenge, and find internships.',
  locale: 'en-US',
  timeZone: 'America/Indiana/Indianapolis',
  email: {
    general: 'hoosierrobotics@gmail.com',
    fieldTrips: 'brandy.m.frady2.ctr@us.navy.mil',
  },
  social: {
    facebook: 'https://www.facebook.com/profile.php?id=100064603663073',
  },
  // confirm: existing copy says the newsletter reaches more than 400 educators and parents
  newsletterAudienceClaim: 'more than 400 educators and parents',
} as const;

export type NavItem = { label: string; href: string };

export const primaryNav: NavItem[] = [
  { label: 'Lending Library', href: '/lending-library' },
  { label: 'Field Trips', href: '/field-trips' },
  { label: 'Summer Camp', href: '/summer-camp' },
  { label: 'Science Fair', href: '/science-fair' },
  { label: 'Design Challenge', href: '/design-challenge' },
  { label: 'Newsletter', href: '/newsletter' },
  { label: 'Internships', href: '/internships' },
  { label: 'Contact', href: '/contact' },
];

export const audienceGroups = [
  { id: 'educators', title: 'For educators', lead: 'Bring hands-on engineering into your classroom.' },
  { id: 'students-families', title: 'For students and families', lead: 'Camps, competitions, and career experiences.' },
  { id: 'stay-informed', title: 'Stay informed', lead: 'News, dates, and the people behind the program.' },
] as const;
