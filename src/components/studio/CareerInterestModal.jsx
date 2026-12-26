import { useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useFocusTrap } from '../../lib/useFocusTrap';

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export default function CareerInterestModal({ interest, defaultTrack = 'not_sure', onClose }) {
  const dialogRef = useRef(null);
  const nameRef = useRef(null);
  useFocusTrap(dialogRef, Boolean(interest));

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [track, setTrack] = useState(defaultTrack);
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (!interest) return undefined;
    setTrack(defaultTrack);
    setMessage({ type: '', text: '' });
    const timer = setTimeout(() => nameRef.current?.focus(), 60);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [interest, defaultTrack, onClose]);

  if (!interest) return null;

  const isSimulation = interest === 'simulation';
  const title = isSimulation ? 'Free business simulation' : 'Studio entrance test';
  const subtitle = isSimulation
    ? 'Leave your details and our team will share access when the next batch opens.'
    : 'Register your interest and our team will reach out with the next test date.';

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim();

    if (!cleanName) {
      setMessage({ type: 'err', text: 'Please enter your name.' });
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setMessage({ type: 'err', text: 'Please enter a valid 10-digit mobile number.' });
      return;
    }
    if (cleanEmail && !EMAIL_RE.test(cleanEmail)) {
      setMessage({ type: 'err', text: 'Please enter a valid email address.' });
      return;
    }

    // Silently drop bot submissions filling the hidden honeypot field
    if (honeypot.trim() !== '') {
      setMessage({ type: 'ok', text: 'Thanks. Our team will reach out soon.' });
      setFullName('');
      setPhone('');
      setEmail('');
      return;
    }

    if (!supabase) {
      setMessage({
        type: 'err',
        text: 'Could not submit right now. Please try again in a moment.',
      });
      return;
    }

    setSubmitting(true);
    setMessage({ type: '', text: '' });

    // IMPORTANT: Never chain .select() on public inserts — RLS blocks anon SELECT.
    const { error } = await supabase.from('career_interest').insert({
      full_name: cleanName,
      phone: cleanPhone,
      email: cleanEmail || null,
      track,
      interest,
      status: 'new',
    });

    setSubmitting(false);

    if (error) {
      setMessage({
        type: 'err',
        text: 'Something went wrong while saving your details. Please try again.',
      });
      return;
    }

    setMessage({
      type: 'ok',
      text: isSimulation
        ? "You're on the list. Our team will reach out with your simulation invite."
        : "You're registered. Our team will reach out with the next entrance test details.",
    });
    setFullName('');
    setPhone('');
    setEmail('');
  };

  return (
    <div
      className="st-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ci-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="st-modal" ref={dialogRef}>
        <div className="st-modal-head">
          <div>
            <span className="st-num">{isSimulation ? 'FREE · ONLINE' : 'FOR STUDIO ADMISSION'}</span>
            <h3 id="ci-modal-title">{title}</h3>
            <p>{subtitle}</p>
          </div>
          <button
            type="button"
            className="st-modal-close"
            aria-label="Close modal"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <form className="st-form" onSubmit={handleSubmit} noValidate>
          <div className="st-hp" aria-hidden="true">
            <label htmlFor="ci-website">Website</label>
            <input
              id="ci-website"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="ci-name">Your name</label>
            <input
              ref={nameRef}
              id="ci-name"
              type="text"
              maxLength={120}
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="ci-phone">Phone (10-digit Indian mobile)</label>
            <input
              id="ci-phone"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              required
            />
          </div>

          <div>
            <label htmlFor="ci-email">Email (optional)</label>
            <input
              id="ci-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="ci-track">Track</label>
            <select
              id="ci-track"
              value={track}
              onChange={(e) => setTrack(e.target.value)}
            >
              <option value="executive">Executive</option>
              <option value="fresher">Fresher</option>
              <option value="not_sure">Not sure</option>
            </select>
          </div>

          <button
            type="submit"
            className="st-btn pri"
            style={{ width: '100%', justifyContent: 'center', marginTop: '6px' }}
            disabled={submitting}
          >
            {submitting ? 'Sending…' : isSimulation ? 'Request free simulation' : 'Register interest'}
          </button>

          <p className={`st-fmsg${message.type === 'err' ? ' err' : ''}`} role="status" aria-live="polite">
            {message.text}
          </p>
        </form>
      </div>
    </div>
  );
}
