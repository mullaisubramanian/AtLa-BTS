import { CHARACTERS } from '../illustrations/primitives';

export const CAREER_TRACKS = {
  exec: {
    title: "A working professional's road",
    shirt: CHARACTERS.ME.shirt,
    lab: ['Without upskilling', 'With the AtLa layer'],
    c: [
      ['Joins as an executive', 'Year 1'],
      ['Senior executive', 'Year 4'],
      ['AI changes the job', 'Year 6 · the fork'],
    ],
    s: [
      ['Tasks get automated', 'Tools do half the work'],
      ['Juniors with AI move up', 'The promotion goes to them'],
      ['Pay stuck. Role at risk.', 'Same desk, smaller future'],
    ],
    g: [
      ['Executive Studio', 'AI + domain skills, 2 days a week'],
      ['Leads the AI rollout', 'Delivers what the team could not'],
      ['Promoted, or a better offer', 'Bigger role, better company'],
    ],
    res: {
      g: 'With AtLa: promoted, or a better role somewhere bigger.',
      s: 'Without upskilling: same desk, smaller future.',
    },
    det: [
      {
        heading: "Who it's for",
        html: 'Working professionals who want the <b>next role</b>, not seven more years of the same one.',
      },
      {
        heading: 'How it works',
        html: '<b>6 months · 2 days a week.</b> Real company problem statements in HR, Marketing, Operations and Finance, with AI tools built into every track.',
      },
      {
        heading: 'What you walk out with',
        html: 'A certificate, a portfolio of solved business problems, and <b>introductions to hiring companies.</b>',
      },
    ],
    chips: null,
  },
  fresh: {
    title: "A fresher's road",
    shirt: CHARACTERS.FR.shirt,
    lab: ['Without skills', 'With the AtLa layer'],
    c: [
      ['Graduates (UG / PG)', 'Degree in hand'],
      ['Applies everywhere', '87 applications sent'],
      ['"Any experience?"', 'Asked in every interview'],
    ],
    s: [
      ['Two more years: an MBA', 'And lakhs in fees'],
      ['Still no experience', 'Same question, older candidate'],
      ['Settles for a low-paying job', 'Career on hold'],
    ],
    g: [
      ['Fresher Studio', 'Skilled across one full sector'],
      ['Simulations + live projects', 'Real work, real portfolio'],
      ['Hired from the Studio', 'Job-ready from day one'],
    ],
    res: {
      g: 'With AtLa: hired on proof of work.',
      s: 'Without skills: two years and lakhs later, still asked for experience.',
    },
    det: [
      {
        heading: "Who it's for",
        html: 'UG and PG graduates, and MBA students, who want a job <b>without spending two years and lakhs</b> to get one.',
      },
      {
        heading: 'How it works',
        html: '<b>6 months.</b> Pick a sector and get skilled across all of it. Then simulations, then live projects inside AtLa teams.',
      },
      {
        heading: 'What you walk out with',
        html: 'Proof of work companies can see, and <b>recruitment drives</b> where companies hire from the Studio.',
      },
    ],
    chips: ['Marketing', 'Finance', 'HR', 'Business Analytics', 'Operations'],
  },
};

export const BUSINESS_AREAS = [
  'Sales',
  'Marketing',
  'AI adoption',
  'Automation',
  'New system rollout',
  'Something else',
];

export const BUSINESS_PROBLEMS = [
  {
    key: 'sales',
    t: "Sales isn't happening",
    a: 'Sales',
    team: ['Sales strategist', 'CRM specialist', 'AI automation engineer'],
    d: [
      'Find where deals are dying',
      'Set up a CRM and a follow-up system',
      'Automate lead follow-up with AI',
      'Weekly sales numbers on one dashboard',
    ],
  },
  {
    key: 'mkt',
    t: "Marketing isn't working",
    a: 'Marketing',
    team: ['Growth marketer', 'Content lead', 'Performance analyst'],
    d: [
      "Audit what's spent and what's working",
      'Rebuild the content and ad plan',
      'Track every rupee to a result',
    ],
  },
  {
    key: 'ai',
    t: 'We need AI in the business',
    a: 'AI adoption',
    team: ['AI consultant', 'Automation engineer', 'Trainer'],
    d: [
      'Map which work AI can take over',
      'Install and connect the right tools',
      'Train your team to use them daily',
    ],
  },
  {
    key: 'ops',
    t: 'Too much manual work',
    a: 'Automation',
    team: ['Process analyst', 'Automation engineer', 'Data analyst'],
    d: [
      'Map every manual step',
      'Automate the repeat work',
      'Dashboards instead of spreadsheets',
    ],
  },
  {
    key: 'sys',
    t: 'A new system to roll out',
    a: 'New system rollout',
    team: ['Project lead', 'Implementation specialist', 'Trainer'],
    d: [
      'Plan the rollout',
      'Set up the system and move your data',
      'Get your people actually using it',
    ],
  },
];

export const BUSINESS_TIMELINE = [
  {
    num: '1',
    when: 'Day 1',
    title: 'Post your problem',
    body: "Tell us what isn't working, in plain words.",
  },
  {
    num: '2',
    when: 'Within days',
    title: 'AtLa assembles the team',
    body: 'The right specialists for your problem, led by an experienced lead.',
  },
  {
    num: '3',
    when: 'The project',
    title: 'We work on it',
    body: 'Like your own department, on your goals, with regular updates.',
  },
  {
    num: '4',
    when: 'The result',
    title: 'Delivered and handed over',
    body: 'Measured results, and your people trained to keep it running.',
  },
];
