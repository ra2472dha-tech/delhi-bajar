'use client';

import { useState } from 'react';

interface ContactFormCardProps {
  siteName: string;
  contactEmail?: string;
  contactWhatsapp?: string;
  contactTelegram?: string;
}

export function ContactFormCard({
  siteName,
  contactEmail,
  contactWhatsapp,
  contactTelegram,
}: ContactFormCardProps) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [gameName, setGameName] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, contact, gameName, message }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Could not submit inquiry.' });
      } else {
        setFeedback({
          type: 'success',
          text: `Thank you! Your message has been sent to the ${siteName} team.`,
        });
        setName('');
        setContact('');
        setGameName('');
        setMessage('');
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {(contactEmail || contactWhatsapp || contactTelegram) && (
        <div
          style={{
            background: '#f8f9fa',
            border: '1px solid #dddddd',
            padding: '10px 12px',
            borderRadius: '4px',
            marginBottom: '14px',
          }}
        >
          {contactEmail && (
            <div>
              <strong>Email:</strong> {contactEmail}
            </div>
          )}
          {contactWhatsapp && (
            <div>
              <strong>WhatsApp:</strong> {contactWhatsapp}
            </div>
          )}
          {contactTelegram && (
            <div>
              <strong>Telegram:</strong> {contactTelegram}
            </div>
          )}
        </div>
      )}

      {feedback && <div className={`status-msg ${feedback.type}`}>{feedback.text}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="contact-name">Your Name</label>
          <input
            id="contact-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
          />
        </div>
        <div className="form-field">
          <label htmlFor="contact-info">Phone / Email / Telegram</label>
          <input
            id="contact-info"
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="Your email or phone number"
          />
        </div>
        <div className="form-field">
          <label htmlFor="contact-game">Subject / Market Name (Optional)</label>
          <input
            id="contact-game"
            value={gameName}
            onChange={(e) => setGameName(e.target.value)}
            placeholder="e.g. Advertising, Listing, Support"
          />
        </div>
        <div className="form-field">
          <label htmlFor="contact-msg">Message</label>
          <textarea
            id="contact-msg"
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your message..."
          />
        </div>
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Sending...' : 'Send Message'}
        </button>
      </form>
    </div>
  );
}
