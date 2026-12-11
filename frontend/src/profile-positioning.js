export const appliedAiTitle = 'Applied AI Engineering';

export function homeTitle(profile) {
  return `${profile.name} — ${profile.role}, ${appliedAiTitle}`;
}

export function homeDescription(profile) {
  return `${profile.intro} My applied AI work includes tool calling, policy retrieval, and LLM evaluation.`;
}
