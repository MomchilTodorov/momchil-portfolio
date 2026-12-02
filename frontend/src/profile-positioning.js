export const appliedAiTitle = 'Applied AI Engineering';
export const ibmCertificate = {
  title: 'IBM RAG and Agentic AI Professional Certificate',
  url: 'https://www.coursera.org/professional-certificates/ibm-rag-and-agentic-ai',
};

export function homeTitle(profile) {
  return `${profile.name} — ${profile.role}, ${appliedAiTitle}`;
}

export function homeDescription(profile) {
  return `${profile.intro} My applied AI work includes tool calling, policy retrieval, and LLM evaluation.`;
}
