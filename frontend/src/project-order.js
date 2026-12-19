export function orderProjects(data) {
  const wooCommerceProjects = data.projects.filter(project => project.categories.includes('woocommerce'));
  const otherProjects = data.projects.filter(project => !project.categories.includes('woocommerce'));

  return {
    ...data,
    projects: [...wooCommerceProjects, ...otherProjects],
  };
}
