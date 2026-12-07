function ProjectArt({visual}) {
if (visual === 'catalog-copilot') return (
  <div className="project-art art-ai-store" aria-hidden="true">
    <div className="art-top"><span>Catalog Copilot</span></div>
    <div className="ai-store-example">
      <div className="ai-store-answer"><strong>92.4% Recall@5</strong><span>Dense retrieval on 58 labelled queries</span></div>
    </div>
  </div>
);
if (visual === 'ai-store-assistant') return (
  <div className="project-art art-ai-store" aria-hidden="true">
    <div className="art-top"><span>AI Store Assistant</span></div>
    <div className="ai-store-example">
      <div className="ai-store-question">Is the wireless mouse in stock?</div>
      <div className="ai-store-answer">
        <strong>15 available</strong>
        <span>Source: sample catalog</span>
      </div>
    </div>
    <div className="art-bottom"><span>GEMINI · FASTAPI · REACT</span><span className="art-arrow">↗</span></div>
  </div>
);
if (visual === 'ligre') return (<div className="project-art art-ligre" aria-hidden="true"><div className="art-top"><span>LIGRE</span><span>01 / COMMERCE LOGIC</span></div><div className="ligre-flow"><div className="flow-node node-partner"><span>01</span>PARTNER</div><div className="flow-path"></div><div className="flow-node node-order"><span>02</span>ORDER</div><div className="flow-path"></div><div className="flow-node node-commission"><span>03</span>COMMISSION</div></div><div className="art-bottom"><span>B2B & AFFILIATE WORKFLOWS</span><span className="art-arrow">↗</span></div></div>);
if (visual === 'walhalla') return (<div className="project-art art-walhalla" aria-hidden="true"><div className="art-top"><span>Walhalla<br /><em>Weine.</em></span><span>02 / CONNECTED SYSTEMS</span></div><div className="erp-visual"><div className="erp-node">VinX ERP</div><div className="erp-connection"><span>PRODUCTS · STOCK · PRICES</span><div className="erp-line">↔</div><span>SCHEDULED SYNCHRONIZATION</span></div><div className="erp-node erp-woo">Woo<span>Commerce</span></div></div><div className="art-bottom"><span>ONE CONNECTED PRODUCT CATALOG</span><span className="art-arrow">↗</span></div></div>);
if (visual === 'elfbar') return (<div className="project-art art-elfbar" aria-hidden="true"><div className="art-top"><span>ELFBAR<span className="brand-period">.</span>de</span><span>03 / CUSTOM FUNCTIONALITY</span></div><div className="config-visual"><div className="config-main"><span className="config-symbol">{'{ }'}</span><strong>Configuration.<br />With logic.</strong></div><div className="config-rows"><span>Product configurator <i>↗</i></span><span>Business rules <i>↗</i></span><span>Third-party integrations <i>↗</i></span></div></div><div className="art-bottom"><span>TAILORED WOOCOMMERCE DEVELOPMENT</span><span className="art-arrow">↗</span></div></div>);
if (visual === 'tzn') return (<div className="project-art art-tzn" aria-hidden="true"><div className="art-top"><span>tzn<span className="tzn-dot">.</span></span><span>04 / DESIGN TO DEVELOPMENT</span></div><div className="tzn-visual"><div className="tzn-layout"><div className="tzn-layout-nav"><b>tzn.</b><span>— &nbsp; — &nbsp; —</span></div><div className="tzn-layout-body"><span>DESIGN HANDOFF → RESPONSIVE BUILD</span><strong>Ideas.<br />In motion<span>.</span></strong><div className="tzn-layout-pills"><span>AJAX</span><span>GSAP</span><span>GA4</span></div></div></div><span className="tzn-grid-mark">+</span></div><div className="art-bottom"><span>INTERACTIVE WORDPRESS DEVELOPMENT</span><span className="art-arrow">↗</span></div></div>);
if (visual === 'ptm') return (
  <div className="project-art art-ptm" aria-hidden="true">
    <div className="art-top"><span>PTM Mechatronics</span></div>
    <div className="ligre-flow">
      <div className="flow-node">Requirements</div>
      <div className="flow-path"/>
      <div className="flow-node">Component match</div>
      <div className="flow-path"/>
      <div className="flow-node">Product bundle</div>
    </div>
  </div>
);
return <div className="project-art art-ligre" aria-hidden="true"><div className="art-top"><span>Selected work</span></div></div>;
}

export default ProjectArt;
