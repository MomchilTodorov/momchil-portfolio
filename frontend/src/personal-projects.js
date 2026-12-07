const catalogCopilot = {
  id: 'catalog-copilot',
  slug: 'catalog-copilot',
  path: '/work/catalog-copilot/',
  title: 'Catalog Copilot',
  summary: 'A multimodal product recommender with benchmarked retrieval, LangGraph orchestration, and tools exposed through MCP.',
  categoryLabel: 'Applied AI / Multimodal retrieval / Agent workflows',
  categories: ['ai', 'integrations'],
  visual: 'catalog-copilot',
  image: '/assets/work/catalog-copilot/cover.png',
  kind: 'personal',
  clientUrl: 'https://catalog-copilot.onrender.com/',
  sourceUrl: 'https://github.com/MomchilTodorov/catalog-copilot',
  stack: ['Python', 'Gemini', 'LangGraph', 'CrewAI', 'MCP', 'Gradio'],
  contentHTML: [
    '<h2>Search and compare products</h2>',
    '<p>I built Catalog Copilot as an independent project inspired by the IBM RAG and Agentic AI capstone. It turns unstructured listings into validated product records, indexes text and images, and lets you search 103 sample products or ask an agent to compare the results.</p>',
    '<p>Try searching for noise-cancelling headphones for flights under $400.</p>',
    '<h2>Follow an agent run</h2>',
    '<p>In the Agent tab, select the graph engine and ask “Compare the Sony WH-1000XM5 with the Bose QuietComfort SE for commuting.” The Tool trace shows which route the agent chose, what it called, and which products it cited.</p>',
    '<figure class="catalog-tool-trace" aria-labelledby="catalog-trace-caption">',
    '<figcaption id="catalog-trace-caption">Example trace from the headphone comparison</figcaption>',
    '<ol>',
    '<li><strong>Route.</strong> LangGraph chose the <code>compare</code> workflow.</li>',
    '<li><strong>Tools.</strong> It called <code>search_catalog</code> for each model, then passed both products to <code>compare_products</code>.</li>',
    '<li><strong>Evidence.</strong> The trace cited the Sony WH-1000XM5 and Bose QuietComfort SE records.</li>',
    '</ol>',
    '</figure>',
    '<p>In one evaluation run, the first answer included an unsupported $100 price difference. The price check flagged it and sent the draft back for one repair. The final answer compared battery life and noise cancellation and dropped the price claim.</p>',
    '<h2>Why I chose dense search</h2>',
    '<p>I evaluated three retrieval methods on 58 labelled queries. Gemini embeddings retrieved 92.4% of the labelled relevant products within the top five results, compared with 79.2% for BM25 and 87.5% for hybrid search. I kept dense retrieval as the default for this catalog. <a href="https://github.com/MomchilTodorov/catalog-copilot/blob/main/docs/eval-report.md" target="_blank" rel="noopener noreferrer">Read the evaluation report</a>.</p>',
    '<h2>Agent workflows and MCP</h2>',
    '<p>I compared a single agent, a LangGraph workflow, and a CrewAI crew on the same ten tasks. LangGraph grounded all ten answers in tool results and used a median of 1,369 tokens per question in that run. I also built an MCP server and host so the agent can discover and call the catalog tools over a defined interface.</p>',
  ].join(''),
};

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

const personalProjects = [catalogCopilot, storeAssistant];
const personalSlugs = new Set(personalProjects.map(project => project.slug));

export function includePersonalProjects(data) {
  return {
    ...data,
    projects: [...personalProjects, ...data.projects.filter(project => !personalSlugs.has(project.slug))],
  };
}
