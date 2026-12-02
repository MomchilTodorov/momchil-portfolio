const storeAssistant = {
  id: 'ai-store-assistant',
  slug: 'ai-store-assistant',
  path: '/work/ai-store-assistant/',
  title: 'AI Store Assistant',
  summary: 'A Gemini-powered shopping assistant with catalog lookups, policy retrieval, and an evaluation suite that checks answers against tool results.',
  categoryLabel: 'Applied AI / Tool calling / Evaluation',
  categories: ['ai', 'integrations'],
  visual: 'ai-store-assistant',
  image: '/assets/work/ai-store-assistant/cover.png',
  kind: 'personal',
  clientUrl: 'https://ai-project-starter.onrender.com/',
  sourceUrl: 'https://github.com/MomchilTodorov/ai-project-starter',
  stack: ['Python', 'FastAPI', 'Gemini', 'React', 'SQLite', 'Docker'],
  contentHTML: [
    '<h2>One question, two sources</h2>',
    '<p>Ask whether product 123 is in stock and whether you can return it. Gemini can check the catalog and look up the returns policy in the same reply. The chat can show the catalog facts and the policy passage returned by those tools.</p>',
    '<h2>How I built it</h2>',
    '<p>I built a FastAPI backend and a React interface that streams replies. Simple price questions go directly to the catalog. For broader questions, Gemini can call the catalog and policy tools. The app comes with sample data and can also read public product data from a WooCommerce test store.</p>',
    '<h2>How I tested it</h2>',
    '<p>I built a 20-scenario evaluation suite that checks both answer text and recorded tool results. The cases cover prices, stock, policies, and missing information. Offline tests simulate upstream failures. If Gemini can’t answer a policy question, the app can show the retrieved passage in its place.</p>',
  ].join(''),
};

export function includePersonalProjects(data) {
  return {
    ...data,
    projects: [storeAssistant, ...data.projects.filter(project => project.slug !== storeAssistant.slug)],
  };
}
