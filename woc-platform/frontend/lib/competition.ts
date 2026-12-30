export const competitionPath = '/freedom-competition/';
export const competitionPoster = '/images/competition/group-dance.jpg';
export const competitionTitle = 'Inter-College Group Dance Competition';

export const hackathon = {
  path: '/hackathon-competition/',
  poster: '/images/competition/inter-college-hackathon.jpg',
  title: 'Inter-College Hackathon Competition',
  date: 'February 11–12, 2027',
  action: 'Register now',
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
  poster: '/images/competition/volleyball-tournament.jpg?v=20261230',
  width: 1199,
  height: 1312,
  title: 'Inter-College Volleyball Tournament',
  date: 'An Inter-College Sports Championship · Coming Soon',
  action: 'Coming Soon · View Details',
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
  },
  {
    ...hackathon,
    width: 1199,
    height: 1312,
  },
  volleyball,
];
