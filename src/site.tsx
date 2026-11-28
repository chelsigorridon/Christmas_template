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
    }, 1300)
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
  const [eventYear, eventMonth, eventDay] = invitation.eventDate.split('-')
  const compactDate = `${eventDay} · ${eventMonth} · ${eventYear}`
  const countdown = days < 0 ? 'The celebration has passed' : days === 0 ? 'Today is the day' : `${days} days to go`

  return <>
    {!entered && <section className={`envelope-gate ${opened ? 'is-opening' : ''}`} aria-label="Open your Christmas invitation">
      <div className="gate-glow"/>
      <span className="gate-corner gate-corner-tl" aria-hidden="true"/><span className="gate-corner gate-corner-tr" aria-hidden="true"/><span className="gate-corner gate-corner-bl" aria-hidden="true"/><span className="gate-corner gate-corner-br" aria-hidden="true"/>
      <div className="gate-copy"><span className="gate-kicker">A LITTLE CHRISTMAS POST</span><h1>You’re<br/><em>invited.</em></h1><p>A little something lovely is waiting inside.</p></div>
      <button className="envelope-trigger" onClick={openInvitation} disabled={opened} aria-label={opened ? 'Opening your Christmas invitation' : 'Open your Christmas invitation'}>
        <div className={`envelope ${opened ? 'envelope-open' : ''}`}><div className="envelope-letter"><span className="letter-mini">WITH LOVE FROM</span><span className="letter-name">{invitation.host}</span></div><div className="envelope-back"/><div className="envelope-pocket"/><div className="envelope-flap"><div className="flap-inner"/></div><div className="wax-seal" aria-hidden="true">W</div><span className="envelope-address">{invitation.host}</span></div>
      </button><p className="envelope-hint">{opened ? 'Your invitation is opening…' : 'Tap the envelope to open'}</p>
      <span className="gate-footer">A CHRISTMAS GATHERING · {invitation.date.toUpperCase()}</span>
    </section>}

    <div className={`invitation-page ${entered ? 'is-visible' : ''}`}>
      <div className="scroll-progress" aria-hidden="true"/>
      <audio ref={musicRef} src="/audio/soft-christmas.wav" loop preload="none" aria-label="Soft instrumental Christmas music"/>
      <button className="music-toggle" type="button" onClick={toggleMusic} aria-pressed={musicPlaying} aria-label={musicPlaying ? 'Turn background music off' : 'Turn background music on'}>{musicPlaying ? 'Music on' : 'Music off'}</button>
      <header className="page-nav"><a className="nav-monogram" href="#top" aria-label="Back to the invitation">W</a><span className="nav-season">A CHRISTMAS GATHERING · {eventYear}</span><a className="nav-rsvp" href="#rsvp">RSVP</a></header>
      <main id="top">
        <section className="invitation-hero" data-reveal>
          <div className="hero-festive-backdrop" style={{ backgroundImage: `url("${invitation.heroImage}")` }} aria-hidden="true"/>
          <div className="invitation-paper"><div className="paper-border">
            <p className="paper-overline">WITH THE WARMEST WELCOME</p><p className="paper-invite">You’re invited to</p><h2>Christmas</h2><p className="paper-event">{invitation.eventTitle}</p><span className="paper-rule" aria-hidden="true"/><p className="paper-host">Hosted with love by<br/><strong>{invitation.host}</strong></p><p className="paper-message">{invitation.invitationMessage}</p><a className="paper-rsvp" href="#rsvp">WE HOPE YOU’LL JOIN US</a>
          </div></div>
          <span className="hero-caption">A day for good food, familiar faces & being together.</span><span className="hero-side-note">A NOTE FROM OUR HOME TO YOURS</span>
        </section>

        <section className="details-section" id="details" data-reveal><div className="section-label"><span>01</span><i/></div><div className="details-heading"><p className="eyebrow">PLEASE SAVE THE DATE</p><h2>The lovely<br/><em>little details.</em></h2><p className="details-intro">We’ve saved you a place at the table.</p><p className="countdown-line">{countdown}</p></div><div className="detail-grid">
          <article className="detail-item"><p className="detail-label">THE DAY</p><h3>{invitation.date}</h3><span className="detail-foot">A day to gather</span></article>
          <article className="detail-item"><p className="detail-label">THE TIME</p><h3>{invitation.time}</h3><span className="detail-foot">Come as you are</span></article>
          <article className="detail-item detail-location"><p className="detail-label">THE PLACE</p><h3>{invitation.venue}</h3><p className="detail-address">{invitation.address}</p><a className="map-link" href={mapsHref} target="_blank" rel="noreferrer">Get directions</a></article>
          {invitation.dressCode && <article className="detail-item"><p className="detail-label">DRESS CODE</p><h3>{invitation.dressCode}</h3><span className="detail-foot">The festive sort</span></article>}
        </div><div className="details-bottom"><span>WE CAN’T WAIT TO SEE YOU</span><span>WITH LOVE, {invitation.host.toUpperCase()}</span></div></section>

        <section className="host-message" data-reveal><p className="eyebrow">A LITTLE NOTE FROM YOUR HOST</p><h2>Christmas is for<br/><em>being together.</em></h2><p className="host-copy">{invitation.hostMessage}</p><span className="host-signature">With love, {invitation.host}</span><img className="host-portrait" src={invitation.hostPhoto} alt={invitation.hostPhotoAlt} loading="lazy" decoding="async"/></section>

        <section className="rsvp-section" id="rsvp" data-reveal><div className="rsvp-intro"><p className="eyebrow">KINDLY REPLY</p><h2>Will you be<br/><em>joining us?</em></h2><p>Please let us know if you can make it. We’d love to celebrate with you.</p><span className="rsvp-note">A little note helps us set the table.</span></div><form className="rsvp-form" onSubmit={sendRsvp}>
          <label className="field"><span>Your name</span><input name="guestName" type="text" autoComplete="name" placeholder="How shall we put your place card?" required/></label>
          <label className="field"><span>Will you be there?</span><select name="attendance" required defaultValue=""><option value="" disabled>Please choose one</option><option value="yes">Yes, I’ll be there</option><option value="no">Sorry, I can’t make it</option></select></label>
          <label className="field"><span>How many in your party?</span><select name="guestCount" defaultValue="1"><option value="1">Just me</option><option value="2">Two guests</option><option value="3">Three guests</option><option value="4">Four guests</option><option value="5">Five guests</option><option value="6">Six guests</option></select></label>
          <label className="field"><span>Dietary notes or a little message <i>optional</i></span><textarea name="note" rows={3} placeholder="Anything we should know?"/></label>
          <button className="calendar-link" type="button" onClick={downloadCalendarInvite}>Add to calendar</button>
          <button className="send-rsvp" type="submit"><span>Continue to WhatsApp</span></button>
          {status && <p className={`form-feedback ${status.kind}`} role="status" aria-live="polite">{status.message}</p>}
          <p className="privacy-note">Your reply opens in WhatsApp and is sent only when you tap Send there. Calendar invite includes the address and a two-hour time block.</p>
        </form></section>

        <section className="closing" data-reveal><span className="closing-kicker">UNTIL THEN, DEAR FRIENDS</span><h2>Looking forward to<br/><em>celebrating with you.</em></h2><p>{invitation.closingMessage}</p><span className="closing-heart">With love, {invitation.host}</span></section>
      </main>
      <footer className="page-footer"><span>A CHRISTMAS INVITATION, MADE WITH LOVE</span><a href="#top">Back to the top</a><span>{compactDate}</span></footer>
    </div>
  </>
}
