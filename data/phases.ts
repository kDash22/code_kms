type Phase = {
  id: string;
  label: string;
  status: 'Closed' | 'Upcoming' | 'Open';
  date: string;
  detail: string;
  url?: string;
};

export const phases: readonly Phase[] = [
  {
    id: 'committee',
    label: 'Organizing Committee applications',
    status: 'Closed',
    date: 'TBA',
    detail: 'Applications to join the student team organizing Road to Legacy 3.0 have closed.',
  },
  {
    id: 'delegates',
    label: 'Delegate registration',
    status: 'Upcoming',
    date: 'TBA',
    detail: 'First-year undergraduates will be able to register to take part in Road to Legacy 3.0.',
  },
  {
    id: 'workshops',
    label: 'Skill-building workshops',
    status: 'Upcoming',
    date: 'TBA',
    detail: 'Build practical skills, ask questions and get a clearer picture of the paths available in IT.',
  },
  {
    id: 'summit',
    label: 'Road to Legacy 3.0 Summit',
    status: 'Upcoming',
    date: 'TBA',
    detail: 'Connect with students and industry professionals through conversations about careers in technology.',
  },
];

export const featuredPhase = phases.find(({ status }) => status === 'Open') ??
  phases.find(({ status }) => status === 'Upcoming') ?? phases[0];
