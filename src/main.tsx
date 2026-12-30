import React, { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { projects, type DossierHighlight } from './data/projects'
import { experience } from './data/experience'
import { skills, education } from './data/skills'
import { certs, type Cert } from './data/certs'
import { site, dossierHighlights } from './data/site'
import Art from './Art'
import Flight, { Way } from './Flight'
import './style.css'

const Figure = lazy(() => import('./Figure'))
const base = import.meta.env.BASE_URL
const resume = `${base}assets/resume.pdf`
const email = `mailto:${site.email}`
const linkedin = site.linkedin
const github = site.github

function SectionHeading({ id, children }: { id: string; children: React.ReactNode }) { return <h2 className="section-heading" id={`${id}-heading`} tabIndex={-1}>{children}</h2> }
function Swoop() { return <svg className="swoop" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120C260 10 520 0 800 70S1260 150 1440 40V161H0Z" /></svg> }
/** Lifts figures such as 1,000+ or 30% out of a sentence. */
function Figures({ text }: { text: string }) { return <>{text.split(/(\d[\d,]*(?:[KM]?\+|%))/).map((part, i) => i % 2 ? <strong key={i}>{part}</strong> : part)}</> }
const isProgram = (cert: Cert) => certs.some(c => c.partOf === cert.title)
function CertImage({ cert, onOpen }: { cert: Cert; onOpen: (cert: Cert) => void }) { return <button type="button" className="cert-image" onClick={() => onOpen(cert)} aria-label={`Preview ${cert.title} certificate`}><img src={`${base}assets/certificates/${cert.image}`} width="964" height="747" alt="" loading="lazy" /></button> }
function CredentialLink({ cert }: { cert: Cert }) { return <a className="text-link" href={cert.url} target="_blank" rel="noreferrer" aria-label={`View credential for ${cert.title}`}>View credential</a> }
function ResumeLink({ className = '' }: { className?: string }) { return <a className={className} href={resume} download>{site.resumeLabel}</a> }

function App() {
  const [theme, setTheme] = useState<'light'|'dark'>(() => {
    const saved = localStorage.getItem('theme')
    return saved === 'light' || saved === 'dark' ? saved : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })
  const [showFigure, setShowFigure] = useState(false)
  const [heroVisible, setHeroVisible] = useState(true)
  const [dossierOpen, setDossierOpen] = useState(false)
  const [snitchCaught, setSnitchCaught] = useState(false)
  const [toast, setToast] = useState(false)
  const [copied, setCopied] = useState(false)
  const [seeker, setSeeker] = useState(false)
  const [snitch, setSnitch] = useState({ x: 0, y: 0 })
  const [project, setProject] = useState(0)
  const [certImage, setCertImage] = useState<string|null>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const heroRef = useRef<HTMLElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const snitchRef = useRef<HTMLButtonElement>(null)
  const heroSnitchRef = useRef<HTMLButtonElement>(null)
  const snitchStart = useRef({ x: 52, y: 42 })
  const lastFocus = useRef<HTMLElement|null>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout>|null>(null)
  const copyTimer = useRef<ReturnType<typeof setTimeout>|null>(null)

  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('theme', theme) }, [theme])
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => { setHeroVisible(entry.isIntersecting); if (entry.isIntersecting) setShowFigure(true) }, { rootMargin: '150px' })
    if (heroRef.current) observer.observe(heroRef.current)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!seeker || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0, last = 0
    const started = performance.now()
    const tick = (time: number) => {
      if (time - last > 26) {
        const progress = Math.min((time - started) / 700, 1)
        const ease = progress * progress * (3 - 2 * progress)
        const x = 52 + 31 * Math.sin(time / 850), y = 42 + 23 * Math.sin(time / 1250)
        setSnitch({ x: snitchStart.current.x + (x - snitchStart.current.x) * ease, y: snitchStart.current.y + (y - snitchStart.current.y) * ease })
        last = time
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [seeker])
  useEffect(() => {
    if (!dossierOpen && !certImage) return
    closeRef.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); closeModal() }
      if (event.key === 'Tab') {
        const dialog = document.querySelector<HTMLElement>('[role="dialog"]')
        const items = [...(dialog?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [])]
        if (event.shiftKey && (document.activeElement === items[0] || !dialog?.contains(document.activeElement))) { event.preventDefault(); items.at(-1)?.focus() }
        if (!event.shiftKey && (document.activeElement === items.at(-1) || !dialog?.contains(document.activeElement))) { event.preventDefault(); items[0]?.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = previousOverflow }
  }, [dossierOpen, certImage])
  useEffect(() => () => { if (toastTimer.current) clearTimeout(toastTimer.current); if (copyTimer.current) clearTimeout(copyTimer.current) }, [])
  const focusAfterSeeker = () => {
    const release = document.querySelector<HTMLElement>('.release-snitch')
    const rect = release?.getBoundingClientRect()
    const target = rect && rect.top >= 0 && rect.bottom <= innerHeight ? release : document.querySelector<HTMLElement>('.wordmark')
    target?.focus()
  }
  const closeModal = (focusTarget?: HTMLElement) => {
    setDossierOpen(false); setCertImage(null)
    const target = focusTarget ?? lastFocus.current
    requestAnimationFrame(() => target?.isConnected ? target.focus() : focusAfterSeeker())
  }
  const showProject = (index: number) => {
    setProject(index)
    const stage = stageRef.current, panel = stage?.children[index] as HTMLElement | undefined
    if (stage && panel) stage.scrollLeft = panel.offsetLeft - stage.offsetLeft // phones swipe through the same panels
  }
  const showHighlight = (item: DossierHighlight) => { const index = projects.findIndex(p => p.dossier === item); if (index >= 0) showProject(index) }
  const onProjectKey = (event: React.KeyboardEvent) => {
    const next = { ArrowDown: project + 1, ArrowUp: project - 1, Home: 0, End: projects.length - 1 }[event.key]
    if (next === undefined) return
    event.preventDefault()
    const index = (next + projects.length) % projects.length
    showProject(index)
    document.getElementById(`project-tab-${index}`)?.focus()
  }
  const previewCert = (cert: Cert) => { lastFocus.current = document.activeElement as HTMLElement; setCertImage(`${base}assets/certificates/${cert.image}`) }
  const goToHighlight = (item: DossierHighlight) => {
    const { section } = item
    showHighlight(item)
    const heading = document.getElementById(`${section}-heading`)
    closeModal(heading ?? undefined)
    document.getElementById(section)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email)
      setCopied(true)
      if (copyTimer.current) clearTimeout(copyTimer.current)
      copyTimer.current = setTimeout(() => setCopied(false), 2000)
    } catch { setCopied(false) }
  }
  const openDossier = () => { lastFocus.current = document.activeElement as HTMLElement; setToast(false); setCopied(false); setSnitchCaught(false); setDossierOpen(true) }
  const startSeeker = (event: React.MouseEvent<HTMLButtonElement>) => {
    const { x, y, width, height } = event.currentTarget.getBoundingClientRect()
    snitchStart.current = { x: (x + width / 2) / innerWidth * 100, y: Math.min(y + height / 2, innerHeight - 32) / innerHeight * 100 }
    setSnitch(snitchStart.current)
    setSeeker(true)
    requestAnimationFrame(() => snitchRef.current?.focus())
  }
  const catchSnitch = () => {
    if (heroSnitchRef.current) heroSnitchRef.current.style.translate = '0 0'
    setSeeker(false)
    if (!sessionStorage.getItem('dossier-seen')) { sessionStorage.setItem('dossier-seen', '1'); openDossier(); setSnitchCaught(true) }
    else { setToast(true); if (seeker) requestAnimationFrame(focusAfterSeeker); if (toastTimer.current) clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(false), 4000) }
  }
  const evadePointer = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'touch' || matchMedia('(prefers-reduced-motion: reduce)').matches || !heroSnitchRef.current) return
    const rect = heroSnitchRef.current.getBoundingClientRect()
    const dx = rect.left + rect.width / 2 - event.clientX, dy = rect.top + rect.height / 2 - event.clientY
    const distance = Math.hypot(dx, dy)
    heroSnitchRef.current.style.translate = distance < 110 && distance > 0 ? `${dx / distance * 16}px ${dy / distance * 16}px` : '0 0'
  }

  return <>
    <a className="skip-link" href="#work" onClick={() => requestAnimationFrame(() => document.getElementById('work-heading')?.focus({ preventScroll: true }))}>Skip to work</a>
    <div className="page" onPointerMove={evadePointer}>
      <header className="site-header wrap"><a className="wordmark" href="#top">{site.name}</a></header>
      <nav className="nav" aria-label="Main navigation"><a href="#skills">Skills</a><a href="#work">Work</a><a href="#experience">Experience</a><a href="#contact">Contact</a><a className="nav-resume" href={resume} download>Resume</a><button className="theme-toggle" type="button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}><svg viewBox="0 0 24 24" aria-hidden="true">{theme === 'light' ? <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" /> : <><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8" /></>}</svg></button></nav>
      <main id="top">
        <section className="hero" ref={heroRef} aria-labelledby="hero-title"><div className="wrap hero-grid">
          <Way x={76} y={-14} m={[95, -3]} /><Way x={94} y={4} m={[99, 5]} /><Way x={102} y={22} m={[99, 30]} /><Way x={99} y={62} m={[98, 56]} /><Way x={82} y={73} /><Way x={67} y={62} /><Way x={74} y={30} /><Way x={97} y={38} m={[100, 74]} /><Way x={104} y={84} m={[101, 94]} /><Way x={101} y={100} m={[96, 102]} />
          <div className="hero-copy"><h1 id="hero-title">{site.heroFirst} {site.heroSecond}</h1><p className="hero-sub">{site.heroDescription}</p><div className="hero-links"><ResumeLink className="resume-button" /><a href={email}>Email</a><a href={linkedin} target="_blank" rel="noreferrer">LinkedIn</a><a href={github} target="_blank" rel="noreferrer">GitHub</a></div>
            <ul className="hero-proof" aria-label="Highlights">{dossierHighlights.map(item => <li key={item.label}><a href={`#${item.section}`} onClick={() => showHighlight(item)}><span className="proof-fact"><strong>{item.stat}</strong> {item.description}</span><span className="proof-source">{item.label}</span></a></li>)}</ul></div>
          <div className="figure-space"><div className="figure-frame">{showFigure && <Suspense fallback={null}><Figure active={heroVisible} theme={theme} /></Suspense>}</div><div className="figure-meta"><p className="figure-caption">Catch the Snitch for a quick look at my work.</p>{!seeker && <button type="button" className="release-snitch" onClick={startSeeker}>Release Snitch</button>}</div></div>
        </div></section>
        <div className="band"><Swoop />
          <section id="skills" className="section" aria-labelledby="skills-heading"><div className="wrap skills-grid"><Way x={99} y={6} /><Way x={102} y={74} m={[99, 60]} /><SectionHeading id="skills">Skills</SectionHeading><dl className="skills-list">{skills.map(s => <div key={s.label}><dt>{s.label}</dt><dd>{s.items}</dd></div>)}</dl></div></section>
        </div>
        <div className="ground"><Swoop />
          <section id="work" className="section" aria-labelledby="work-heading"><div className="wrap"><Way x={56} y={5} m={[97, 2]} /><Way x={41} y={26} m={[114, 22]} /><Way x={43} y={52} m={[116, 50]} /><Way x={41} y={80} m={[114, 80]} /><SectionHeading id="work">Work</SectionHeading>
            <div className="work-stage"><div className="project-tabs" role="tablist" aria-label="Projects" aria-orientation="vertical" onKeyDown={onProjectKey}>{projects.map((p, i) => <button key={p.title} type="button" role="tab" id={`project-tab-${i}`} aria-controls={`project-${i}`} aria-selected={i === project} tabIndex={i === project ? 0 : -1} onClick={() => showProject(i)}>{p.title}</button>)}</div>
              <div className="project-panels" ref={stageRef}>{projects.map((p, i) => <article key={p.title} role="tabpanel" id={`project-${i}`} aria-label={p.title} className={i === project ? 'project is-active' : 'project'}><div className="project-art"><Art scene={p.scene} /></div><h3>{p.title}</h3><p className="project-result">{p.result}</p><div className="project-detail"><p><b>Problem</b>{p.problem}</p><p><b>Approach</b>{p.approach}</p><p><b>Result</b>{p.outcome}</p></div><p className="project-tech">{p.tech.join(', ')}, {p.year}</p><div className="project-links">{p.live && <a className="text-link" href={p.live} target="_blank" rel="noreferrer">Open live app</a>}{p.url && <a className="text-link" href={p.url} target="_blank" rel="noreferrer">View repository</a>}</div></article>)}</div></div>
            <a className="text-link more-link" href={github} target="_blank" rel="noreferrer">View more projects</a></div></section>
        </div>
        <div className="band"><Swoop />
          <section id="experience" className="section" aria-labelledby="experience-heading"><div className="wrap"><Way x={62} y={4} m={[98, 1]} /><SectionHeading id="experience">Experience</SectionHeading><div className="experience-list"><Way x={-5} y={6} />{experience.map((e, i) => <article className="experience-row" key={e.company}><div className="hoop"><Way x={50} y={50} m={[50, 50]} /><Art scene={e.scene} /></div><div className="experience-copy"><h3>{e.company}</h3><p className="role">{e.role}</p><p className="period">{e.period}</p><ul>{e.bullets.map(b => <li key={b}><Figures text={b} /></li>)}</ul></div><Way m={[101, 22]} /><Way m={[102, 99]} /></article>)}<Way x={104} y={46} /><Way x={104} y={101} /></div></div></section>
        </div>
        <div className="ground"><Swoop />
          <section id="education" className="section" aria-labelledby="education-heading"><div className="wrap"><Way x={60} y={8} m={[80, 4]} /><SectionHeading id="education">Education</SectionHeading><div className="education-list">{education.map((e, i) => <article key={e.school}><Way x={101} y={i ? 88 : 40} m={[99, 50]} /><h3>{e.school}</h3><p className="degree">{e.degree}, {e.period}</p><p>{e.grade}</p><p>Coursework: {e.coursework}</p></article>)}</div></div></section>
          <section id="certifications" className="section" aria-labelledby="certifications-heading"><div className="wrap"><Way x={101} y={5} m={[99, 2]} /><Way x={103} y={45} m={[99, 50]} /><SectionHeading id="certifications">Certifications</SectionHeading>
            <div className="cert-wall">{certs.filter(c => !c.partOf).sort((a, b) => Number(isProgram(b)) - Number(isProgram(a))).map(c => <article className={isProgram(c) ? 'cert cert-program' : 'cert'} key={c.title}><CertImage cert={c} onOpen={previewCert} /><div className="cert-copy"><h3>{c.title}</h3><p>{c.issuer}</p><CredentialLink cert={c} />{isProgram(c) && <ul className="cert-courses" aria-label="Courses in this specialization">{certs.filter(course => course.partOf === c.title).map(course => <li key={course.title}><CertImage cert={course} onOpen={previewCert} /><div><h4>{course.title}</h4><CredentialLink cert={course} /></div></li>)}</ul>}</div></article>)}</div></div></section>
        </div>
      </main>
      <footer id="contact" className="footer"><Swoop /><div className="wrap"><Way x={86} y={4} m={[90, -8]} /><Way x={94} y={34} m={[101, 5]} /><h2 id="contact-heading" tabIndex={-1}>{site.contactHeadline.replace('.', '')}<span className="landing"><Way x={100} y={62} m={[100, 62]} /></span></h2><p className="contact-intro">{site.contactDescription}</p><div className="footer-links"><a href={email}>{site.email}</a><a href={site.phoneHref}>{site.phoneDisplay}</a><a href={linkedin} target="_blank" rel="noreferrer">LinkedIn</a><a href={github} target="_blank" rel="noreferrer">GitHub</a><ResumeLink /></div><p className="location">{site.location}</p><div className="footer-bottom"><span>© 2026 {site.name}</span><span>{site.quote}</span></div></div></footer>
      <Flight hidden={seeker && !dossierOpen} onCatch={catchSnitch} snitchRef={heroSnitchRef} />
    </div>
    {seeker && <div className="seeker-hud"><span>Quidditch Seeker Mode · Catch the Golden Snitch</span><button type="button" onClick={() => { setSeeker(false); requestAnimationFrame(focusAfterSeeker) }}>Rest Snitch</button></div>}
    {seeker && <button ref={snitchRef} className="flying-snitch" hidden={dossierOpen} style={{ left: `${snitch.x}%`, top: `${snitch.y}%` }} type="button" aria-label="Catch the Golden Snitch" onClick={catchSnitch}><span className="wing left-wing"/><span className="snitch-core"/><span className="wing right-wing"/></button>}
    {toast && !dossierOpen && <div className="snitch-toast" role="status"><span>{site.dossier.toast}</span><button type="button" onClick={openDossier}>{site.dossier.open}</button></div>}
    {dossierOpen && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) closeModal() }}><div className="dialog" role="dialog" aria-modal="true" aria-labelledby="reward-heading"><div className="dossier-top"><p className="eyebrow">{site.dossier.label}</p><button ref={closeRef} className="close" type="button" onClick={() => closeModal()} aria-label="Close dossier">×</button></div><h2 id="reward-heading">{snitchCaught ? <>{site.dossier.headline.split('+150')[0]}<span className="points-shimmer">+150</span>{site.dossier.headline.split('+150')[1]}</> : site.dossier.quickHeadline}</h2><div className="dossier-identity"><h3>{site.name}</h3><p>{site.dossier.graduation}</p><p>{site.dossier.seeking}</p></div><p className="eyebrow dossier-label">{site.dossier.highlightsLabel}</p><div className="dossier-highlights">{dossierHighlights.map(item => <a href={`#${item.section}`} className="dossier-highlight" key={item.label} onClick={event => { event.preventDefault(); goToHighlight(item) }}><span className="dossier-stat">{item.stat}</span><span className="dossier-description">{item.description}</span><span className="dossier-target">{item.label}</span></a>)}</div><div className="dossier-actions"><ResumeLink className="resume-button" /><div className="dossier-social"><div className="dossier-email"><a href={`mailto:${site.email}?subject=${encodeURIComponent(site.dossier.mailSubject)}`}>Email</a><button type="button" onClick={copyEmail} aria-label="Copy email address"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="1"/><path d="M16 8V4H4v12h4"/></svg></button></div><a href={linkedin} target="_blank" rel="noreferrer">LinkedIn</a><a href={github} target="_blank" rel="noreferrer">GitHub</a></div><span className="copy-status" aria-live="polite">{copied ? 'Copied ✓' : ''}</span></div><div className="dossier-footer"><button type="button" onClick={() => closeModal()}>{site.dossier.keepExploring}</button></div></div></div>}
    {certImage && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) closeModal() }}><div className="certificate-dialog" role="dialog" aria-modal="true" aria-label="Certificate preview"><button ref={closeRef} className="close" type="button" onClick={() => closeModal()} aria-label="Close certificate preview">×</button><img src={certImage} alt="Certificate preview" /><a className="full-certificate" href={certImage} target="_blank" rel="noreferrer">Open full size</a></div></div>}
  </>
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>)
