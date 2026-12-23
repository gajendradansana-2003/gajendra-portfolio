import { useEffect, useState, FormEvent, ReactNode } from 'react'
import { motion, AnimatePresence, MotionConfig } from 'framer-motion'
import { Moon, Sun, Menu, X, Download, Mail, Linkedin, Github } from 'lucide-react'

type Item = { title: string; org?: string; date?: string; text?: string; url?: string; objective?: string; contribution?: string; outcome?: string; tools?: string; repo?: string; image?: string }
type Data = { name: string; headline: string; intro: string; about: string[]; photo: string; cv: string; email: string; linkedin: string; githubUsername: string; formEndpoint: string; skills: Record<string, string[]> } & Record<'education'|'experience'|'projects'|'research'|'visits'|'certifications'|'achievements', Item[]>
type Repo = { id: number; name: string; description: string | null; language: string | null; html_url: string; updated_at: string }

const btn = 'inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 font-medium hover:border-accent'
const field = 'w-full rounded-lg border border-line bg-transparent p-3'

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section id={id} className="grid scroll-mt-20 gap-6 border-t border-line py-14 md:grid-cols-[220px_1fr]">
    <h2 className="text-2xl font-semibold">{title}</h2><div className="min-w-0">{children}</div></section>
}
function Rows({ items }: { items: Item[] }) {
  return <ul className="space-y-7">{items.map(i => <li key={i.title}>
    <h3 className="font-semibold">{i.url ? <a className="underline" href={i.url}>{i.title}</a> : i.title}</h3>
    <p className="text-muted">{[i.org, i.date].filter(Boolean).join(', ')}</p>
    {i.text && <p className="mt-1 max-w-prose">{i.text}</p>}</li>)}</ul>
}
function Project({ p }: { p: Item }) {
  const [open, setOpen] = useState(false)
  return <article className="border-b border-line pb-6">
    <h3 className="text-xl font-semibold">{p.title}</h3><p className="text-muted">{p.date}</p>
    <p className="my-2">{p.text}</p><p className="text-2xl font-semibold text-accent">{p.outcome}</p>
    <button className="mt-3 underline" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide details' : 'Show details'}</button>
    <AnimatePresence>{open && <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
      {([['Objective', p.objective], ['My contribution', p.contribution], ['Tools', p.tools]]).map(([k, v]) => v && <p key={k} className="mt-2"><b>{k}: </b>{v}</p>)}
      {p.repo && <a className="underline" href={p.repo}>View on GitHub</a>}
      {p.image && <img src={p.image} alt={`${p.title} screenshot`} loading="lazy" className="mt-3 rounded-lg" />}
    </motion.div>}</AnimatePresence></article>
}
function Repos({ user }: { user: string }) {
  const [repos, setRepos] = useState<Repo[]>(), [error, setError] = useState(false)
  useEffect(() => { fetch(`https://api.github.com/users/${encodeURIComponent(user)}/repos?sort=updated&per_page=6`)
    .then(r => r.ok ? r.json() : Promise.reject()).then(setRepos).catch(() => setError(true)) }, [user])
  if (error) return <p>Repositories couldn’t load. <a className="underline" href={`https://github.com/${user}`}>View them on GitHub</a>.</p>
  if (!repos) return <p>Loading repositories…</p>
  if (!repos.length) return <p>No public repositories yet.</p>
  return <Rows items={repos.map(r => ({ title: r.name, url: r.html_url, org: r.language ?? undefined, date: 'updated ' + new Date(r.updated_at).toLocaleDateString('en-IN'), text: r.description ?? undefined }))} />
}
function Contact({ d }: { d: Data }) {
  const [status, setStatus] = useState('')
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget, body = new FormData(form)
    if (body.get('_gotcha')) return
    if (!d.formEndpoint) {
      location.href = `mailto:${d.email}?subject=${encodeURIComponent('Portfolio enquiry from ' + body.get('name'))}&body=${encodeURIComponent(body.get('message') + '\n\nReply to: ' + body.get('email'))}`
      return setStatus('Your email app should open with the message. Press send there.')
    }
    setStatus('Sending…')
    try {
      const r = await fetch(d.formEndpoint, { method: 'POST', body, headers: { Accept: 'application/json' } })
      if (!r.ok) throw new Error()
      form.reset(); setStatus('Message sent.')
    } catch { setStatus('Message not sent. Please email me directly.') }
  }
  return <form onSubmit={send} className="max-w-md space-y-3">
    <label className="block">Name<input name="name" required className={field} /></label>
    <label className="block">Email<input name="email" type="email" required className={field} /></label>
    <label className="block">Message<textarea name="message" rows={4} required className={field} /></label>
    <input name="_gotcha" tabIndex={-1} aria-hidden className="hidden" />
    <button className={btn}>Send message</button><p role="status">{status}</p></form>
}
export default function App() {
  const [d, setD] = useState<Data>(), [failed, setFailed] = useState(false), [menu, setMenu] = useState(false)
  const [dark, setDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches)
  useEffect(() => { fetch('content.json').then(r => r.json()).then(setD).catch(() => setFailed(true)) }, [])
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light' }, [dark])
  if (!d) return <p className="p-8">{failed ? 'Content couldn’t load. Check content.json.' : 'Loading…'}</p>
  const nav = ['about', 'education', 'skills', ...(d.experience.length ? ['experience'] : []), 'projects', 'research', 'certifications', 'achievements', ...(d.githubUsername ? ['github'] : []), 'contact']
  return <MotionConfig reducedMotion="user">
    <header className="sticky top-0 z-10 border-b border-line bg-bg">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3">
        <a href="#top" className="font-semibold">{d.name}</a>
        <div className="flex gap-3">
          <button aria-label="Toggle dark mode" onClick={() => setDark(!dark)}>{dark ? <Sun /> : <Moon />}</button>
          <button aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
        </div></div>
      {menu && <nav className="mx-auto flex max-w-5xl flex-wrap gap-4 px-5 pb-4 capitalize">{nav.map(n => <a key={n} href={'#' + n} onClick={() => setMenu(false)}>{n}</a>)}</nav>}
    </header>
    <main id="top" className="mx-auto max-w-5xl px-5">
      <div className="grid items-center gap-8 py-16 md:grid-cols-[1fr_260px]">
        <div><h1 className="text-5xl font-semibold tracking-tight md:text-7xl">{d.name}</h1>
          <p className="mt-4 text-2xl text-accent">{d.headline}</p><p className="mt-3 max-w-prose text-muted">{d.intro}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a className={btn} href={d.cv} download><Download size={18} />Download CV</a>
            <a className={btn} href="#contact"><Mail size={18} />Contact me</a>
            <a className={btn} href={d.linkedin} target="_blank" rel="noreferrer"><Linkedin size={18} />LinkedIn</a>
            {d.githubUsername && <a className={btn} href={`https://github.com/${d.githubUsername}`}><Github size={18} />GitHub</a>}
          </div></div>
        <img src={d.photo} alt={d.name} className="order-first aspect-[4/5] w-44 rounded-2xl border border-line object-cover object-top shadow-2xl ring-4 ring-accent/20 md:order-none md:w-full" />
      </div>
      <Section id="about" title="About me">{d.about.map(a => <p key={a} className="mb-3 max-w-prose">{a}</p>)}</Section>
      <Section id="education" title="Education"><div className="border-l-2 border-accent pl-5"><Rows items={d.education} /></div></Section>
      <Section id="skills" title="Skills"><dl className="grid gap-6 sm:grid-cols-2">{Object.entries(d.skills).map(([k, v]) => <div key={k}><dt className="font-semibold">{k}</dt><dd className="text-muted">{v.join(', ')}</dd></div>)}</dl></Section>
      {d.experience.length > 0 && <Section id="experience" title="Experience"><Rows items={d.experience} /></Section>}
      <Section id="projects" title="Live projects"><div className="space-y-6">{d.projects.map(p => <Project key={p.title} p={p} />)}</div><h3 className="mb-4 mt-10 text-xl font-semibold">Industrial visits</h3><Rows items={d.visits} /></Section>
      <Section id="research" title="Research"><Rows items={d.research} /></Section>
      <Section id="certifications" title="Certifications"><Rows items={d.certifications} /></Section>
      <Section id="achievements" title="Achievements"><Rows items={d.achievements} /></Section>
      {d.githubUsername && <Section id="github" title="GitHub"><Repos user={d.githubUsername} /></Section>}
      <Section id="contact" title="Contact"><p className="mb-5"><a className="underline break-all" href={'mailto:' + d.email}>{d.email}</a></p><Contact d={d} /></Section>
    </main></MotionConfig>
}
