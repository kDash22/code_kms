export const careerPaths = [
  {
    interest: 'Build interfaces',
    path: 'Frontend development',
    firstStep: 'Build a one-page site with a keyboard-friendly menu and a layout that works on a phone.',
    question: 'What do you look for when reviewing a beginner’s first web project?',
  },
  {
    interest: 'Find patterns',
    path: 'Data analytics',
    firstStep: 'Pick a small public dataset, chart one trend, and explain what the chart can and can’t tell you.',
    question: 'How do you decide whether a pattern in the data is worth investigating?',
  },
  {
    interest: 'Find what breaks',
    path: 'Software quality',
    firstStep: 'Test a calculator with everyday inputs, edge cases, and invalid values. Write down one reproducible bug.',
    question: 'How does your team decide what to test before a release?',
  },
] as const;

export const bitChallenges = [
  { from: 'R', to: 'S' },
  { from: '1', to: '9' },
  { from: 'A', to: 'C' },
] as const;
