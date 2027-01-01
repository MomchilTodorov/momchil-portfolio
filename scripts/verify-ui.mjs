import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {JSDOM} from 'jsdom';
import {root} from './runtime.mjs';
import {runUiChecks} from './run-ui-checks.mjs';

const dist = path.join(root, 'dist');
const initialData = JSON.parse(await readFile(path.join(dist, 'content/portfolio.json'), 'utf8'));
const homepage = await readFile(path.join(dist, 'index.html'), 'utf8');
const {window} = new JSDOM(homepage);
let html;
try {
  const app = window.document.querySelector('#root[data-prerendered="true"]');
  assert.ok(app, 'Build the portfolio before running the UI checks.');
  html = app.innerHTML;
} finally {
  window.close();
}

const refreshedSummary = 'Updated through the simulated portfolio API.';
const refreshedData = structuredClone(initialData);
const featuredProject = refreshedData.projects.find(project => project.slug === 'ligre');
assert.ok(featuredProject, 'The UI fixture is missing the LIGRE case study.');
featuredProject.summary = refreshedSummary;

await runUiChecks({initialData, html, fetchPortfolio: async () => refreshedData, refreshedSummary});
console.log('React UI checks passed with simulated portfolio API responses.');
