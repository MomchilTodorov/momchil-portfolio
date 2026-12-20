import {personalProjects} from './personal-projects.js';

const personalSlugs = new Set(personalProjects.map(project => project.slug));

export function orderProjects(data) {
  const publishedProjects = data.projects.filter(project => !personalSlugs.has(project.slug));
  const wooCommerceProjects = publishedProjects.filter(project => project.categories.includes('woocommerce'));
  const otherProjects = publishedProjects.filter(project => !project.categories.includes('woocommerce'));

  return {
    ...data,
    projects: [...wooCommerceProjects, ...otherProjects, ...personalProjects],
  };
}
