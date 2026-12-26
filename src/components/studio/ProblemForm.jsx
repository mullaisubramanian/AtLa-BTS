import { useState } from 'react';
import { BUSINESS_AREAS } from '../../data/studio';
import { supabase } from '../../lib/supabase';

export default function ProblemForm({ area, onAreaChange, companyInputRef }) {
  const [company, setCompany] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanCompany = company.trim();
    const cleanName = contactName.trim();
    const cleanPhone = phone.trim();
    const cleanDesc = description.trim();

    if (!cleanCompany || !cleanName) {
      setMessage({ type: 'err', text: 'Please add your company and name.' });
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setMessage({ type: 'err', text: 'Please enter a valid 10-digit mobile number.' });
      return;
    }

    // Silently drop bot submissions filling the hidden honeypot field
    if (honeypot.trim() !== '') {
      setMessage({ type: 'ok', text: 'Thanks. Our team will call you back.' });
      setCompany('');
      setContactName('');
      setPhone('');
      setDescription('');
      return;
    }

    if (!supabase) {
      setMessage({
        type: 'err',
        text: 'Could not send your problem statement right now. Please try again in a moment.',
      });
      return;
    }

    setSubmitting(true);
    setMessage({ type: '', text: '' });

    // IMPORTANT: Never chain .select() on public inserts — RLS blocks anon SELECT.
    const { error } = await supabase.from('business_problems').insert({
      company: cleanCompany,
      contact_name: cleanName,
      phone: cleanPhone,
      area,
      description: cleanDesc || null,
      status: 'new',
      notes: null,
    });

    setSubmitting(false);

    if (error) {
      setMessage({
        type: 'err',
        text: 'Something went wrong while sending your problem statement. Please try again.',
      });
      return;
    }

    setMessage({ type: 'ok', text: 'Thanks. Our team will call you back.' });
    setCompany('');
    setContactName('');
    setPhone('');
    setDescription('');
  };

  return (
    <div className="st-fcard st-rv" id="b-post">
      <h3>Post a problem statement</h3>
      <p>Takes two minutes. Our team calls you back.</p>
      <form className="st-form" id="bizForm" onSubmit={handleSubmit} noValidate>
        <div className="st-hp" aria-hidden="true">
          <label htmlFor="f-website">Website</label>
          <input
            id="f-website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        <div className="g">
          <div>
            <label htmlFor="fc">Company</label>
            <input
              ref={companyInputRef}
              id="fc"
              maxLength={200}
              autoComplete="organization"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="fn">Your name</label>
            <input
              id="fn"
              maxLength={120}
              autoComplete="name"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="fp">Phone</label>
            <input
              id="fp"
              inputMode="numeric"
              maxLength={10}
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
            />
          </div>
          <div>
            <label htmlFor="fa">Area</label>
            <select id="fa" value={area} onChange={(e) => onAreaChange(e.target.value)}>
              {BUSINESS_AREAS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div style={{ marginTop: '12px' }}>
          <label htmlFor="fd">What&apos;s the problem?</label>
          <textarea
            id="fd"
            maxLength={3000}
            placeholder="Example: we get 200 enquiries a month and close almost none."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <button
          type="submit"
          className="st-btn ind"
          style={{ marginTop: '14px', width: '100%', justifyContent: 'center' }}
          disabled={submitting}
        >
          {submitting ? 'Sending…' : 'Send problem statement'}
        </button>
        <p
          className={`st-fmsg${message.type === 'err' ? ' err' : ''}`}
          id="fmsg"
          role="status"
          aria-live="polite"
        >
          {message.text}
        </p>
      </form>
    </div>
  );
}
