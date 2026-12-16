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
  demoSleepsWhenIdle: true,
  sourceUrl: 'https://github.com/MomchilTodorov/catalog-copilot',
  demoPrompts: [
    {label: 'Search tab', text: 'Noise-cancelling headphones for flights under $400'},
    {label: 'Agent tab, graph engine', text: 'Compare the Sony WH-1000XM5 with the Bose QuietComfort SE for commuting.'},
  ],
  stack: ['Python', 'Gemini', 'LangGraph', 'CrewAI', 'MCP', 'Gradio', 'TypeScript', 'n8n'],
  contentHTML: [
    '<h2>Search and compare products</h2>',
    '<p>I built Catalog Copilot as an independent project inspired by the IBM RAG and Agentic AI capstone. It turns unstructured listings into validated product records, indexes text and images, and lets you search 103 sample products or ask an agent to compare the results.</p>',
    '<h2>Follow an agent run</h2>',
    '<p>Use the comparison prompt above and open the Tool trace to see which route the agent chose, what it called, and which products it cited.</p>',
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
    '<table class="catalog-benchmark">',
    '<caption>58 labelled queries across 103 sample products</caption>',
    '<thead><tr><th scope="col">Search method</th><th scope="col">Recall@5</th></tr></thead>',
    '<tbody>',
    '<tr><th scope="row">Gemini embeddings</th><td><strong>92.4%</strong></td></tr>',
    '<tr><th scope="row">Hybrid search</th><td>87.5%</td></tr>',
    '<tr><th scope="row">BM25 keyword search</th><td>79.2%</td></tr>',
    '</tbody>',
    '</table>',
    '<p>For each query, Recall@5 measures the share of expected products found in the first five results. The table shows the average across all 58 queries.</p>',
    '<p>Embeddings scored 13.2 percentage points above BM25, so I made them the default. I wrote the queries and labels for this sample catalog. The results describe retrieval on that dataset. <a href="https://github.com/MomchilTodorov/catalog-copilot/blob/main/docs/eval-report.md" target="_blank" rel="noopener noreferrer">Read the evaluation report</a>.</p>',
    '<h2>Agent workflows and MCP</h2>',
    '<p>I compared a single agent, a LangGraph workflow, and a CrewAI crew on the same ten tasks. LangGraph grounded all ten answers in tool results and used a median of 1,369 tokens per question in that run. I also built an MCP server and host so the agent can discover and call the catalog tools over a defined interface.</p>',
    '<h2>n8n integration</h2>',
    '<p>I built a custom TypeScript node so n8n workflows can search the catalog, look up and compare products, and list categories through the Catalog Copilot REST API. The API and the MCP server use the same catalog tools. <a href="https://github.com/MomchilTodorov/n8n-nodes-catalog-copilot" target="_blank" rel="noopener noreferrer">View the n8n node source</a>.</p>',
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
  demoSleepsWhenIdle: true,
  sourceUrl: 'https://github.com/MomchilTodorov/ai-project-starter',
  demoPrompts: [
    {label: 'Catalog lookup in chat', text: 'What’s the price of product 123?'},
    {label: 'Stock and returns in chat', text: 'Is product 123 in stock, and can I return it if I don’t use it?'},
  ],
  stack: ['Python', 'FastAPI', 'Gemini', 'React', 'SQLite', 'Docker'],
  contentHTML: [
    '<h2>One question, two sources</h2>',
    '<p>Gemini can check the catalog and look up the returns policy in the same reply. The chat can show the catalog facts and the policy passage returned by those tools.</p>',
    '<h2>How I built it</h2>',
    '<p>I built a FastAPI backend and a React interface that streams replies. Simple price questions go directly to the catalog. For broader questions, Gemini can call the catalog and policy tools. The app comes with sample data and can also read public product data from a WooCommerce test store.</p>',
    '<h2>How I tested it</h2>',
    '<p>I built a 20-scenario evaluation suite that checks both answer text and recorded tool results. The cases cover prices, stock, policies, and missing information. Offline tests simulate upstream failures. If Gemini can’t answer a policy question, the app can show the retrieved passage in its place.</p>',
  ].join(''),
};

const personalProjects = [catalogCopilot, storeAssistant];
const personalSlugs = new Set(personalProjects.map(project => project.slug));

export function includePersonalProjects(data) {
  const publishedProjects = data.projects.filter(project => !personalSlugs.has(project.slug));
  const wooCommerceProjects = publishedProjects.filter(project => project.categories.includes('woocommerce'));
  const otherProjects = publishedProjects.filter(project => !project.categories.includes('woocommerce'));

  return {
    ...data,
    projects: [...wooCommerceProjects, ...otherProjects, ...personalProjects],
  };
}
