/**
 * English UI strings. Every user-facing label in components comes from here (or ar.ts).
 * Keys are flat and dotted. `{name}` placeholders are filled by t(key, { name }).
 */
export const en = {
  "site.skip": "Skip to content",
  "site.tagline": "Bioinformatics engineer & software developer, based in Algeria",

  "nav.label": "Main",
  "nav.home": "Home",
  "nav.projects": "Projects",
  "nav.blog": "Blog",
  "nav.about": "About",
  "nav.contact": "Contact",
  "nav.menu": "Menu",
  "nav.close": "Close menu",

  "theme.toLight": "Switch to light theme",
  "theme.toDark": "Switch to dark theme",

  "badge.featured": "Featured",
  "badge.new": "New",
  "status.completed": "Completed",
  "status.in-progress": "In progress",
  "status.archived": "Archived",

  "callout.note": "Note",
  "callout.tip": "Tip",
  "callout.warn": "Warning",
  "callout.success": "Success",

  "footer.social": "Elsewhere",
  "footer.legal": "Legal",
  "footer.privacy": "Privacy",
  "footer.terms": "Terms",
  "footer.copyright": "© {year} {name}",
  "footer.licence": "Code under MIT. Writing and artwork: all rights reserved.",

  "social.email": "Email",
  "social.github": "GitHub",
  "social.linkedin": "LinkedIn",
  "social.rss": "Subscribe via RSS",

  "common.opensNewTab": "(opens in a new tab)",
  "page.updated": "Last updated {date}",

  "home.pitch":
    "I build reliable backends and data pipelines, from multi-omics machine learning to production web apps.",
  "home.viewProjects": "View Projects",
  "home.readBlog": "Read the Blog",
  "home.downloadCv": "Download CV",
  "home.portraitAlt": "Pixel-art portrait of Abderrahim",
  "home.facts": "At a glance",
  "home.basedIn": "Based in Algeria",
  "home.updates": "Latest updates",
  "home.featured": "Featured projects",
  "home.allProjects": "All projects",
  "home.latestPosts": "Latest articles",
  "home.allPosts": "All articles",
  "home.ctaTitle": "Let's work together",
  "home.ctaText":
    "I'm open to full-stack, backend and bioinformatics roles. Tell me about your team or project.",
  "home.ctaButton": "Get in touch",

  "nav.breadcrumb": "Breadcrumb",

  "projects.title": "Projects",
  "projects.intro":
    "Things I've built, from research pipelines to web apps and systems tools. Each one has a short case study.",
  "projects.filter": "Filter by technology",
  "projects.filterAll": "All",
  "projects.showing": "Showing {shown} of {total} projects",
  "projects.details": "Project details",
  "projects.role": "Role",
  "projects.stack": "Stack",
  "projects.duration": "Duration",
  "projects.status": "Status",
  "projects.date": "Date",
  "projects.overview": "Overview",
  "projects.features": "Key features",
  "projects.challenge": "Challenge",
  "projects.solution": "Solution",
  "projects.architecture": "Architecture",
  "projects.screenshots": "Screenshots",
  "projects.learned": "What I learned",
  "projects.code": "View code",
  "projects.demo": "Live demo",
  "projects.prev": "Previous project",
  "projects.next": "Next project",
  "projects.pager": "More projects",

  "about.portraitAlt": "Pixel-art portrait of Abderrahim, smiling",
  "about.skills": "Skills",
  "about.tools": "Tools I use",
  "about.highlights": "Highlights",
  "about.timeline": "Education & experience",
  "about.education": "Education",
  "about.work": "Experience",

  "kind.project": "Project",
  "kind.post": "Article",

  "count.projects.one": "{count} project",
  "count.projects.other": "{count} projects",
  "count.articles.one": "{count} article",
  "count.articles.other": "{count} articles",
  "count.minutes.one": "{count} min read",
  "count.minutes.other": "{count} min read",

  "notFound.title": "Page not found",
  "notFound.text": "This page doesn't exist, or it has moved. These links should help:",
  "notFound.alt": "Pixel-art portrait of Abderrahim looking puzzled",
} as const;

export type UiKey = keyof typeof en;
