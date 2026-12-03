'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Send,
  Trash2,
  Shuffle,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { SAMPLE_TICKETS } from '@/lib/support/samples';
import { MIN_TICKET_LENGTH, MAX_TICKET_LENGTH } from '@/lib/support/validation';

interface TicketInputProps {
  onSubmit: (ticket: string) => void;
  isLoading: boolean;
}

export default function TicketInput({ onSubmit, isLoading }: TicketInputProps) {
  const [ticket, setTicket] = useState('');
  const [sampleIndex, setSampleIndex] = useState(0);
  const [error, setError] = useState('');

  const charCount = ticket.length;
  const isValid = charCount >= MIN_TICKET_LENGTH && charCount <= MAX_TICKET_LENGTH;

  const handleSubmit = useCallback(() => {
    const trimmed = ticket.trim();

    if (!trimmed) {
      setError('Please enter a support ticket before analyzing.');
      return;
    }
    if (trimmed.length < MIN_TICKET_LENGTH) {
      setError(`Ticket must be at least ${MIN_TICKET_LENGTH} characters. Please provide more detail.`);
      return;
    }
    if (trimmed.length > MAX_TICKET_LENGTH) {
      setError(`Ticket exceeds maximum length of ${MAX_TICKET_LENGTH.toLocaleString()} characters.`);
      return;
    }

    setError('');
    onSubmit(trimmed);
  }, [ticket, onSubmit]);

  const handleLoadSample = useCallback(() => {
    const sample = SAMPLE_TICKETS[sampleIndex];
    setTicket(sample.text);
    setError('');
    setSampleIndex((prev) => (prev + 1) % SAMPLE_TICKETS.length);
  }, [sampleIndex]);

  const handleClear = useCallback(() => {
    setTicket('');
    setError('');
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="glass-surface-heavy rounded-2xl p-6 h-full flex flex-col"
    >
      {/* ---- Header ---- */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-ai-blue animate-pulse" />
          <h2 className="text-sm font-heading font-semibold text-white/80">
            Support Ticket Input
          </h2>
        </div>
        <span
          className={`text-[10px] font-body tabular-nums ${
            charCount > MAX_TICKET_LENGTH
              ? 'text-red-400'
              : charCount >= MIN_TICKET_LENGTH
              ? 'text-emerald-400/60'
              : 'text-white/25'
          }`}
        >
          {charCount.toLocaleString()} / {MAX_TICKET_LENGTH.toLocaleString()}
        </span>
      </div>

      {/* ---- Textarea ---- */}
      <textarea
        value={ticket}
        onChange={(e) => {
          setTicket(e.target.value);
          if (error) setError('');
        }}
        placeholder="Paste the customer support ticket here...

Example: &quot;My account was accessed by someone else and I can no longer log in. I noticed unauthorized transactions yesterday evening. Please help immediately.&quot;"
        className="flex-1 min-h-[240px] w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-white/15 font-body leading-relaxed focus:outline-none focus:border-ai-blue/40 focus:bg-white/[0.07] transition-all duration-300 resize-none scrollbar-villa"
        disabled={isLoading}
      />

      {/* ---- Error ---- */}
      {error && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="flex items-center gap-2 mt-3 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20"
        >
          <AlertCircle className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />
          <span className="text-[11px] text-red-300 font-body">{error}</span>
        </motion.div>
      )}

      {/* ---- Actions ---- */}
      <div className="flex flex-wrap items-center gap-2 mt-4">
        {/* Sample button */}
        <button
          onClick={handleLoadSample}
          disabled={isLoading}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/40 hover:text-white/70 text-xs transition-all border border-white/5 cursor-pointer disabled:opacity-30 disabled:pointer-events-none"
        >
          <Shuffle className="w-3.5 h-3.5" />
          Load Sample
        </button>

        {/* Clear */}
        <button
          onClick={handleClear}
          disabled={isLoading || !ticket}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/40 hover:text-white/70 text-xs transition-all border border-white/5 cursor-pointer disabled:opacity-30 disabled:pointer-events-none"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear
        </button>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Analyze */}
        <motion.button
          whileHover={{ scale: isLoading ? 1 : 1.03 }}
          whileTap={{ scale: isLoading ? 1 : 0.97 }}
          onClick={handleSubmit}
          disabled={isLoading || !isValid}
          className="btn-premium px-5 py-2.5 text-white text-sm font-heading font-semibold inline-flex items-center gap-2 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              Analyze Ticket
            </>
          )}
        </motion.button>
      </div>

      {/* ---- Sample Ticket Label ---- */}
      {ticket && SAMPLE_TICKETS.some((s) => s.text === ticket) && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-3 flex items-center gap-2"
        >
          <div className="w-1 h-1 rounded-full bg-luxury-gold" />
          <span className="text-[10px] text-luxury-gold/50 font-body">
            Sample ticket loaded —{' '}
            {SAMPLE_TICKETS.find((s) => s.text === ticket)?.title}
          </span>
        </motion.div>
      )}
    </motion.div>
  );
}
