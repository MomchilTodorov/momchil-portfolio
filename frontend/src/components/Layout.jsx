import {useEffect, useRef, useState} from 'react';
import {useLocation} from 'react-router-dom';
import {safeURL} from '../api.js';
import {portfolioHeadline} from '../profile-positioning.js';
import Expertise from './Expertise.jsx';
import {ProjectIndex} from './Projects.jsx';
import {selectText} from './selectText.js';

function getFragmentId(hash) {
  const fragment = hash.slice(1);
  try {
    return decodeURIComponent(fragment);
  } catch {
    // A malformed escape can still be part of a literal element ID.
    return fragment;
  }
}

export function Header({profile, projects}) {
  const panel = useRef(null);
  const trigger = useRef(null);
  const {hash} = useLocation();
  const cvUrl = safeURL(profile.cvUrl === '/assets/momchil-todorov-cv.docx'
    ? '/assets/momchil-todorov-cv.pdf'
    : profile.cvUrl);

  useEffect(() => {
    const section = getFragmentId(hash);
    if (!['about', 'contact', 'expertise'].includes(section)) return;
    const dialog = panel.current;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector(`#${section}-heading`)?.focus({preventScroll: true});
  }, [hash]);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="showcase-header">
        <div className="showcase-identity">
          <h1>{profile.name}</h1>
          <p>{portfolioHeadline}</p>
        </div>
        <button ref={trigger} className="showcase-about" type="button" onClick={() => panel.current.showModal()} aria-haspopup="dialog">
          About
        </button>
      </header>
      <dialog
        ref={panel}
        className="about-dialog"
        aria-labelledby="about-dialog-title"
        onClose={() => trigger.current?.focus()}
        onClick={event => {
          if (event.target === event.currentTarget) panel.current.close();
        }}
      >
        <div className="about-sheet">
          <div className="about-bar">
            <h2 id="about-dialog-title">About</h2>
            <button type="button" aria-keyshortcuts="Escape" onClick={() => panel.current.close()}>Close</button>
          </div>
          <div className="about-scroll">
            <About profile={profile}/>
            <Expertise/>
            <ProjectIndex projects={projects}/>
            <Contact profile={profile}/>
          </div>
          <div className="about-links">
            {cvUrl && <a href={cvUrl} download>Download CV</a>}
            <a href="https://github.com/MomchilTodorov" target="_blank" rel="noopener noreferrer" aria-label="GitHub (opens in a new tab)">GitHub</a>
            <a href={`mailto:${profile.email}`}>Email</a>
          </div>
        </div>
      </dialog>
    </>
  );
}

export function About({profile}) {
  return (
    <section className="about-section wrap" id="about" aria-labelledby="about-heading">
      <div className="about-heading">
        <h2 id="about-heading" tabIndex={-1}>Experience</h2>
        <p className="about-location">Based in {profile.location}</p>
      </div>
      <div className="about-content">
        <p className="about-lead">{profile.bio}</p>
        <p>{profile.agencyBio}</p>
        <p>{profile.experienceYears}+ years with agency teams and {profile.siteCount}+ websites built or supported.</p>
        <p>{profile.focusBio}</p>
        <div className="about-details">
          <div><span>Work</span><strong>{profile.role}</strong><p>{profile.employer}<br/>{profile.experienceStart}</p></div>
        </div>
      </div>
    </section>
  );
}

export function Contact({profile}) {
  const emailLink = useRef(null);
  const emailText = useRef(null);
  const [label, setLabel] = useState('Copy email');
  const [announcement, setAnnouncement] = useState('');
  const [copying, setCopying] = useState(false);

  useEffect(() => {
    if (copying || label === 'Copy email') return;
    const timer = setTimeout(() => setLabel('Copy email'), 2500);
    return () => clearTimeout(timer);
  }, [label, copying]);

  async function copy() {
    setCopying(true);
    setAnnouncement('Copying email address…');
    try {
      await navigator.clipboard.writeText(profile.email);
      setLabel('Email copied');
      setAnnouncement('Email address copied to clipboard.');
    } catch {
      setLabel('Select email to copy');
      setAnnouncement(selectText(emailText.current, emailLink.current)
        ? 'Email address selected. Use your browser’s copy command.'
        : 'Select the email address and use your browser’s copy command.');
    } finally {
      setCopying(false);
    }
  }

  return (
    <section className="contact-section wrap" id="contact" aria-labelledby="contact-heading">
      <div className="contact-panel">
        <div>
          <p className="eyebrow">Get in touch</p>
          <h2 id="contact-heading" tabIndex={-1}>Contact me</h2>
          <p className="contact-description">If you’re hiring a WordPress or WooCommerce developer, send me an email.</p>
          <a ref={emailLink} className="email-link" href={`mailto:${profile.email}`}>
            <span ref={emailText}>{profile.email}</span> <span aria-hidden="true">↗</span>
          </a>
        </div>
        <button className="button button-secondary copy-email" type="button" onClick={copy} disabled={copying} aria-busy={copying}>
          <span className="copy-label">{copying ? 'Copying email…' : label}</span>
        </button>
        <p className="sr-only" role="status" aria-live="polite">{announcement}</p>
      </div>
    </section>
  );
}

export function RouteEffects() {
  const {pathname, hash} = useLocation();
  const previousPathname = useRef(pathname);
  useEffect(() => {
    if (previousPathname.current !== pathname) {
      document.getElementById('main')?.focus({preventScroll: true});
      previousPathname.current = pathname;
    }
    if (hash) {
      const id = getFragmentId(hash);
      const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
      return () => cancelAnimationFrame(frame);
    }
    window.scrollTo({top: 0, left: 0, behavior: 'instant'});
  }, [pathname, hash]);
  return null;
}

export function PageMeta({title, description, image, indexable = true}) {
  const {pathname} = useLocation();
  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
    const origin = document.querySelector('meta[name="portfolio-origin"]')?.content || window.location.origin;
    const imageURL = safeURL(image);
    let preview = document.querySelector('meta[property="og:image"]');
    if (imageURL) {
      if (!preview) {
        preview = document.createElement('meta');
        preview.setAttribute('property', 'og:image');
        document.head.appendChild(preview);
      }
      preview.content = new URL(imageURL, origin).href;
    } else {
      preview?.remove();
    }
    let canonical = document.querySelector('link[rel="canonical"]');
    let robots = document.querySelector('meta[name="robots"][data-portfolio-robots]');
    if (!indexable) {
      canonical?.remove();
      if (!robots) {
        robots = document.createElement('meta');
        robots.name = 'robots';
        robots.setAttribute('data-portfolio-robots', '');
        document.head.appendChild(robots);
      }
      robots.content = 'noindex';
      return;
    }
    robots?.remove();
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    const route = pathname.endsWith('/') ? pathname : `${pathname}/`;
    canonical.href = new URL(route, origin).href;
  }, [title, description, image, indexable, pathname]);
  return null;
}
