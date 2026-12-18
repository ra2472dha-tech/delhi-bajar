'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ContactFormCard } from './ContactFormCard';

interface FloatingControlsProps {
  siteName: string;
  contactEmail?: string;
  contactWhatsapp?: string;
  contactTelegram?: string;
}

export function FloatingControls({
  siteName,
  contactEmail,
  contactWhatsapp,
  contactTelegram,
}: FloatingControlsProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener('open-contact-modal', handler);
    return () => window.removeEventListener('open-contact-modal', handler);
  }, []);

  const handleRefresh = () => {
    router.refresh();
    window.location.reload();
  };

  return (
    <>
      <div className="floating-controls">
        <button
          type="button"
          className="chat-trigger-btn"
          title={`Connect with ${siteName}`}
          onClick={() => setOpen(true)}
          aria-label="Open Contact Form"
        >
          <img src="/chat-bubble.svg" alt="Chat" width={50} height={50} />
        </button>
        <button
          type="button"
          className="refresh-float-btn"
          id="Refresh"
          onClick={handleRefresh}
        >
          Refresh
        </button>
      </div>

      {open && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Contact ${siteName}`}
        >
          <div className="modal-card">
            <div className="modal-header">
              <h3>Connect With {siteName}</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setOpen(false)}
                aria-label="Close"
              >
                X
              </button>
            </div>
            <ContactFormCard
              siteName={siteName}
              contactEmail={contactEmail}
              contactWhatsapp={contactWhatsapp}
              contactTelegram={contactTelegram}
            />
          </div>
        </div>
      )}
    </>
  );
}
