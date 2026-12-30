export const competitionPath = '/freedom-competition/';
export const competitionPoster = '/images/competition/group-dance.webp?v=20261230c';
export const competitionTitle = 'Inter-College Group Dance Competition';

export const hackathon = {
  path: '/hackathon-competition/',
  poster: '/images/competition/inter-college-hackathon.webp?v=20261230c',
  title: 'Inter-College Hackathon Competition',
  date: 'February 11–12, 2027',
  action: 'Register now',
  category: 'Technical',
  badgeLabel: '11–12 Feb 2027',
  institutionLabel: 'THE WOC Inter-College Championship',
  summary: 'Two-day inter-college team hackathon across AI & Automation, EdTech, Digital Health, Green Tech, and Open Innovation.',
  venueLabel: '5 Innovation Themes',
};

export const hackathonThemes = [
  'AI & Automation',
  'EdTech & Accessibility',
  'Digital Health',
  'Sustainability & Green Tech',
  'Open Innovation',
];

export const volleyball = {
  path: '/volleyball-tournament/',
  poster: '/images/competition/volleyball-tournament.webp?v=20261230c',
  width: 1199,
  height: 1312,
  title: 'Inter-College Volleyball Tournament',
  date: 'An Inter-College Sports Championship · Coming Soon',
  action: 'Coming Soon · View Details',
  category: 'Sports',
  badgeLabel: 'Coming Soon',
  institutionLabel: 'THE WOC Sports Championship',
  summary: 'Men’s & Women’s categories competing in League Format & Knockout Matches for cash prizes, trophies & medals.',
  venueLabel: 'League & Knockout',
};

export const kabaddi = {
  path: '/kabaddi-tournament/',
  poster: '/images/competition/kabaddi-tournament.webp?v=20261230c',
  width: 1199,
  height: 1312,
  title: 'Inter-College Kabaddi Tournament',
  date: 'An Inter-College Sports Championship · Coming Soon',
  action: 'Coming Soon · View Details',
  category: 'Sports',
  badgeLabel: 'Coming Soon',
  institutionLabel: 'THE WOC Sports Championship',
  summary: 'Men’s & Women’s inter-college Kabaddi squads competing in League Format & Knockout Matches for cash prizes, trophies & medals.',
  venueLabel: 'League & Knockout',
};

export const featuredCompetitions = [
  {
    path: competitionPath,
    poster: competitionPoster,
    width: 1199,
    height: 1312,
    title: competitionTitle,
    date: 'International Women’s Day · March 2027',
    action: 'Register now',
    category: 'Cultural',
    badgeLabel: 'March 2027',
    institutionLabel: 'THE WOC Cultural Championship',
    summary: 'Group Dance Only inter-college championship across Horror, Romantic, Historical, and Freedom themes.',
    venueLabel: 'Group Dance Teams',
  },
  {
    ...hackathon,
    width: 1199,
    height: 1312,
  },
  volleyball,
  kabaddi,
];
