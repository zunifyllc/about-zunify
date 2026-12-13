import React, { useState } from 'react';
import { Bell, CheckCircle2, X } from 'lucide-react';
import type { Product } from '../shared/types';
import { ProductIcon } from './ProductIcon';

interface NotifyMeModalProps {
  product: Product | null;
  onClose: () => void;
}

export const NotifyMeModal: React.FC<NotifyMeModalProps> = ({ product, onClose }) => {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    message: string;
    note?: string;
    unsubscribeToken?: string;
  } | null>(null);

  if (!product) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (!consent) {
      setError('Please confirm consent to receive launch notifications.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(product.slug)}/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          subscriptionType: 'launch',
          consent: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not complete registration.');
      } else {
        setSuccess({
          message: data.message,
          note: data.emailDeliveryNote,
          unsubscribeToken: data.unsubscribeToken,
        });
      }
    } catch {
      setError('Network error while saving your registration. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnsubscribe = async () => {
    if (!success?.unsubscribeToken) return;
    const res = await fetch('/api/products/unsubscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: success.unsubscribeToken }),
    });
    if (res.ok) {
      setSuccess(null);
      setEmail('');
      setConsent(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notify-modal-title"
    >
      <div className="bg-white rounded-3xl border border-[#DADCE0] max-w-md w-full p-6 sm:p-8 shadow-xl relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close launch notification dialog"
          className="absolute top-5 right-5 w-9 h-9 inline-flex items-center justify-center rounded-full text-[#5F6368] hover:bg-[#F8F9FA]"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <ProductIcon
            iconKey={product.iconKey}
            accentColor={product.accentColor}
            secondaryColor={product.secondaryColor}
            name={product.name}
            size="md"
          />
          <div>
            <h2 id="notify-modal-title" className="font-display text-lg font-semibold text-[#202124]">
              Notify me about {product.name}
            </h2>
            <p className="text-xs text-[#5F6368]">{product.lifecycleStatus} · Launch Notification</p>
          </div>
        </div>

        {success ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#E6F4EA] text-[#137333] flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-sm">
                <p className="font-medium">{success.message}</p>
                {success.note && <p className="mt-1 text-xs opacity-90">{success.note}</p>}
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleUnsubscribe}
                className="text-xs text-[#5F6368] hover:text-[#EA4335] underline"
              >
                Cancel registration
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-sm font-medium bg-[#1A73E8] text-white rounded-full hover:bg-[#1557B0]"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <p className="text-sm text-[#5F6368] leading-relaxed">
              Register your email to be informed when <strong>{product.name}</strong> completes
              verification and launches publicly.
            </p>

            <div>
              <label htmlFor="notify-email-input" className="block text-sm font-medium text-[#202124] mb-1.5">
                Email address
              </label>
              <input
                id="notify-email-input"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-2.5 text-sm border border-[#DADCE0] rounded-xl text-[#202124] focus:border-[#1A73E8] focus:outline-none"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#5F6368] cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 rounded border-[#DADCE0] accent-[#1A73E8]"
              />
              <span>
                I agree to receive official launch updates for {product.name} from Zunify LLC and
                understand I can unsubscribe at any time.
              </span>
            </label>

            {error && (
              <p role="alert" className="text-sm text-[#D93025] bg-[#FCE8E6] px-3.5 py-2.5 rounded-xl">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-medium text-[#5F6368] hover:text-[#202124]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#1A73E8] text-white rounded-full hover:bg-[#1557B0] disabled:opacity-60 transition-colors"
              >
                <Bell className="w-4 h-4" aria-hidden="true" />
                <span>{submitting ? 'Saving...' : 'Notify me'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
