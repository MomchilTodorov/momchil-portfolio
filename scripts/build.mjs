import {build as viteBuild,loadEnv} from 'vite';
import {build as esbuild} from 'esbuild';
import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {root} from './runtime.mjs';
import {orderProjects} from '../frontend/src/project-order.js';
import {safeURL} from '../frontend/src/api.js';
import {homeDescription,homeTitle} from '../frontend/src/profile-positioning.js';

const snapshot=JSON.parse(await readFile(path.join(root,'frontend/public/content/portfolio.json'),'utf8').catch(()=>{throw new Error('Run pnpm content:sync once to export the WordPress content before building.');}));
const data=orderProjects(snapshot);
await viteBuild({configFile:path.join(root,'vite.config.mjs')});

const cvUrl = safeURL(data.profile.cvUrl);
if (cvUrl.startsWith('/assets/')) {
  const distUrl = pathToFileURL(path.join(root, 'dist') + path.sep);
  const cvFileUrl = new URL(cvUrl.slice(1), distUrl);
  if (!cvFileUrl.href.startsWith(distUrl.href)) {
    throw new Error(`The CV download must point inside the build output (${cvUrl}).`);
  }
  const cvFile = await stat(cvFileUrl).catch(error => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  if (!cvFile?.isFile() || cvFile.size === 0) {
    throw new Error(`The build output is missing a non-empty CV download at ${cvUrl}.`);
  }
}

if (process.argv.includes('--cloudflare')) {
  // Pages serves the generated routes and 404.html directly. Use the bundled public data on Direct Upload.
  await writeFile(path.join(root, 'dist/_redirects'), '/api/momchil/v2/portfolio /content/portfolio.json 200\n');
}
await mkdir(path.join(root,'.local'),{recursive:true});
const serverBundle=path.join(root,'.local/entry-server.mjs');
await esbuild({entryPoints:[path.join(root,'frontend/src/entry-server.jsx')],outfile:serverBundle,bundle:true,platform:'node',format:'esm',packages:'external',jsx:'automatic',define:{'import.meta.env.VITE_WP_API_BASE':JSON.stringify('/api/')}});
const {render}=await import(pathToFileURL(serverBundle).href+'?build='+Date.now());
const template=await readFile(path.join(root,'dist/index.html'),'utf8');
const env=loadEnv('production',root,'');
const publicSiteUrl=(process.env.PUBLIC_SITE_URL||env.PUBLIC_SITE_URL||'').trim();
const publicSite=publicSiteUrl ? new URL(publicSiteUrl) : null;
if(publicSite&&!['http:','https:'].includes(publicSite.protocol)){
  throw new Error('PUBLIC_SITE_URL must use HTTP or HTTPS.');
}
const origin=publicSite?.origin||'';
const escape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const publicRoutes=['/',...data.projects.map(project=>`/work/${project.slug}/`)];
const routes=[...publicRoutes,'/404/'];
for(const route of routes){
  const project=data.projects.find(item=>route===`/work/${item.slug}/`);
  const title=route==='/404/'?'Page not found — '+data.profile.name:project?project.title+' — '+data.profile.name:homeTitle(data.profile);
  const description=project?.summary||homeDescription(data.profile);
  let html=template.replace('<div id="root"><!--app-html--></div>',`<div id="root" data-prerendered="true">${render(route,data)}</div>`);
  html=html.replace(/<title>.*?<\/title>/s,()=>`<title>${escape(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*"/,(_,prefix)=>`${prefix}${escape(description)}"`)
    .replace(/(<meta property="og:title" content=")[^"]*"/,(_,prefix)=>`${prefix}${escape(title)}"`)
    .replace(/(<meta property="og:description" content=")[^"]*"/,(_,prefix)=>`${prefix}${escape(description)}"`);
  const originMeta=origin ? `<meta name="portfolio-origin" content="${escape(origin)}">` : '';
  if(route==='/404/'){
    html=html.replace('</head>',()=>`${originMeta}<meta name="robots" content="noindex" data-portfolio-robots></head>`);
  }else if(origin){
    const image=project?.kind==='personal' && safeURL(project.image);
    const preview=image ? `<meta property="og:image" content="${escape(new URL(image,origin).href)}">` : '';
    html=html.replace('</head>',()=>`${originMeta}<link rel="canonical" href="${escape(new URL(route,origin).href)}">${preview}</head>`);
  }
  const destination=route==='/404/'?path.join(root,'dist/404.html'):path.join(root,'dist',route,'index.html');
  await mkdir(path.dirname(destination),{recursive:true});
  await writeFile(destination,html);
}
if(origin){
  const entries=publicRoutes.map(route=>`  <url><loc>${escape(new URL(route,origin).href)}</loc></url>`);
  const sitemap=[
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
  await writeFile(path.join(root,'dist/sitemap.xml'),sitemap);
  await writeFile(path.join(root,'dist/robots.txt'),`User-agent: *\nSitemap: ${new URL('/sitemap.xml',origin).href}\n`);
}
console.log(`Prerendered ${routes.length} React pages from WordPress content. No PHP theme renders the public frontend.`);
