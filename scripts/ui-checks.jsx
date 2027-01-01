import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {orderProjects} from '../frontend/src/project-order.js';

export async function checkUI({initialData,html,fetchPortfolio,refreshedSummary='CMS EDIT IN REACT'}){
  const dom=new JSDOM(`<html><head><meta name="description"><meta property="og:title"><meta property="og:description"><meta name="portfolio-origin" content="https://portfolio.example"></head><body><div id="root">${html}</div></body></html>`,{url:'http://portfolio.test/',pretendToBeVisual:true});
  const originals={};
  for(const key of ['window','document','navigator','HTMLElement','MouseEvent','PopStateEvent','requestAnimationFrame','cancelAnimationFrame']){
    originals[key]=Object.getOwnPropertyDescriptor(globalThis,key);
    const value=key==='requestAnimationFrame'||key==='cancelAnimationFrame'?dom.window[key].bind(dom.window):dom.window[key];
    Object.defineProperty(globalThis,key,{value,configurable:true,writable:true});
  }
  dom.window.scrollTo=()=>{};
  dom.window.HTMLMediaElement.prototype.play=()=>Promise.resolve();
  const motionPreference=new dom.window.EventTarget();
  motionPreference.matches=false;
  dom.window.matchMedia=()=>motionPreference;
  const dialogPrototype = dom.window.HTMLDialogElement.prototype;
  dialogPrototype.showModal ??= function() { this.open = true; };
  dialogPrototype.close ??= function() {
    this.open = false;
    this.dispatchEvent(new dom.window.Event('close'));
  };
  let scrollTarget;
  dom.window.HTMLElement.prototype.scrollIntoView=function(){scrollTarget=this.id;};
  const originalFetch=globalThis.fetch;
  let requests=0;
  let fail=false;
  const pending=[];
  globalThis.fetch=(_url,{signal}={})=>{
    requests++;
    const task=fail?Promise.resolve({ok:false,status:503,json:async()=>({})}):fetchPortfolio().then(data=>({ok:true,status:200,json:async()=>data}));
    pending.push(task);
    if(signal?.aborted)return Promise.reject(new DOMException('Aborted','AbortError'));
    return task;
  };
  const {act}=await import('react');
  const {hydrateRoot}=await import('react-dom/client');
  const {BrowserRouter}=await import('react-router-dom');
  const {PortfolioProvider}=await import('../frontend/src/context.jsx');
  const {default:App}=await import('../frontend/src/App.jsx');
  globalThis.IS_REACT_ACT_ENVIRONMENT=true;
  const errors=[];
  let reactRoot;
  const application=(data,key='normal')=><BrowserRouter><PortfolioProvider key={key} initialData={data}><App/></PortfolioProvider></BrowserRouter>;
  async function settle(){await act(async()=>{await Promise.all(pending.splice(0));});}
  const click=async (element,detail=0)=>{assert.ok(element,'Expected a clickable element.');await act(async()=>element.dispatchEvent(new dom.window.MouseEvent('click',{bubbles:true,cancelable:true,button:0,detail})));await settle();};
  async function pressEscape(target) {
    await act(async()=>target.dispatchEvent(new dom.window.KeyboardEvent('keydown',{
      key:'Escape',bubbles:true,cancelable:true,
    })));
    await settle();
  }
  const {projects}=orderProjects(initialData);
  const projectCount=projects.length;
  const featuredProject=projects[0];
  const ptm=projects.find(project=>project.slug==='ptm');
  const tzn=projects.find(project=>project.slug==='tzn');
  const lastProject=projects.at(-1);
  try{
    await act(async()=>{reactRoot=hydrateRoot(document.getElementById('root'),application(initialData),{onRecoverableError:error=>errors.push(error.message)});});
    await settle();
    assert.equal(document.querySelectorAll('.project-card').length,projectCount);
    assert.equal(document.querySelectorAll('.gallery-slide').length,projectCount);
    assert.deepEqual(
      [...document.querySelectorAll('.project-card a')].map(link=>link.getAttribute('href')),
      ['ligre','walhalla','elfbar','ptm','tzn','catalog-copilot','ai-store-assistant'].map(slug=>`/work/${slug}/`),
      'The project index must show the WooCommerce case studies first.',
    );
    assert.ok(requests>0,'The standalone React app must fetch WordPress data.');
    assert.ok(document.body.textContent.includes(refreshedSummary),'React must display the updated API content.');
    assert.equal(document.querySelector('.showcase-identity p').textContent,'Software & Web Developer · Applied AI');
    assert.equal(document.querySelector('.about-details strong').textContent,initialData.profile.role);
    assert.equal(document.querySelector('.showcase-header a'),null);
    assert.equal(document.querySelector('.about-links a[download]').getAttribute('href'),'/assets/momchil-todorov-cv.pdf');
    assert.equal(errors.length,0,'React hydration must match the prerendered HTML.');
    assert.notEqual(document.activeElement,document.getElementById('main'),'Initial hydration must preserve the current focus.');
    const currentProject=()=>document.querySelector('.gallery-current').textContent;
    const galleryButton=label=>document.querySelector(`.gallery-controls button[aria-label="${label} project"]`);
    assert.equal(currentProject(),featuredProject.title);
    const galleryCover=document.querySelector('.gallery-slide[data-position="0"] .project-cover img');
    assert.ok(galleryCover,'The featured project needs an image for the projected hover.');
    assert.equal(galleryCover.getAttribute('src'),featuredProject.image || '/assets/work/ligre/homepage-walkthrough-poster.webp');
    await click(galleryButton('Previous'));
    await click(galleryButton('Previous'));
    assert.equal(currentProject(),'Catalog Copilot');
    await click(document.querySelector('.gallery-current'));
    assert.equal(window.location.pathname,'/work/catalog-copilot/');
    assert.equal(document.querySelector('link[rel="canonical"]').href,'https://portfolio.example/work/catalog-copilot/');
    assert.equal(document.querySelector('meta[property="og:image"]').content,
      'https://portfolio.example/assets/work/catalog-copilot/cover.png');
    assert.equal(document.querySelector('.case-agency').textContent,'Personal project');
    assert.ok(document.querySelector('.case-project-links a[href="https://catalog-copilot.onrender.com/"]'));
    assert.ok(document.querySelector('.case-body a[href="https://github.com/MomchilTodorov/n8n-nodes-catalog-copilot"]'));
    const promptButtons=document.querySelectorAll('.demo-prompts button');
    const promptTexts=document.querySelectorAll('.demo-prompt-list li p');
    assert.equal(promptButtons.length,2);
    let copiedPrompt;
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{copiedPrompt=text;}}});
    await click(promptButtons[0]);
    assert.equal(copiedPrompt,promptTexts[0].textContent);
    navigator.clipboard.writeText=async()=>{throw new Error('Clipboard access denied');};
    await click(promptButtons[1]);
    assert.equal(window.getSelection().toString(),promptTexts[1].textContent);
    assert.equal(document.activeElement,promptTexts[1]);
    assert.match(document.querySelector('.demo-copy-status').textContent,/Prompt selected/);
    await pressEscape(document.activeElement);
    await click(galleryButton('Previous'));
    await click(galleryButton('Previous'));
    assert.equal(currentProject(),ptm.title);
    await click(document.querySelector('.gallery-current'));
    assert.equal(window.location.pathname,ptm.path);
    assert.equal(document.querySelector('.case-agency').textContent,'Agency: tzn digital ventures');
    assert.ok(document.querySelector(`.case-header a[href="${ptm.clientUrl}"]`));
    assert.equal(document.querySelector('.case-project-links'),null,'Agency case studies do not show demo or source links.');
    assert.equal(document.querySelector('.demo-prompts'),null);
    assert.equal(document.querySelector('meta[property="og:image"]'),null);
    assert.ok(document.querySelector('.case-body').textContent.length>100);
    await pressEscape(document.activeElement);
    assert.equal(window.location.pathname,'/','Escape must close a project preview.');
    assert.equal(currentProject(),ptm.title);
    await pressEscape(document.activeElement);
    assert.equal(currentProject(),ptm.title,'Escape on the gallery preserves the current slide.');
    await click(galleryButton('Next'));
    assert.equal(currentProject(),tzn.title);
    await click(document.querySelector('.gallery-current'));
    assert.equal(window.location.pathname,tzn.path);
    assert.equal(document.querySelector('.case-agency').textContent,'Agency: tzn digital ventures');
    assert.ok(document.querySelector('.case-body').textContent.length>100);
    await act(async()=>{
      await new Promise(resolve=>{
        window.addEventListener('popstate',resolve,{once:true});
        window.history.back();
      });
    });
    assert.equal(window.location.pathname,'/');
    assert.equal(currentProject(),tzn.title,'Browser Back must restore the gallery selection.');
    await act(async()=>document.querySelector('.gallery-current').dispatchEvent(
      new dom.window.KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true,cancelable:true}),
    ));
    assert.equal(currentProject(),ptm.title);
    await click(galleryButton('Next'));
    assert.equal(currentProject(),tzn.title);
    await click(document.querySelector('.gallery-current'));
    assert.equal(window.location.pathname,tzn.path);
    await pressEscape(document.activeElement);
    assert.equal(currentProject(),tzn.title);
    await click(galleryButton('Next'));
    await click(galleryButton('Next'));
    await click(galleryButton('Next'));
    assert.equal(currentProject(),featuredProject.title);
    await click(document.querySelector('.gallery-slide[data-position="-1"]'));
    assert.equal(window.location.pathname,lastProject.path,'An off-center card must open its own case study.');
    assert.ok(document.querySelector('.case-project-links a[href="https://ai-project-starter.onrender.com/"]'));
    await click(document.querySelector('.back-link'));
    assert.equal(currentProject(),lastProject.title);
    await click(document.querySelector('.showcase-about'));
    assert.equal(document.querySelector('.about-dialog').open,true);
    assert.doesNotMatch(document.querySelector('.about-content').textContent, /Completed the IBM RAG and Agentic AI Professional Certificate/);
    assert.equal(document.querySelector('.about-bar button').getAttribute('aria-keyshortcuts'),'Escape');
    const copiedEmails=[];
    let finishCopy;
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:email=>{
      copiedEmails.push(email);
      return new Promise(resolve=>{finishCopy=resolve;});
    }}});
    const copyButton=document.querySelector('.copy-email');
    await click(copyButton);
    assert.equal(copyButton.disabled,true,'Copy email must be disabled while the clipboard request is pending.');
    assert.equal(copyButton.getAttribute('aria-busy'),'true');
    assert.equal(copyButton.textContent,'Copying email…');
    await click(copyButton);
    assert.deepEqual(copiedEmails,[initialData.profile.email],'A pending clipboard request must not be duplicated.');
    await act(async()=>finishCopy());
    assert.equal(copyButton.disabled,false);
    assert.equal(copyButton.textContent,'Email copied');
    navigator.clipboard.writeText=async()=>{throw new Error('Clipboard access denied');};
    await click(copyButton);
    assert.equal(copyButton.disabled,false,'Clipboard failure must leave the button available for another attempt.');
    assert.equal(copyButton.textContent,'Select email to copy');
    assert.equal(window.getSelection().toString(),initialData.profile.email,'The fallback must select only the address.');
    assert.equal(document.activeElement,document.querySelector('.email-link'));
    assert.match(document.querySelector('.contact-panel [role="status"]').textContent,/Email address selected/);
    navigator.clipboard.writeText=async email=>{copiedEmails.push(email);};
    await click(copyButton);
    assert.equal(copyButton.textContent,'Email copied','Copying must recover after a clipboard failure.');
    await click([...document.querySelectorAll('.filter')].find(button=>button.textContent.startsWith('Front end')));
    assert.equal(document.querySelectorAll('.project-card').length,1);
    assert.ok(document.querySelector('.project-card').textContent.includes('tzn Digital'));
    await click([...document.querySelectorAll('.filter')].find(button=>button.textContent.startsWith('WooCommerce')));
    assert.deepEqual(
      [...document.querySelectorAll('.project-card h3')].map(title=>title.textContent),
      ['LIGRE Coffee Equipment','Walhalla Weine','Elfbar.de','PTM Mechatronics'],
    );
    await click([...document.querySelectorAll('.filter')].find(button=>button.textContent.startsWith('AI')));
    assert.deepEqual(
      [...document.querySelectorAll('.project-card h3')].map(title=>title.textContent),
      ['Catalog Copilot','AI Store Assistant'],
    );
    await click([...document.querySelectorAll('.filter')].find(button=>button.textContent.startsWith('All')));
    await click(document.querySelector(`.project-card a[href="${lastProject.path}"]`));
    assert.equal(window.location.pathname,lastProject.path);
    assert.equal(document.querySelector('h1').textContent,lastProject.title);
    assert.ok(document.title.includes(lastProject.title));
    assert.equal(document.activeElement,document.getElementById('main'),'A case study navigation must focus the new main content.');
    await click(document.querySelector('.back-link'));
    assert.equal(window.location.pathname,'/');
    assert.equal(document.querySelectorAll('.project-card').length,projectCount);
    assert.equal(currentProject(),lastProject.title,'Closing a case study must restore the selected slide.');
    assert.equal(document.querySelector('.about-dialog').open,false);
    assert.equal(document.activeElement,document.getElementById('main'),'Returning home must focus its main content.');
    const stage=document.querySelector('.gallery-stage');
    const centered=stage.querySelector('[data-position="0"]');
    const galleryProgress=document.querySelector('.gallery-progress');
    const readProgress=()=>Number(galleryProgress.style.getPropertyValue('--gallery-progress'));
    const startingProgress=readProgress();
    const pointer=(type,clientX,timeStamp,{pointerType='mouse',clientY=120}={})=>{
      const event=new dom.window.PointerEvent(type,{
        bubbles:true,button:0,clientX,clientY,pointerId:1,pointerType,isPrimary:true,
      });
      Object.defineProperty(event,'timeStamp',{value:timeStamp});
      return event;
    };
    const frame=()=>new Promise(resolve=>window.requestAnimationFrame(resolve));
    const finishTravel=()=>act(async()=>{
      let previousOffset;
      for(let i=0;i<90;i++){
        await frame();
        const offset=centered.style.getPropertyValue('--arc-x');
        if(offset===previousOffset&&!stage.hasAttribute('data-moving'))return;
        previousOffset=offset;
      }
      assert.fail('The carousel must settle and clear color separation.');
    });
    await act(async()=>{
      centered.dispatchEvent(pointer('pointermove',240,0));
      await frame();
    });
    assert.ok(Number.parseFloat(stage.style.getPropertyValue('--camera-yaw'))>0,'The camera must follow the pointer.');
    await act(async()=>{
      centered.dispatchEvent(pointer('pointerdown',260,10));
      stage.dispatchEvent(pointer('pointermove',190,100));
      await frame();
    });
    assert.equal(stage.dataset.dragging,'true');
    assert.ok(Number(centered.style.getPropertyValue('--arc-x'))<0,'The card must move while the pointer is held.');
    assert.ok(Number(stage.querySelector('[data-shift="red"]').getAttribute('dx'))>0,'Color separation must follow the direction of travel.');
    await act(async()=>stage.dispatchEvent(pointer('pointerup',190,145)));
    await click(centered,1);
    assert.equal(window.location.pathname,'/','Releasing a drag must not open a case study.');
    await finishTravel();
    const partialOffset=Number(centered.style.getPropertyValue('--arc-x'));
    assert.ok(partialOffset<-.46&&partialOffset>-.49,'A short mouse drag must settle at the expected offset.');
    assert.equal(currentProject(),lastProject.title,'The closest card must remain selected after a short drag.');
    assert.ok(readProgress()>startingProgress && readProgress()<startingProgress+1/projectCount,
      'A partial drag must advance progress by less than one card even when the selection stays the same.');
    await act(async()=>stage.dispatchEvent(new dom.window.WheelEvent('wheel',{bubbles:true,deltaX:100})));
    await finishTravel();
    const wheelOffset=Number(centered.style.getPropertyValue('--arc-x'));
    assert.ok(wheelOffset<-.65&&wheelOffset>-.95,'Wheel input must leave the carousel between cards.');
    assert.equal(currentProject(),featuredProject.title);
    await click(galleryButton('Previous'));
    assert.equal(currentProject(),lastProject.title);
    await act(frame);
    assert.equal(stage.hasAttribute('data-moving'),true);
    await act(async()=>{
      motionPreference.matches=true;
      motionPreference.dispatchEvent(new dom.window.Event('change'));
    });
    assert.equal(stage.hasAttribute('data-moving'),false,'Enabling reduced motion must end the color split immediately.');
    assert.equal(Number(centered.style.getPropertyValue('--arc-x')),0,'Enabling reduced motion must settle the active slide.');
    Object.defineProperty(stage,'clientWidth',{configurable:true,value:390});
    const beforeSwipe=readProgress();
    const touch={pointerType:'touch'};
    await act(async()=>{
      centered.dispatchEvent(pointer('pointerdown',270,200,touch));
      centered.dispatchEvent(pointer('pointermove',245,260,{...touch,clientY:148}));
      centered.dispatchEvent(pointer('lostpointercapture',245,265,{...touch,clientY:148}));
      stage.dispatchEvent(pointer('pointermove',158,300,{...touch,clientY:252}));
      stage.dispatchEvent(pointer('pointerup',158,310,{...touch,clientY:252}));
    });
    const swipeProgress=(readProgress()-beforeSwipe+1)%1;
    assert.ok(swipeProgress*projectCount>.96&&swipeProgress*projectCount<1.2,'A diagonal phone swipe must travel about one full slide.');
    await click(centered,1);
    assert.equal(window.location.pathname,'/','A touch swipe must not open a project.');
    await click(galleryButton('Previous'));
    assert.equal(currentProject(),lastProject.title,'The navigation can return to the initial project after a swipe.');
    delete stage.clientWidth;
    const focusedProject=document.querySelector('.gallery-current');
    focusedProject.focus();
    const anchorErrors=[];
    window.addEventListener('error',event=>anchorErrors.push(event.error));
    for(const hash of ['#%ZZ','#%77ork']){
      scrollTarget=undefined;
      await act(async()=>{window.history.pushState({},'',hash);window.dispatchEvent(new dom.window.PopStateEvent('popstate'));});
      await new Promise(resolve=>window.requestAnimationFrame(resolve));
    }
    assert.deepEqual(anchorErrors,[],'A malformed URL fragment must not throw.');
    assert.equal(scrollTarget,'work','An encoded URL fragment must still scroll to its target.');
    assert.equal(document.activeElement,focusedProject,'Section navigation must preserve keyboard focus on the same page.');
    const aboutDialog=document.querySelector('.about-dialog');
    for (const [hash, section] of [['#%63ontact','contact'],['#expertise','expertise'],['#about','about']]) {
      scrollTarget=undefined;
      await act(async()=>{
        window.history.pushState({},'',hash);
        window.dispatchEvent(new dom.window.PopStateEvent('popstate'));
      });
      await frame();
      assert.equal(aboutDialog.open,true,'A deep link to an About section must open the panel.');
      assert.equal(scrollTarget,section);
      assert.equal(document.activeElement,document.getElementById(`${section}-heading`),
        'The linked section heading must receive keyboard focus.');
    }
    await click(aboutDialog.querySelector('.about-bar button'));
    assert.equal(document.activeElement,document.querySelector('.showcase-about'));
    await click(galleryButton('Next'));
    assert.equal(currentProject(),featuredProject.title,'Advancing from the last slide must wrap to the first.');
    await click(document.querySelector('.gallery-slide[data-position="0"]'));
    assert.equal(window.location.pathname,'/work/ligre/');
    const caseCover=document.querySelector('.case-media img');
    assert.ok(caseCover,'LIGRE should initially show its project photo.');
    await act(async()=>caseCover.dispatchEvent(new dom.window.Event('error')));
    assert.ok(document.querySelector('.case-media .art-ligre'),'A failed project photo should fall back to the illustration.');
    assert.equal(document.querySelector('.case-body script'),null);
    assert.equal(document.querySelector('.case-body [onerror]'),null);
    await act(async()=>{window.history.pushState({},'', '/work/not-a-project/');window.dispatchEvent(new dom.window.PopStateEvent('popstate'));});
    assert.ok(document.body.textContent.includes('404 / PAGE NOT FOUND'));
    assert.equal(document.activeElement,document.getElementById('main'),'The 404 route must also receive keyboard focus.');
    assert.equal(document.querySelector('meta[name="robots"]').content,'noindex');
    assert.equal(document.querySelector('link[rel="canonical"]'),null);
    const normalFetch=globalThis.fetch;
    let finishCaseRequest;
    globalThis.fetch=()=>new Promise(resolve=>{finishCaseRequest=resolve;});
    await act(async()=>reactRoot.render(application(initialData,'case-metadata')));
    assert.equal(document.title,`Loading case study — ${initialData.profile.name}`);
    assert.equal(document.querySelector('meta[name="description"]').content,'Loading the requested project and its case study.');
    assert.ok(document.querySelector('main [role="status"]').textContent.includes('Loading case study'));
    await act(async()=>finishCaseRequest({ok:false,status:503}));
    assert.equal(document.querySelector('h1').textContent,'Case study unavailable');
    assert.equal(document.title,`Case study unavailable — ${initialData.profile.name}`);
    assert.equal(document.querySelector('meta[property="og:title"]').content,document.title);
    assert.equal(document.querySelector('meta[name="description"]').content,'This case study couldn’t be loaded. Please try again.');
    assert.equal(document.querySelector('link[rel="canonical"]').href,'https://portfolio.example/work/not-a-project/');
    assert.equal(document.querySelector('meta[name="robots"]'),null);
    globalThis.fetch=normalFetch;
    await click(document.querySelector('.case-page button'));
    assert.ok(document.title.startsWith('Page not found'),'A successful retry must replace the unavailable metadata.');
    await act(async()=>{window.history.pushState({},'', '/');window.dispatchEvent(new dom.window.PopStateEvent('popstate'));});
    assert.equal(document.querySelector('meta[name="robots"]'),null);
    assert.equal(document.querySelector('link[rel="canonical"]').href,'https://portfolio.example/');
    fail=true;
    await act(async()=>reactRoot.render(application(null,'failure')));
    await settle();
    assert.equal(document.querySelector('h1').textContent,'Portfolio unavailable');
    fail=false;
    await click(document.querySelector('button'));
    assert.equal(document.querySelectorAll('.project-card').length,projectCount);

    const normalSetTimeout = window.setTimeout;
    let expireRequest;
    let stalledSignal;
    let resolveStalledRequest;
    window.setTimeout = (callback, delay, ...args) => {
      if (delay !== 10_000) return normalSetTimeout.call(window, callback, delay, ...args);
      expireRequest = callback;
      return 0;
    };
    globalThis.fetch = (_, {signal}) => {
      stalledSignal = signal;
      return new Promise(resolve => { resolveStalledRequest = resolve; });
    };
    try {
      await act(async()=>reactRoot.render(application(initialData,'request-timeout')));
      assert.equal(document.querySelector('.refresh-notice'),null);
      await act(async()=>expireRequest());
      assert.equal(stalledSignal.aborted,true);
      assert.equal(document.querySelector('.showcase-identity h1').textContent,initialData.profile.name);
      assert.equal(document.querySelectorAll('.project-card').length,projectCount);

      globalThis.fetch = normalFetch;
      await click(document.querySelector('.refresh-notice button'));
      assert.equal(document.querySelector('.refresh-notice'),null);
      const staleData = {...initialData,profile:{...initialData.profile,name:'Stale response'}};
      await act(async()=>resolveStalledRequest({ok:true,json:async()=>staleData}));
      assert.equal(document.querySelector('.showcase-identity h1').textContent,initialData.profile.name);
    } finally {
      window.setTimeout = normalSetTimeout;
      globalThis.fetch = normalFetch;
    }
    return {hydration:true,real_api_refresh:true,gallery_navigation:true,gallery_drag:true,about_panel:true,copy_email:true,filtering:true,case_navigation:true,route_focus:true,metadata:true,case_state_metadata:true,not_found:true,error_and_retry:true,request_timeout:true,requests};
  }finally{
    if(reactRoot)await act(async()=>reactRoot.unmount());
    globalThis.fetch=originalFetch;
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    dom.window.close();
    for(const [key,descriptor] of Object.entries(originals)){if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];}
  }
}
