import { useState } from 'react';
import { CheckCircle2, Send, X } from 'lucide-react';
import { getFloorDetails } from '../data/samarTour';

interface InquiryModalProps {
  selectedFloor: number;
  onClose: () => void;
}

export function InquiryModal({ selectedFloor, onClose }: InquiryModalProps) {
  const details = getFloorDetails(selectedFloor);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
      <div className="frosted-card relative w-full max-w-md rounded-2xl p-6 text-white sm:p-7">
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 rounded-full p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.26em] text-sky-300">
                SAMAR RESIDENCES
              </div>
              <h2 className="mt-1 font-serif text-3xl text-white">Request Inquiry</h2>
              <p className="mt-1 text-xs text-white/65">
                Floor {selectedFloor} • {details.unitType} ({details.sqft})
              </p>
            </div>

            <div className="space-y-3 pt-1">
              <input
                required
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder-white/45 outline-none focus:border-sky-400"
              />
              <input
                required
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder-white/45 outline-none focus:border-sky-400"
              />
              <input
                type="tel"
                placeholder="Phone Number (Optional)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder-white/45 outline-none focus:border-sky-400"
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-lg shadow-sky-500/25 transition hover:bg-sky-400"
            >
              <Send className="h-3.5 w-3.5" />
              Submit Inquiry
            </button>
          </form>
        ) : (
          <div className="space-y-3 py-6 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-sky-400" />
            <h3 className="font-serif text-3xl text-white">Inquiry Received</h3>
            <p className="text-xs leading-relaxed text-white/70">
              Thank you, <strong className="text-white">{name}</strong>. Our private sales team
              will contact you at <strong className="text-sky-300">{email}</strong> regarding
              Floor {selectedFloor}.
            </p>
            <button
              onClick={onClose}
              className="mt-2 rounded-xl border border-white/20 bg-white/10 px-6 py-2 text-xs uppercase tracking-wider text-white transition hover:bg-white/20"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
