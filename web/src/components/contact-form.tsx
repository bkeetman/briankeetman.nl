'use client';

import { useState, type FormEvent } from 'react';

const errorCopy: Record<string, { key: string; fallback: string }> = {
  "invalid": {
    "key": "Contact_ongeldige_invoer",
    "fallback": "Vul je naam, een geldig e-mailadres en een bericht van maximaal 5000 tekens in."
  },
  "too_large": {
    "key": "Contact_te_groot",
    "fallback": "Je bericht is te groot."
  },
  "rate_limited": {
    "key": "Contact_te_veel_pogingen",
    "fallback": "Je hebt te vaak geprobeerd. Probeer het over 10 minuten opnieuw."
  },
  "unavailable": {
    "key": "Contact_niet_beschikbaar",
    "fallback": "Versturen lukt nu niet. Mail naar info@briankeetman.nl."
  },
  "delivery_failed": {
    "key": "Contact_verzending_mislukt",
    "fallback": "Versturen lukt nu niet. Mail naar info@briankeetman.nl."
  }
};

export function ContactForm({ copy, mailText }: { copy: Record<string, string>; mailText: string }) {
  const [topic, setTopic] = useState('');
  const fitMessage = (field: HTMLTextAreaElement) => {
    if (!CSS.supports('field-sizing', 'content')) {
      field.style.height = 'auto';
      field.style.height = `${Math.min(field.scrollHeight + 1, 220)}px`;
    }
  };
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState('');
  const [success, setSuccess] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    setSending(true);
    setStatus('');
    setSuccess(false);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = await response.json();
      const error = typeof data.code === 'string' ? errorCopy[data.code] : undefined;
      setStatus(response.ok ? copy.Contact_bedankt : error ? (copy[error.key] ?? error.fallback) : (copy.Contact_fout ?? errorCopy.unavailable.fallback));
      setSuccess(response.ok);
      if (response.ok) {
        form.reset();
        setTopic('');
        const field = form.querySelector('textarea');
        if (field) field.style.height = '';
      }
    } catch {
      setStatus(copy.Contact_fout);
    } finally {
      setSending(false);
    }
  }
  return (
    <div className="contact-form">
      <form onSubmit={submit}  aria-busy={sending}>
        <div className="contact-fields">
          <label htmlFor="contact-name"><span>{copy.Contact_naam}</span>
            <input placeholder=" " id="contact-name" name="name" autoComplete="name" required maxLength={100}  />
          </label>
          <label htmlFor="contact-email"><span>{copy.Contact_email}</span>
            <input placeholder=" " id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254}  />
          </label>
        </div>
        <fieldset>
          <legend>{copy.Contact_onderwerp.split(/(\([^)]*\))/).map((part, index) => part.startsWith('(') ? <span key={index}>{part}</span> : part)}</legend>
          <input type="hidden" name="topic" value={topic} />
          <div className="contact-options">
            {['Website', 'App', 'Advies', 'Anders'].map(option => (
              <button type="button" key={option} aria-pressed={topic === option} onClick={() => setTopic(topic === option ? '' : option)}><span>{option}</span></button>
            ))}
          </div>
        </fieldset>
        <label htmlFor="contact-message"><span>{copy.Contact_bericht}</span>
          <textarea placeholder=" " id="contact-message" name="message" required maxLength={5000} rows={2} onInput={event => fitMessage(event.currentTarget)}  />
        </label>
        <div hidden aria-hidden="true">
          <label htmlFor="contact-website">Website</label>
          <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <div className="contact-submit">
        <button type="submit" disabled={sending} className="button">
          {sending ? copy.Contact_bezig : copy.Contact_verstuur}
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 13 13 3M3 3h10v10" /></svg>
        </button>
        <p role="status" aria-live="polite" aria-atomic="true" data-success={success}>{status}</p>
        </div>
      </form>
        <p className="contact-fallback">{copy.Contact_fallback} <a href="mailto:info@briankeetman.nl">{mailText}</a></p>
    </div>
  );
}
