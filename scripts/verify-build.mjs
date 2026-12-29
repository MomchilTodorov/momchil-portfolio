import assert from 'node:assert/strict';
import {readFile, stat} from 'node:fs/promises';
import path from 'node:path';
import {JSDOM} from 'jsdom';
import {orderProjects} from '../frontend/src/project-order.js';
import {root} from './runtime.mjs';
import {getPublicSiteOrigin} from './site-origin.mjs';

const dist = path.join(root, 'dist');
const origin = getPublicSiteOrigin(root);
const snapshot = JSON.parse(await readFile(path.join(root, 'frontend/public/content/portfolio.json'), 'utf8'));
const publicRoutes = ['/', ...orderProjects(snapshot).projects.map(({slug}) => `/work/${slug}/`)];

for (const route of [...publicRoutes, '/404/']) {
  const isNotFound = route === '/404/';
  const file = isNotFound ? '404.html' : `${route.slice(1)}index.html`;
  const html = await readFile(path.join(dist, file), 'utf8');
  const {window} = new JSDOM(html);
  try {
    const {document} = window;
    assert.ok(document.querySelector('#root[data-prerendered="true"]')?.childElementCount, `${file} is missing prerendered content.`);
    assert.ok(!html.includes('<!--app-html-->'), `${file} still contains the prerender placeholder.`);
    assert.ok(!html.includes('wp-element'), `${file} depends on WordPress to render.`);
    const canonicalLinks = [...document.querySelectorAll('link[rel="canonical"]')].map(link => link.getAttribute('href'));
    const expectedLinks = origin && !isNotFound ? [new URL(route, origin).href] : [];
    assert.deepEqual(canonicalLinks, expectedLinks, `${file} has incorrect canonical links.`);
    const robots = document.querySelector('meta[name="robots"]')?.content;
    assert.equal(robots, isNotFound ? 'noindex' : undefined, `${file} has incorrect robots metadata.`);
    assert.equal(document.querySelector('meta[name="portfolio-origin"]')?.content, origin || undefined,
      `${file} has incorrect public-origin metadata.`);
  } finally {
    window.close();
  }
}

const sitemapPath = path.join(dist, 'sitemap.xml');
const robotsPath = path.join(dist, 'robots.txt');
if (origin) {
  const {window} = new JSDOM(await readFile(sitemapPath, 'utf8'), {contentType: 'text/xml'});
  try {
    const {document} = window;
    assert.equal(document.documentElement.namespaceURI, 'http://www.sitemaps.org/schemas/sitemap/0.9');
    assert.equal(document.documentElement.localName, 'urlset');
    const urls = [...document.querySelectorAll('url > loc')].map(loc => loc.textContent);
    assert.deepEqual(urls, publicRoutes.map(route => new URL(route, origin).href), 'The sitemap must match the public routes.');
  } finally {
    window.close();
  }
  const directives = (await readFile(robotsPath, 'utf8')).split(/\r?\n/);
  assert.ok(directives.includes(`Sitemap: ${new URL('/sitemap.xml', origin).href}`), 'robots.txt must advertise the sitemap.');
} else {
  await assert.rejects(stat(sitemapPath), {code: 'ENOENT'});
  await assert.rejects(stat(robotsPath), {code: 'ENOENT'});
}

console.log(`Verified ${publicRoutes.length} public routes and the 404 page${origin ? ', including the sitemap' : ''}.`);
