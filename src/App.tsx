import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { CaseStudyModal } from './components/CaseStudyModal';
import { CertificateModal } from './components/CertificateModal';
import { LexGraphShowcase } from './components/LexGraphShowcase';
import { PortfolioChatbot } from './components/PortfolioChatbot';
import {
  CERTIFICATIONS,
  EDUCATION,
  HACKATHONS,
  LEXGRAPH_PROJECT,
  PROFILE,
  SCENIC_BACKDROP_URL,
  SKILL_GROUPS,
} from './data/portfolio';
import type { CertificationItem, SkillCategory } from './data/portfolio';

type CertFilter = 'all' | CertificationItem['category'];

const NAV_LINKS = [
  { href: '#about', label: 'About' },
  { href: '#skills', label: 'Skills' },
  { href: '#projects', label: 'Projects' },
  { href: '#education', label: 'Education' },
  { href: '#contact', label: 'Contact' },
];

export default function App() {
  const [is3DEnabled, setIs3DEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [depthLabel, setDepthLabel] = useState<string>('3D TILT · ON');
  const [skillFilter, setSkillFilter] = useState<SkillCategory>('all');
  const [certFilter, setCertFilter] = useState<CertFilter>('all');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedCert, setSelectedCert] = useState<CertificationItem | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);
  const [copiedPhone, setCopiedPhone] = useState<boolean>(false);

  const scenicBgRef = useRef<HTMLImageElement>(null);
  const copyEmailTimerRef = useRef<number | null>(null);
  const copyPhoneTimerRef = useRef<number | null>(null);
  const is3DRef = useRef<boolean>(is3DEnabled);

  useEffect(() => {
    is3DRef.current = is3DEnabled;
  }, [is3DEnabled]);

  const update3DScroll = useCallback(() => {
    const enabled = is3DRef.current;
    const vh = window.innerHeight || 900;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const scenicBg = scenicBgRef.current;

    if (scenicBg && enabled) {
      const bgOffset = Math.min(scrollY * 0.08, 140);
      const bgScale = 1.1 + Math.min(scrollY * 0.00008, 0.08);
      scenicBg.style.transform = `translate3d(0, -${bgOffset.toFixed(1)}px, 0) scale(${bgScale.toFixed(4)})`;
    } else if (scenicBg) {
      scenicBg.style.transform = 'scale(1.05)';
    }

    const cards = document.querySelectorAll<HTMLElement>('.scroll-3d-card');
    cards.forEach((card) => {
      if (!enabled) {
        card.style.transform = 'none';
        card.style.opacity = '1';
        return;
      }

      const rect = card.getBoundingClientRect();
      const cardCenter = rect.top + rect.height / 2;
      let norm = (cardCenter - vh / 2) / (vh * 0.85);
      norm = Math.max(-1.1, Math.min(1.1, norm));

      const isLarge = rect.height > vh * 0.72;
      const origin = card.getAttribute('data-tilt-origin') || 'left';
      const dir = origin === 'right' ? -1 : 1;

      const rotateX = (-norm * (isLarge ? 2.4 : 6.5)).toFixed(2);
      const rotateY = (norm * (isLarge ? 1.5 : 4.0) * dir).toFixed(2);
      const translateZ = (-Math.abs(norm) * (isLarge ? 16 : 36)).toFixed(1);
      const scale = (1 - Math.abs(norm) * (isLarge ? 0.012 : 0.028)).toFixed(4);

      card.style.transform = `translate3d(0, 0, ${translateZ}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${scale})`;
      card.style.opacity = '1';
    });

    if (!enabled) {
      setDepthLabel('3D TILT · OFF');
    } else {
      const depthPct = Math.min(
        100,
        Math.round((scrollY / Math.max(1, document.body.scrollHeight - vh)) * 100),
      );
      setDepthLabel(`DEPTH · ${depthPct}%`);
    }
  }, []);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          update3DScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update3DScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [update3DScroll]);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      update3DScroll();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [is3DEnabled, skillFilter, certFilter, update3DScroll]);

  useEffect(() => {
    return () => {
      if (copyEmailTimerRef.current !== null) {
        window.clearTimeout(copyEmailTimerRef.current);
      }
      if (copyPhoneTimerRef.current !== null) {
        window.clearTimeout(copyPhoneTimerRef.current);
      }
    };
  }, []);

  const handleCardMouseMove = (event: MouseEvent<HTMLElement>) => {
    if (!is3DRef.current) return;
    const target = event.target as HTMLElement;
    // Do not tilt the card while user interacts with the embedded WebGL canvas
    if (target.closest('canvas')) {
      return;
    }
    const card = event.currentTarget;
    card.classList.add('is-hovering');
    const rect = card.getBoundingClientRect();
    const isLarge = rect.height > (window.innerHeight || 900) * 0.72;
    const factor = isLarge ? 1.4 : 5.5;
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `translate3d(0, -3px, ${isLarge ? 6 : 14}px) rotateX(${(-y * factor).toFixed(2)}deg) rotateY(${(x * factor).toFixed(2)}deg) scale(${isLarge ? '1.003' : '1.01'})`;
  };

  const handleCardMouseLeave = (event: MouseEvent<HTMLElement>) => {
    event.currentTarget.classList.remove('is-hovering');
    update3DScroll();
  };

  const copyToClipboard = (value: string, onSuccess: () => void) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).catch(() => {
        // Fallback silently
      });
    } else {
      const textArea = document.createElement('textarea');
      textArea.value = value;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore if disallowed
      }
      document.body.removeChild(textArea);
    }
    onSuccess();
  };

  const handleCopyEmail = () => {
    copyToClipboard(PROFILE.email, () => {
      setCopiedEmail(true);
      if (copyEmailTimerRef.current !== null) {
        window.clearTimeout(copyEmailTimerRef.current);
      }
      copyEmailTimerRef.current = window.setTimeout(() => {
        setCopiedEmail(false);
      }, 2200);
    });
  };

  const handleCopyPhone = () => {
    copyToClipboard(PROFILE.phone, () => {
      setCopiedPhone(true);
      if (copyPhoneTimerRef.current !== null) {
        window.clearTimeout(copyPhoneTimerRef.current);
      }
      copyPhoneTimerRef.current = window.setTimeout(() => {
        setCopiedPhone(false);
      }, 2200);
    });
  };

  const visibleSkillGroups =
    skillFilter === 'all'
      ? SKILL_GROUPS
      : SKILL_GROUPS.filter((g) => g.id === skillFilter);

  const visibleCerts =
    certFilter === 'all'
      ? CERTIFICATIONS
      : CERTIFICATIONS.filter((c) => c.category === certFilter);

  return (
    <>
      {/* Fixed Scenic Parallax Backdrop */}
      <div
        className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
        aria-hidden="true"
      >
        <img
          ref={scenicBgRef}
          id="scenic-bg-img"
          src={SCENIC_BACKDROP_URL}
          alt="Misty alpine valley and pine ridges at golden morning hour"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-light-surface/70 via-light-surface/30 to-light-surface/80" />
      </div>

      {/* Main Shell */}
      <div className="min-h-screen flex flex-col">
        {/* Floating Pill Navigation */}
        <header className="sticky top-0 z-40 px-gutter-md md:px-page-margin pt-gutter-lg">
          <nav
            aria-label="Primary navigation"
            className="max-w-6xl mx-auto rounded-full bg-light-surface-container-lowest/85 backdrop-blur-md border border-light-outline-variant px-gutter-lg py-gutter-sm shadow-sm flex items-center justify-between gap-gutter-md"
          >
            <a
              href="#home"
              className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-full px-gutter-xs whitespace-nowrap shrink-0"
            >
              <span
                className="w-2.5 h-2.5 rounded-full bg-light-primary inline-block"
                aria-hidden="true"
              />
              <span className="font-title text-title-md text-light-on-surface">
                {PROFILE.name}
              </span>
            </a>

            <div className="hidden md:flex items-center gap-gutter-lg">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
                >
                  {link.label}
                </a>
              ))}
            </div>

            <div className="flex items-center gap-gutter-sm shrink-0">
              <span
                id="depth-telemetry"
                className="hidden lg:inline-block font-mono text-mono-sm text-light-secondary bg-light-secondary-container/60 px-gutter-md py-gutter-xs rounded-full tabular-nums whitespace-nowrap"
              >
                {depthLabel}
              </span>
              <button
                id="toggle-3d-btn"
                type="button"
                aria-pressed={is3DEnabled}
                onClick={() => setIs3DEnabled((prev) => !prev)}
                className="inline-flex items-center justify-center gap-gutter-xs sm:gap-gutter-sm rounded-full bg-light-primary text-light-on-primary px-gutter-md py-gutter-xs font-label text-label-md transition-transform duration-state-change ease-state-change hover:bg-light-primary-container active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 cursor-pointer whitespace-nowrap"
              >
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  view_in_ar
                </span>
                <span id="toggle-3d-label" className="hidden sm:inline">
                  {is3DEnabled ? '3D Scroll: On' : '3D Scroll: Off'}
                </span>
              </button>

              <button
                type="button"
                aria-label="Toggle navigation menu"
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container cursor-pointer"
              >
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  {mobileMenuOpen ? 'close' : 'menu'}
                </span>
              </button>
            </div>
          </nav>

          {/* Responsive Mobile Navigation Drawer */}
          {mobileMenuOpen && (
            <div className="md:hidden max-w-6xl mx-auto mt-gutter-sm rounded-2xl bg-light-surface-container-lowest/95 backdrop-blur-md border border-light-outline-variant p-gutter-md shadow-lg flex flex-col gap-gutter-xs">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-gutter-md py-gutter-sm font-label text-label-lg text-light-on-surface hover:bg-light-surface-container"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#hackathons"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-gutter-md py-gutter-sm font-label text-label-lg text-light-on-surface hover:bg-light-surface-container"
              >
                Hackathons
              </a>
              <a
                href="#certifications"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-gutter-md py-gutter-sm font-label text-label-lg text-light-on-surface hover:bg-light-surface-container"
              >
                Certifications
              </a>
            </div>
          )}
        </header>

        {/* Main Content */}
        <main
          id="home"
          className="flex-1 max-w-6xl w-full mx-auto px-gutter-md md:px-page-margin py-section flex flex-col gap-section"
        >
          {/* 1. Split Floating Hero */}
          <section
            aria-labelledby="hero-heading"
            className="scene-perspective grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch pt-gutter-md"
          >
            <div className="lg:col-span-7 flex flex-col justify-between items-start gap-gutter-lg bg-light-surface-container-lowest/85 backdrop-blur-md border border-light-outline-variant rounded-2xl p-gutter-xl shadow-lg">
              <div className="flex flex-col items-start gap-gutter-lg">
                <a
                  href="#education"
                  className="inline-flex items-center gap-gutter-xs rounded-full bg-light-secondary-container/70 text-light-on-secondary-container px-gutter-md py-gutter-xs font-label text-label-md transition-transform duration-state-change ease-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary"
                >
                  <span
                    className="material-symbols-outlined text-label-lg text-light-secondary"
                    aria-hidden="true"
                  >
                    school
                  </span>
                  <span>{PROFILE.shortRole}</span>
                </a>

                <h1
                  id="hero-heading"
                  className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance"
                >
                  {PROFILE.headline}
                </h1>

                <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                  I&apos;m {PROFILE.name}, a second-year Computer Science (AI &amp; ML)
                  student in Bengaluru focused on LLM retrieval, hybrid GraphRAG,
                  knowledge graphs, and full-stack AI applications.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                <a
                  href="#projects"
                  className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg transition-transform duration-state-change ease-state-change hover:bg-light-primary-container active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                >
                  <span>Explore LexGraph AI</span>
                  <span
                    className="material-symbols-outlined text-title-md"
                    aria-hidden="true"
                  >
                    arrow_downward
                  </span>
                </a>

                <a
                  href={PROFILE.resumePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant px-gutter-lg py-gutter-sm font-label text-label-lg transition-transform duration-state-change ease-state-change hover:bg-light-surface-container active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <span
                    className="material-symbols-outlined text-title-md"
                    aria-hidden="true"
                  >
                    description
                  </span>
                  <span>View Resume PDF</span>
                </a>
              </div>
            </div>

            {/* Floating 3D Developer Profile Card */}
            <div className="lg:col-span-5 flex">
              <article
                data-tilt-origin="right"
                onMouseMove={handleCardMouseMove}
                onMouseLeave={handleCardMouseLeave}
                className="scroll-3d-card w-full rounded-2xl bg-light-surface-container-lowest/90 backdrop-blur-md border border-light-outline-variant p-gutter-xl shadow-xl flex flex-col justify-between gap-gutter-lg"
              >
                {/* Clean Editorial Profile Header (no fake/AI portrait) */}
                <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
                  <div className="flex items-center justify-between gap-gutter-md">
                    <div className="w-16 h-16 rounded-2xl bg-light-primary text-light-on-primary flex items-center justify-center font-display text-headline-md shrink-0">
                      DS
                    </div>
                    <div className="flex flex-col items-end text-right">
                      <span className="font-mono text-mono-sm text-light-secondary">
                        OPEN TO INTERNSHIPS
                      </span>
                      <span className="font-title text-title-md text-light-on-surface">
                        AI / Software Engineering
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-light-outline-variant/60">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      FLAGSHIP DEPLOYMENT
                    </span>
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-headline text-headline-md text-light-on-surface">
                        {LEXGRAPH_PROJECT.title}
                      </span>
                      <a
                        href={LEXGRAPH_PROJECT.liveDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-mono-sm text-light-primary hover:underline whitespace-nowrap"
                      >
                        {LEXGRAPH_PROJECT.liveDemoDisplay} ↗
                      </a>
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      1.000 faithfulness · 1.000 multi-hop coverage · 0.889 recall on 12 CUAD queries
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-gutter-sm pt-gutter-xs">
                    <a
                      href={PROFILE.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface hover:bg-light-surface-container"
                    >
                      <span
                        className="material-symbols-outlined text-label-lg"
                        aria-hidden="true"
                      >
                        code
                      </span>
                      <span>GitHub</span>
                    </a>
                    <a
                      href={PROFILE.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface hover:bg-light-surface-container"
                    >
                      <span
                        className="material-symbols-outlined text-label-lg"
                        aria-hidden="true"
                      >
                        person
                      </span>
                      <span>LinkedIn</span>
                    </a>
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface hover:bg-light-surface-container"
                    >
                      <span
                        className="material-symbols-outlined text-label-lg"
                        aria-hidden="true"
                      >
                        mail
                      </span>
                      <span>Email</span>
                    </a>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-gutter-sm pt-gutter-md border-t border-light-outline-variant/60">
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      CGPA
                    </span>
                    <span className="font-title text-title-md text-light-on-surface tabular-nums">
                      {EDUCATION.cgpa}
                    </span>
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      GRADUATION
                    </span>
                    <span className="font-title text-title-md text-light-on-surface tabular-nums">
                      {EDUCATION.graduationYear}
                    </span>
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      LOCATION
                    </span>
                    <span className="font-title text-title-md text-light-on-surface">
                      Bengaluru
                    </span>
                  </div>
                </div>
              </article>
            </div>
          </section>

          {/* 2. About Me */}
          <section
            id="about"
            aria-labelledby="about-heading"
            className="scene-perspective"
          >
            <div
              data-tilt-origin="left"
              onMouseMove={handleCardMouseMove}
              onMouseLeave={handleCardMouseLeave}
              className="scroll-3d-card rounded-2xl bg-light-surface-container-lowest/90 backdrop-blur-md border border-light-outline-variant p-gutter-xl shadow-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start"
            >
              <div className="lg:col-span-7 flex flex-col gap-gutter-md">
                <span className="font-mono text-mono-sm text-light-secondary">
                  ABOUT ME
                </span>
                <h2
                  id="about-heading"
                  className="font-display text-display-md-mobile md:text-display-md text-light-on-surface text-balance"
                >
                  Practical AI engineering grounded in retrieval quality.
                </h2>
                <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                  {PROFILE.summary}
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-col gap-gutter-md bg-light-surface-container-low border border-light-outline-variant/60 rounded-xl p-gutter-lg">
                <span className="font-mono text-mono-sm text-light-secondary">
                  CORE FOCUS AREAS
                </span>
                <div className="flex flex-wrap gap-gutter-sm">
                  {PROFILE.focusAreas.map((area) => (
                    <span
                      key={area}
                      className="rounded-full bg-light-surface-container-lowest border border-light-outline-variant/80 text-light-on-surface px-gutter-md py-gutter-xs font-label text-label-md"
                    >
                      {area}
                    </span>
                  ))}
                </div>
                <div className="pt-gutter-md mt-gutter-xs border-t border-light-outline-variant/60 flex items-center justify-between gap-gutter-sm">
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    {PROFILE.location}
                  </span>
                  <span className="font-mono text-mono-sm text-light-primary">
                    {EDUCATION.standing}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* 3. Technical Skills */}
          <section
            id="skills"
            aria-labelledby="skills-heading"
            className="flex flex-col gap-gutter-xl"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md bg-light-surface-container-lowest/85 backdrop-blur-md border border-light-outline-variant rounded-2xl p-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-sm text-light-secondary">
                  TECHNICAL SKILLS
                </span>
                <h2
                  id="skills-heading"
                  className="font-display text-display-md-mobile md:text-display-md text-light-on-surface"
                >
                  Stack &amp; Engineering Toolkit
                </h2>
              </div>

              <div
                className="flex flex-wrap items-center gap-gutter-xs"
                role="group"
                aria-label="Filter skills by category"
              >
                <button
                  type="button"
                  aria-pressed={skillFilter === 'all'}
                  onClick={() => setSkillFilter('all')}
                  className={
                    skillFilter === 'all'
                      ? 'rounded-full bg-light-primary text-light-on-primary px-gutter-md py-gutter-xs font-label text-label-md cursor-pointer transition-transform active:scale-95'
                      : 'rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-md py-gutter-xs font-label text-label-md cursor-pointer hover:opacity-90'
                  }
                >
                  All
                </button>
                {SKILL_GROUPS.map((group) => {
                  const isActive = skillFilter === group.id;
                  return (
                    <button
                      key={group.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setSkillFilter(group.id)}
                      className={
                        isActive
                          ? 'rounded-full bg-light-primary text-light-on-primary px-gutter-md py-gutter-xs font-label text-label-md cursor-pointer transition-transform active:scale-95'
                          : 'rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-md py-gutter-xs font-label text-label-md cursor-pointer hover:opacity-90'
                      }
                    >
                      {group.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="scene-perspective grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
              {visibleSkillGroups.map((group, idx) => (
                <article
                  key={group.id}
                  data-tilt-origin={idx % 2 === 0 ? 'left' : 'right'}
                  onMouseMove={handleCardMouseMove}
                  onMouseLeave={handleCardMouseLeave}
                  className="scroll-3d-card rounded-2xl bg-light-surface-container-lowest/90 backdrop-blur-md border border-light-outline-variant p-gutter-lg shadow-lg flex flex-col justify-between gap-gutter-md"
                >
                  <div className="flex flex-col gap-gutter-sm">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <h3 className="font-headline text-headline-md text-light-on-surface">
                        {group.label}
                      </h3>
                      <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                        {group.skills.length}
                      </span>
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {group.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-gutter-xs pt-gutter-sm border-t border-light-outline-variant/60">
                    {group.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-light-surface-container text-light-on-surface px-gutter-md py-gutter-xs font-label text-label-md transition-colors hover:bg-light-secondary-container hover:text-light-on-secondary-container"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* 4. Featured Projects (LexGraph AI Main Focus) */}
          <section
            id="projects"
            aria-labelledby="projects-heading"
            className="flex flex-col gap-gutter-xl"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md bg-light-surface-container-lowest/85 backdrop-blur-md border border-light-outline-variant rounded-2xl p-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-sm text-light-secondary">
                  3D SCROLL RUNWAY · FEATURED WORK
                </span>
                <h2
                  id="projects-heading"
                  className="font-display text-display-md-mobile md:text-display-md text-light-on-surface"
                >
                  Featured Project
                </h2>
              </div>

              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                EVALUATED ON 12 CUAD QUERIES · DEPLOYED 2026
              </span>
            </div>

            <div className="scene-perspective">
              <LexGraphShowcase
                onOpenModal={() => setIsModalOpen(true)}
                onMouseMove={handleCardMouseMove}
                onMouseLeave={handleCardMouseLeave}
              />
            </div>
          </section>

          {/* 5. Education & 6. Hackathons & Innovation Programs */}
          <section
            id="education"
            aria-labelledby="education-heading"
            className="scene-perspective grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch"
          >
            <article
              data-tilt-origin="left"
              onMouseMove={handleCardMouseMove}
              onMouseLeave={handleCardMouseLeave}
              className="scroll-3d-card lg:col-span-7 rounded-2xl bg-light-surface-container-lowest/90 backdrop-blur-md border border-light-outline-variant p-gutter-xl shadow-lg flex flex-col justify-between gap-gutter-lg"
            >
              <div className="flex flex-col gap-gutter-md">
                <span className="font-mono text-mono-sm text-light-secondary">
                  EDUCATION
                </span>
                <h2
                  id="education-heading"
                  className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface"
                >
                  {EDUCATION.institution}
                </h2>
                <p className="font-title text-title-lg text-light-on-surface-variant">
                  {EDUCATION.degree}
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {EDUCATION.location} · {EDUCATION.standing}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-gutter-md pt-gutter-lg border-t border-light-outline-variant/60">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    CGPA
                  </span>
                  <span className="font-display text-headline-md text-light-primary tabular-nums">
                    {EDUCATION.cgpa}
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    STANDING
                  </span>
                  <span className="font-title text-title-md text-light-on-surface">
                    2nd Yr, Sem 3
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    EXPECTED GRAD
                  </span>
                  <span className="font-display text-headline-md text-light-on-surface tabular-nums">
                    {EDUCATION.graduationYear}
                  </span>
                </div>
              </div>
            </article>

            <article
              id="hackathons"
              data-tilt-origin="right"
              onMouseMove={handleCardMouseMove}
              onMouseLeave={handleCardMouseLeave}
              className="scroll-3d-card lg:col-span-5 rounded-2xl bg-light-surface-container-lowest/90 backdrop-blur-md border border-light-outline-variant p-gutter-xl shadow-lg flex flex-col gap-gutter-lg"
            >
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-sm text-light-secondary">
                  HACKATHONS &amp; INNOVATION PROGRAMS
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Competitions &amp; Builds
                </h2>
              </div>

              <div className="flex flex-col gap-gutter-md">
                {HACKATHONS.map((hack, idx) => (
                  <div
                    key={hack.title}
                    className={`flex flex-col gap-gutter-xs ${
                      idx < HACKATHONS.length - 1
                        ? 'pb-gutter-md border-b border-light-outline-variant/60'
                        : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-gutter-md">
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {hack.title}
                      </h3>
                      <span className="font-mono text-mono-sm text-light-primary shrink-0 tabular-nums">
                        {hack.date}
                      </span>
                    </div>
                    {hack.subtitle && (
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {hack.subtitle}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </article>
          </section>

          {/* 7. Certifications & Programs */}
          <section
            id="certifications"
            aria-labelledby="certifications-heading"
            className="flex flex-col gap-gutter-xl"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md bg-light-surface-container-lowest/85 backdrop-blur-md border border-light-outline-variant rounded-2xl p-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-sm text-light-secondary">
                  CERTIFICATIONS &amp; PROGRAMS
                </span>
                <h2
                  id="certifications-heading"
                  className="font-display text-display-md-mobile md:text-display-md text-light-on-surface"
                >
                  Continuous Learning
                </h2>
              </div>

              <div
                className="flex flex-wrap items-center gap-gutter-xs"
                role="group"
                aria-label="Filter certifications"
              >
                {(['all', 'AI & LLM', 'Development', 'Programs & Workshops'] as CertFilter[]).map(
                  (filter) => {
                    const active = certFilter === filter;
                    const count =
                      filter === 'all'
                        ? CERTIFICATIONS.length
                        : CERTIFICATIONS.filter((c) => c.category === filter).length;
                    return (
                      <button
                        key={filter}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setCertFilter(filter)}
                        className={
                          active
                            ? 'rounded-full bg-light-primary text-light-on-primary px-gutter-md py-gutter-xs font-label text-label-md cursor-pointer transition-transform active:scale-95'
                            : 'rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-md py-gutter-xs font-label text-label-md cursor-pointer hover:opacity-90'
                        }
                      >
                        {filter === 'all' ? `All (${count})` : `${filter} (${count})`}
                      </button>
                    );
                  },
                )}
              </div>
            </div>

            <div className="scene-perspective grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
              {visibleCerts.map((cert, idx) => (
                <article
                  key={cert.id}
                  data-tilt-origin={idx % 2 === 0 ? 'left' : 'right'}
                  onMouseMove={handleCardMouseMove}
                  onMouseLeave={handleCardMouseLeave}
                  className="scroll-3d-card group rounded-2xl bg-light-surface-container-lowest/92 backdrop-blur-md border border-light-outline-variant p-gutter-md shadow-md flex flex-col justify-between gap-gutter-md"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedCert(cert)}
                    aria-label={`Preview ${cert.title} certificate from ${cert.issuer}`}
                    className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-white border border-light-outline-variant/60 flex items-center justify-center p-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  >
                    <img
                      src={cert.previewImage}
                      alt={`${cert.title} certificate from ${cert.issuer}`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <span className="absolute inset-0 bg-light-on-surface/0 group-hover:bg-light-on-surface/10 transition-colors flex items-end justify-end p-2.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-light-surface-container-lowest/95 border border-light-outline-variant px-2.5 py-1 font-mono text-mono-sm text-light-on-surface opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity shadow-sm">
                        <span
                          className="material-symbols-outlined text-label-lg"
                          aria-hidden="true"
                        >
                          visibility
                        </span>
                        <span>Preview</span>
                      </span>
                    </span>
                  </button>

                  <div className="flex flex-col gap-gutter-xs px-gutter-xs flex-1">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-mono text-mono-sm text-light-secondary">
                        {cert.category.toUpperCase()}
                      </span>
                      <span className="font-mono text-mono-sm text-light-primary tabular-nums shrink-0">
                        {cert.date}
                      </span>
                    </div>
                    <h3 className="font-title text-title-md text-light-on-surface text-balance">
                      {cert.title}
                    </h3>
                    <span className="font-body text-body-md text-light-on-surface-variant">
                      {cert.issuer}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm px-gutter-xs border-t border-light-outline-variant/60">
                    <button
                      type="button"
                      onClick={() => setSelectedCert(cert)}
                      className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline cursor-pointer"
                    >
                      <span>View Certificate</span>
                    </button>
                    <a
                      href={cert.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-mono-sm text-light-on-surface-variant hover:text-light-primary"
                    >
                      <span>{cert.fileType === 'pdf' ? 'PDF ↗' : 'IMG ↗'}</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* 8. Contact Footer Card */}
          <footer id="contact" className="scene-perspective pb-24">
            <div
              data-tilt-origin="left"
              onMouseMove={handleCardMouseMove}
              onMouseLeave={handleCardMouseLeave}
              className="scroll-3d-card rounded-2xl bg-light-surface-container-lowest/92 backdrop-blur-md border border-light-outline-variant p-gutter-xl shadow-xl flex flex-col gap-gutter-xl"
            >
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-gutter-xl">
                <div className="flex flex-col gap-gutter-sm max-w-xl">
                  <span className="font-mono text-mono-sm text-light-secondary">
                    CONTACT · {PROFILE.location.toUpperCase()}
                  </span>
                  <h2 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface text-balance">
                    Let&apos;s build practical AI &amp; software systems.
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    Seeking technical internship opportunities to contribute to
                    LLM retrieval, backend APIs, and full-stack engineering.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <button
                    id="copy-email-btn"
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg transition-transform duration-state-change ease-state-change hover:bg-light-primary-container active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 cursor-pointer"
                  >
                    <span
                      className="material-symbols-outlined text-title-md"
                      aria-hidden="true"
                    >
                      {copiedEmail ? 'check' : 'content_copy'}
                    </span>
                    <span id="copy-email-label">
                      {copiedEmail ? `Copied ${PROFILE.email}` : `Copy ${PROFILE.email}`}
                    </span>
                  </button>

                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-light-surface-container"
                  >
                    <span
                      className="material-symbols-outlined text-title-md"
                      aria-hidden="true"
                    >
                      mail
                    </span>
                    <span>Send Email</span>
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md pt-gutter-lg border-t border-light-outline-variant/60">
                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="text-left flex flex-col gap-gutter-xs hover:text-light-primary cursor-pointer"
                >
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    {copiedPhone ? 'PHONE COPIED' : 'PHONE'}
                  </span>
                  <span className="font-title text-title-md text-light-on-surface tabular-nums">
                    {PROFILE.phone}
                  </span>
                </button>

                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col gap-gutter-xs hover:text-light-primary"
                >
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    GITHUB
                  </span>
                  <span className="font-title text-title-md text-light-on-surface break-all">
                    {PROFILE.githubDisplay}
                  </span>
                </a>

                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col gap-gutter-xs hover:text-light-primary"
                >
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    LINKEDIN
                  </span>
                  <span className="font-title text-title-md text-light-on-surface break-all">
                    {PROFILE.linkedinDisplay}
                  </span>
                </a>

                <a
                  href={PROFILE.resumePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col gap-gutter-xs hover:text-light-primary"
                >
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    RESUME
                  </span>
                  <span className="font-title text-title-md text-light-primary">
                    Open PDF ↗
                  </span>
                </a>
              </div>
            </div>
          </footer>
        </main>
      </div>

      {/* Case Study Inspection Modal */}
      <CaseStudyModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      {/* Certificate Full-Size Inspection Modal */}
      <CertificateModal
        certificate={selectedCert}
        onClose={() => setSelectedCert(null)}
      />

      {/* Resume-Grounded Gemini Portfolio Chatbot */}
      <PortfolioChatbot />
    </>
  );
}
