export const event = {
  name: 'Road to Legacy 3.0',
  titleLines: ['Road to', 'Legacy'],
  shortName: 'RTL',
  edition: '3.0',
  category: 'Technology & career guidance',
  tagline: 'Do You Speak Binary?',
  introduction: 'A technology and career guidance event connecting first-year undergraduates with the people shaping the IT industry.',
  primaryAction: 'View timeline',
  secondaryAction: 'Enter the Binary Lab',
  purpose: {
    label: 'Our purpose',
    heading: 'Find your direction in tech.',
    body: 'The choices you make in your first year can shape the rest of your university journey. Road to Legacy gives you space to explore what working in technology looks like, ask questions and build relationships that last beyond the event.',
  },
  audiences: [
    {
      label: 'First-year undergraduates',
      title: 'Explore what a career in tech could look like.',
      detail: 'Hear how IT professionals found their direction, build practical skills and meet students from other universities who are asking the same questions.',
    },
    {
      label: 'Industry leaders and mentors',
      title: 'Help students take their first steps.',
      detail: 'Share what you learned on your way into the industry, answer questions about working in IT and help emerging talent connect what they study with what they can do.',
    },
  ],
  collaboration: {
    prefix: 'Four campuses,',
    accent: 'one',
    suffix: 'community.',
    title: 'Four campuses, one community.',
    detail: 'A collaboration between the IEEE Student Branch of the University of Sri Jayewardenepura and students from the University of Colombo, the University of Moratuwa, and the University of Kelaniya.',
  },
  partnersTitle: 'Partners and collaborators',
  copyright: '© Road to Legacy 3.0',
  productionUrl: '',
  socials: [
    { id: 'instagram', label: 'Instagram', handle: '@itlegacy.team', url: 'https://www.instagram.com/itlegacy.team' },
    { id: 'facebook', label: 'Facebook', handle: 'ITlegacySL', url: 'https://web.facebook.com/ITlegacySL?_rdc=1&_rdr#' },
    { id: 'linkedin', label: 'LinkedIn', handle: 'it-legacy', url: 'https://www.linkedin.com/company/it-legacy/' },
    { id: 'whatsapp', label: 'WhatsApp', handle: 'Community group', url: 'https://chat.whatsapp.com/DpmeAHbJwSfHa6WPk45m1V' },
  ],
} as const;

export const navigation = [
  { id: 'home', label: 'Home' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'about', label: 'About' },
  { id: 'audience', label: 'Who it’s for' },
  { id: 'translator', label: 'Binary Lab' },
  { id: 'collaboration', label: 'Collaboration' },
  { id: 'partners', label: 'Partners' },
  { id: 'contact', label: 'Contact' },
] as const;

export const universities = [
  { abbreviation: 'USJ', name: 'University of Sri Jayewardenepura', role: 'IEEE Student Branch' },
  { abbreviation: 'UOC', name: 'University of Colombo', role: 'Student collaborators' },
  { abbreviation: 'UOM', name: 'University of Moratuwa', role: 'Student collaborators' },
  { abbreviation: 'UOK', name: 'University of Kelaniya', role: 'Student collaborators' },
] as const;

export const partners = [
  { slug: 'university-of-sri-jayewardenepura-ieee-student-branch', mark: 'IEEE USJ', name: 'University of Sri Jayewardenepura IEEE Student Branch' },
  { slug: 'ieee-young-professionals-sri-lanka', mark: 'IEEE YP', name: 'IEEE Young Professionals Sri Lanka' },
  { slug: 'ieee-foundation', mark: 'IEEE Foundation', name: 'IEEE Foundation' },
  { slug: 'studpro', mark: 'StudPro', name: 'StudPro' },
  { slug: 'ieee-students', mark: 'IEEE Students', name: 'IEEE Students' },
  { slug: 'university-of-kelaniya-ieee-student-branch', mark: 'IEEE UOK', name: 'University of Kelaniya IEEE Student Branch' },
  { slug: 'acm', mark: 'ACM', name: 'ACM' },
  { slug: 'cs', mark: 'CS', name: 'IEEE Computer Society' },
] as const;
