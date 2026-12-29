import {loadEnv} from 'vite';

export function getPublicSiteOrigin(root) {
  const env = loadEnv('production', root, '');
  const value = (process.env.PUBLIC_SITE_URL || env.PUBLIC_SITE_URL || '').trim();
  if (!value) return '';

  const url = new URL(value);
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('PUBLIC_SITE_URL must use HTTP or HTTPS.');
  }
  return url.origin;
}
