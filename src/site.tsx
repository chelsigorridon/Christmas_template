import { FormEvent, useEffect, useRef, useState } from 'react'
import { invitation } from './invitation'

function daysUntilEvent() {
  const [year, month, day] = invitation.eventDate.split('-').map(Number)
  const eventDay = new Date(year, month - 1, day)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.ceil((eventDay.getTime() - today.getTime()) / 86_400_000)
}

function escapeCalendarText(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;')
}

function toCalendarUtc(value: Date) {
  return value.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

function HollyBranch({ className = '' }: { className?: string }) {
  return <svg className={`holly-branch ${className}`} viewBox="0 0 260 300" fill="none" aria-hidden="true"><path d="M20 276C89 213 157 136 232 21" stroke="#52684A" strokeWidth="3" strokeLinecap="round"/><g fill="#718267" stroke="#536A51" strokeWidth="1.5"><path d="M48 253c-30 3-43-9-39-31 18 4 29 12 39 31Zm20-20c3-28 17-39 38-34-6 18-17 28-38 34Zm24-22c-27-3-38-16-34-37 18 5 28 15 34 37Zm20-23c5-27 20-37 40-30-7 18-19 26-40 30Zm24-27c-25-7-34-22-27-42 17 8 25 19 27 42Zm21-27c8-26 24-33 43-24-10 17-22 23-43 24Zm22-28c-22-11-28-27-17-45 15 10 21 23 17 45Z"/></g><g fill="#762D2D"><circle cx="65" cy="238" r="7"/><circle cx="99" cy="207" r="6"/><circle cx="126" cy="178" r="7"/><circle cx="153" cy="145" r="6"/><circle cx="180" cy="108" r="7"/></g><path d="M51 258c-7-12-10-22-8-32m29 9c9-9 17-15 27-17m-6-20c-7-11-11-22-10-32m30 10c10-8 19-12 29-13m-5-18c-5-12-6-23-3-33m26 4c11-5 21-8 31-7m-2-20c-1-13 2-23 8-31" stroke="#91A184" strokeWidth="1.5" strokeLinecap="round"/></svg>
}

function Ornaments({ className = '' }: { className?: string }) {
  return <svg className={`ornament-illustration ${className}`} viewBox="0 0 300 380" fill="none" aria-hidden="true"><path d="M110 0v71m84-71v112m-56 0v143" stroke="#9C7F50" strokeWidth="2"/><path d="M95 65h30v12H95zM180 104h29v13h-29zM124 321h28v12h-28z" fill="#B69A60"/><circle cx="110" cy="126" r="53" fill="#9D342F"/><path d="M60 115c31-20 66-19 101 2m-98 20c32-20 63-19 98 2" stroke="#F0DDB8" strokeWidth="11"/><circle cx="194" cy="189" r="43" fill="#244635"/><g fill="#D4B779"><circle cx="178" cy="177" r="4"/><circle cx="206" cy="171" r="4"/><circle cx="188" cy="198" r="4"/><circle cx="215" cy="202" r="4"/></g><path d="M138 248c29 0 51 23 51 52v20c0 23-18 42-40 42h-21c-22 0-40-19-40-42v-20c0-29 22-52 50-52Z" fill="#C87862"/><path d="M101 281c24 19 52 19 76 0m-75 18c24 19 51 19 75 0m-75 19c23 17 50 17 74 0" stroke="#F0DDB8" strokeWidth="5"/></svg>
}

function GoldenBranch({ className = '' }: { className?: string }) {
  return <svg className={`golden-branch ${className}`} viewBox="0 0 300 170" fill="none" aria-hidden="true"><path d="M12 158C92 123 158 77 276 20" stroke="#d6bd84" strokeWidth="2" strokeLinecap="round"/><g stroke="#d6bd84" strokeWidth="1.6" strokeLinecap="round"><path d="M54 139c-15-25-14-39 1-44 16 16 17 29-1 44Zm22-12c-3-28 5-40 21-36 9 20 3 32-21 36Zm31-18c-8-29-2-42 15-40 13 18 9 31-15 40Zm31-18c-1-29 8-40 24-34 8 21 1 32-24 34Zm33-17c5-28 17-37 32-28 3 22-7 32-32 28Zm34-16c10-25 23-31 36-19-2 22-15 29-36 19Z"/></g><g fill="#d6bd84"><circle cx="72" cy="129" r="3.5"/><circle cx="109" cy="108" r="3.5"/><circle cx="145" cy="89" r="3.5"/><circle cx="182" cy="69" r="3.5"/></g></svg>
}

function Stars() {
  return <div className="star-dust" aria-hidden="true"><span>✧</span><span>✦</span><span>✧</span></div>
}

function FloatingStars() {
  return <div className="floating-stars" aria-hidden="true">{Array.from({ length: 34 }, (_, index) => <span key={index}>{index % 3 === 0 ? '✧' : '✦'}</span>)}</div>
}

type RsvpStatus = { kind: 'success' | 'error' | 'info'; message: string } | null

export default function App() {
  const [opened, setOpened] = useState(false)
  const [entered, setEntered] = useState(false)
  const [status, setStatus] = useState<RsvpStatus>(null)
  const [musicPlaying, setMusicPlaying] = useState(false)
  const musicRef = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    if (!entered) return
    const revealItems = document.querySelectorAll<HTMLElement>('[data-reveal]')
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('in-view')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' })
    revealItems.forEach((item) => observer.observe(item))

    let frame = 0
    const updateScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        const range = document.documentElement.scrollHeight - window.innerHeight
        const progress = range > 0 ? window.scrollY / range : 0
        document.documentElement.style.setProperty('--scroll-progress', String(progress))
        document.documentElement.style.setProperty('--leaf-drift', `${Math.round(window.scrollY * -0.11)}px`)
        document.documentElement.style.setProperty('--leaf-drift-reverse', `${Math.round(window.scrollY * 0.08)}px`)
        frame = 0
      })
    }
    window.addEventListener('scroll', updateScroll, { passive: true })
    updateScroll()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', updateScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [entered])

  const openInvitation = () => {
    if (opened) return
    setOpened(true)
    window.setTimeout(() => {
      setEntered(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }, 900)
  }

  function sendRsvp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form).entries())
    const attending = data.attendance === 'yes' ? 'Yes, I’ll be there' : 'Sorry, I can’t make it'
    const count = Number(data.guestCount || 1)
    const message = [
      `Christmas RSVP — ${invitation.eventTitle}`,
      `Name: ${data.guestName}`,
      `Attendance: ${attending}`,
      `Guests: ${count}`,
      `Dietary notes / message: ${data.note || 'None'}`,
    ].join('\n')
    const whatsappUrl = `https://wa.me/${invitation.whatsappNumber}?text=${encodeURIComponent(message)}`
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer')
    setStatus({ kind: 'info', message: 'WhatsApp will open with your RSVP ready. Tap Send in WhatsApp to deliver it to the hosts.' })
  }

  function downloadCalendarInvite() {
    const start = new Date(invitation.calendarStart)
    const end = new Date(start.getTime() + invitation.calendarDurationMinutes * 60_000)
    const description = `${invitation.eventTitle} with ${invitation.host}. Please reply via WhatsApp to ${invitation.whatsappNumber}.`
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Williams Family//Christmas Invitation//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VEVENT', `UID:williams-christmas-${invitation.eventDate}@invitation`, `DTSTAMP:${toCalendarUtc(new Date())}`,
      `DTSTART:${toCalendarUtc(start)}`, `DTEND:${toCalendarUtc(end)}`, `SUMMARY:${escapeCalendarText(`${invitation.eventTitle} with ${invitation.host}`)}`,
      `DESCRIPTION:${escapeCalendarText(description)}`, `LOCATION:${escapeCalendarText(`${invitation.venue}, ${invitation.address}`)}`, 'END:VEVENT', 'END:VCALENDAR', '',
    ].join('\r\n')
    const file = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = 'williams-family-christmas-lunch.ics'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function toggleMusic() {
    const audio = musicRef.current
    if (!audio) return
    if (musicPlaying) {
      audio.pause()
      setMusicPlaying(false)
      return
    }
    try {
      await audio.play()
      setMusicPlaying(true)
    } catch {
      setStatus({ kind: 'error', message: 'The background music could not start. Please try again.' })
    }
  }

  const mapsHref = invitation.mapsDestination.trim()
    ? invitation.mapsDestination
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(invitation.address)}`
  const days = daysUntilEvent()
  const countdown = days < 0 ? 'The celebration has passed' : days === 0 ? 'Today is the day' : `${days} days to go`

  return <>
    <FloatingStars />
    {!entered && <section className={`envelope-gate ${opened ? 'is-opening' : ''}`} aria-label="Open your Christmas invitation">
      <div className="gate-glow"/><Ornaments className="gate-ornaments"/><Ornaments className="gate-ornaments gate-ornaments-bottom"/><HollyBranch className="gate-sprig gate-sprig-left"/><HollyBranch className="gate-sprig gate-sprig-right"/>
      <div className="gate-copy"><span className="gate-kicker">A LITTLE CHRISTMAS POST</span><h1>You’re<br/><em>invited.</em></h1><p>A little something lovely is waiting inside.</p></div>
      <button className="envelope-trigger" onClick={openInvitation} disabled={opened} aria-label={opened ? 'Opening your Christmas invitation' : 'Open your Christmas invitation'}>
        <div className={`envelope ${opened ? 'envelope-open' : ''}`}><div className="envelope-letter"><span className="letter-mini">WITH LOVE FROM</span><span className="letter-name">{invitation.host}</span></div><div className="envelope-back"/><div className="envelope-pocket"/><div className="envelope-flap"><div className="flap-inner"/></div><div className="wax-seal" aria-hidden="true"><span>✦</span></div><span className="envelope-address">{invitation.host}</span></div>
      </button><p className="envelope-hint">{opened ? 'Your invitation is opening…' : 'Tap the envelope to open'}</p>
      <span className="gate-footer">A CHRISTMAS GATHERING · {invitation.date.toUpperCase()}</span>
    </section>}

    <div className={`invitation-page ${entered ? 'is-visible' : ''}`}>
      <div className="scroll-progress" aria-hidden="true"/>
      <audio ref={musicRef} src="/audio/soft-christmas.wav" loop preload="none" aria-label="Soft instrumental Christmas music"/>
      <button className="music-toggle" type="button" onClick={toggleMusic} aria-pressed={musicPlaying} aria-label={musicPlaying ? 'Turn background music off' : 'Turn background music on'}><span aria-hidden="true">♫</span>{musicPlaying ? 'Music on' : 'Music off'}</button>
      <header className="page-nav"><a className="nav-monogram" href="#top" aria-label="Back to the invitation">W</a><span className="nav-season">A CHRISTMAS GATHERING · 2026</span><a className="nav-rsvp" href="#rsvp">RSVP <span>↓</span></a></header>
      <main id="top">
        <section className="invitation-hero" data-reveal>
          <div className="hero-festive-backdrop" aria-hidden="true"><Ornaments className="hero-ornaments"/><span className="hero-light hero-light-one"/><span className="hero-light hero-light-two"/><span className="hero-light hero-light-three"/><span className="hero-light hero-light-four"/></div>
          <div className="invitation-paper"><div className="paper-border"><span className="paper-corner corner-tl">✧</span><span className="paper-corner corner-tr">✧</span><span className="paper-corner corner-bl">✧</span><span className="paper-corner corner-br">✧</span>
            <p className="paper-overline">WITH THE WARMEST WELCOME</p><p className="paper-invite">You’re invited to</p><h2>Christmas</h2><p className="paper-event">{invitation.eventTitle}</p><span className="paper-rule"><i>✦</i></span><p className="paper-host">Hosted with love by<br/><strong>{invitation.host}</strong></p><p className="paper-message">{invitation.invitationMessage}</p><a className="paper-rsvp" href="#rsvp">WE HOPE YOU’LL JOIN US <span>↓</span></a>
          </div></div>
          <span className="hero-caption">A day for good food, familiar faces & being together.</span><span className="hero-side-note">A NOTE FROM OUR HOME TO YOURS</span>
        </section>

        <section className="details-section" id="details" data-reveal><div className="section-label"><span>01</span><i/></div><div className="details-heading"><p className="eyebrow">PLEASE SAVE THE DATE</p><h2>The lovely<br/><em>little details.</em></h2><p className="details-intro">We’ve saved you a place at the table.</p><p className="countdown-line"><span aria-hidden="true">✦</span> {countdown}</p></div><div className="detail-grid">
          <article className="detail-item"><p className="detail-label">THE DAY</p><h3>{invitation.date}</h3><span className="detail-foot">A day to gather</span></article>
          <article className="detail-item"><p className="detail-label">THE TIME</p><h3>{invitation.time}</h3><span className="detail-foot">Come as you are</span></article>
          <article className="detail-item detail-location"><p className="detail-label">THE PLACE</p><h3>{invitation.venue}</h3><p className="detail-address">{invitation.address}</p><a className="map-link" href={mapsHref} target="_blank" rel="noreferrer">Get directions</a></article>
          {invitation.dressCode && <article className="detail-item"><p className="detail-label">DRESS CODE</p><h3>{invitation.dressCode}</h3><span className="detail-foot">The festive sort</span></article>}
        </div><div className="details-bottom"><span>WE CAN’T WAIT TO SEE YOU</span><span>✦</span><span>WITH LOVE, {invitation.host.toUpperCase()}</span></div></section>

        <section className="host-message" data-reveal><p className="eyebrow">A LITTLE NOTE FROM YOUR HOST</p><h2>Christmas is for<br/><em>being together.</em></h2><p className="host-copy">{invitation.hostMessage}</p><span className="host-signature">With love, {invitation.host}</span><img className="host-portrait" src="https://images.unsplash.com/photo-1724124620385-4a3dfa322c8f?auto=format&fit=crop&w=900&q=82" alt="The hosts together at Christmas" loading="lazy" decoding="async"/></section>

        <section className="rsvp-section" id="rsvp" data-reveal><div className="rsvp-intro"><p className="eyebrow">KINDLY REPLY</p><h2>Will you be<br/><em>joining us?</em></h2><p>Please let us know if you can make it. We’d love to celebrate with you.</p><span className="rsvp-note">A little note helps us set the table.</span></div><form className="rsvp-form" onSubmit={sendRsvp}>
          <label className="field"><span>Your name</span><input name="guestName" type="text" autoComplete="name" placeholder="How shall we put your place card?" required/></label>
          <label className="field"><span>Will you be there?</span><select name="attendance" required defaultValue=""><option value="" disabled>Please choose one</option><option value="yes">Yes, I’ll be there</option><option value="no">Sorry, I can’t make it</option></select></label>
          <label className="field"><span>How many in your party?</span><select name="guestCount" defaultValue="1"><option value="1">Just me</option><option value="2">Two guests</option><option value="3">Three guests</option><option value="4">Four guests</option><option value="5">Five guests</option><option value="6">Six guests</option></select></label>
          <label className="field"><span>Dietary notes or a little message <i>optional</i></span><textarea name="note" rows={3} placeholder="Anything we should know?"/></label>
          <button className="send-rsvp" type="submit"><span>Continue to WhatsApp</span><span>↗</span></button>
          <button className="calendar-link" type="button" onClick={downloadCalendarInvite}>Add to calendar <span>↓</span></button>
          {status && <p className={`form-feedback ${status.kind}`} role="status" aria-live="polite">{status.message}</p>}
          <p className="privacy-note">Your reply opens in WhatsApp and is sent only when you tap Send there. Calendar invite includes the address and a two-hour time block.</p>
        </form></section>

        <section className="closing" data-reveal><GoldenBranch className="closing-botanical"/><Stars/><span className="closing-kicker">UNTIL THEN, DEAR FRIENDS</span><h2>Looking forward to<br/><em>celebrating with you.</em></h2><p>{invitation.closingMessage}</p><span className="closing-heart">With love, {invitation.host}</span></section>
      </main>
      <footer className="page-footer"><span>A CHRISTMAS INVITATION, MADE WITH LOVE</span><a href="#top">Back to the top ↑</a><span>25 · 12 · 2026</span></footer>
    </div>
  </>
}
