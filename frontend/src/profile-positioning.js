export const portfolioHeadline = 'Software & Web Developer · Applied AI';

export function homeTitle(profile) {
  return `${profile.name} — ${portfolioHeadline}`;
}

export function homeDescription(profile) {
  return `${profile.name} is a ${profile.role} in ${profile.location}, building custom themes, plugins and online stores. Independent AI work includes agent workflows and evaluation.`;
}
