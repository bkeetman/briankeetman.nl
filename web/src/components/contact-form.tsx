'use client';

import { useState, useRef, useLayoutEffect, type FormEvent } from 'react';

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
  const formRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const [reservedHeight, setReservedHeight] = useState<number>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const validate = (field: HTMLInputElement | HTMLTextAreaElement) => {
    if (!field.value.trim()) return copy[{name: 'Contact_naam_verplicht', email: 'Contact_email_verplicht', message: 'Contact_bericht_verplicht'}[field.name]!];
    return field.validity.valid ? '' : copy.Contact_email_ongeldig;
  };
  const updateField = (field: HTMLInputElement | HTMLTextAreaElement) => {
    if (errors[field.name]) {
      const next = {...errors, [field.name]: validate(field)};
      setErrors(next);
      if (Object.values(next).every(error => !error)) setStatus('');
    }
  };
  const [topic, setTopic] = useState('');
  const fitMessage = (field: HTMLTextAreaElement) => {
    if (!CSS.supports('field-sizing', 'content')) {
      field.style.height = 'auto';
      field.style.height = `${Math.min(field.scrollHeight + 2, getComputedStyle(field.parentElement!).display === 'block' ? 194 : 218)}px`;
    }
  };
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState('');
  const [success, setSuccess] = useState(false);
  useLayoutEffect(() => {
    if (!moved.current) return;
    if (success) headingRef.current?.focus();
    else formRef.current?.querySelector<HTMLInputElement>('[name=name]')?.focus();
  }, [success]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const invalid: Record<string, string> = {};
    form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[required]').forEach(field => { const error = validate(field); if (error) invalid[field.name] = error; });
    setErrors(invalid);
    if (Object.keys(invalid).length) {
      setStatus(copy.Contact_controleer_velden);
      form.querySelector<HTMLElement>(`[name=${Object.keys(invalid)[0]}]`)?.focus();
      return;
    }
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
      if (response.ok) {
        setReservedHeight(form.getBoundingClientRect().height);
        moved.current = true;
        setStatus('');
      }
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
      <div className="contact-slot" style={{minHeight: reservedHeight}}>
      <form ref={formRef} noValidate inert={success} onSubmit={submit} aria-busy={sending}>
        <div className="contact-fields">
          <div className="contact-field"><label htmlFor="contact-name"><span>{copy.Contact_naam}</span>
            <input placeholder={copy.Contact_naam_voorbeeld} id="contact-name" name="name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "contact-name-error" : undefined} onInput={event => updateField(event.currentTarget)} autoComplete="name" required maxLength={100}  />
          </label><small id="contact-name-error">{errors.name}</small></div>
          <div className="contact-field"><label htmlFor="contact-email"><span>{copy.Contact_email}</span>
            <input placeholder={copy.Contact_email_voorbeeld} id="contact-email" name="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "contact-email-error" : undefined} type="email" onInput={event => updateField(event.currentTarget)} autoComplete="email" required maxLength={254}  />
          </label><small id="contact-email-error">{errors.email}</small></div>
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
        <div className="contact-field"><label htmlFor="contact-message"><span>{copy.Contact_bericht}</span>
          <textarea placeholder={copy.Contact_bericht_voorbeeld} id="contact-message" name="message" aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "contact-message-error" : undefined} required maxLength={5000} rows={2} onInput={event => { fitMessage(event.currentTarget); updateField(event.currentTarget); }}  />
        </label><small id="contact-message-error">{errors.message}</small></div>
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
      <div className="contact-confirm" inert={!success}>
        <h3 ref={headingRef} tabIndex={-1} aria-describedby="contact-thanks"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 26 26"><path d="M5 13l5 5L21 7" pathLength="1" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>{copy.Contact_bevestiging_titel}</h3>
        <p id="contact-thanks">{copy.Contact_bedankt}</p>
        <button className="contact-again" type="button" onClick={() => { setReservedHeight(undefined); setSuccess(false); }}>{copy.Contact_bevestiging_opnieuw}</button>
      </div>
      </div>
        <p className="contact-fallback">{copy.Contact_fallback} <a href="mailto:info@briankeetman.nl">{mailText}</a></p>
    </div>
  );
}
