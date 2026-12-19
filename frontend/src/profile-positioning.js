export function homeTitle(profile) {
  return `${profile.name} — ${profile.role.replace(/\bdeveloper\b/i, 'Developer')}`;
}

export function homeDescription(profile) {
  return `${profile.name} is a ${profile.role} in ${profile.location}, building custom themes, plugins and online stores.`;
}
