'use client';

import { useState, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import {
  ArrowLeft,
  Brain,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import type { TicketAnalysis, AnalysisResponse } from '@/types/ticket';

// Dynamic imports (avoid SSR issues with Three.js components)
const HeroSection = dynamic(() => import('@/components/support/HeroSection'), { ssr: false });
const TicketInput = dynamic(() => import('@/components/support/TicketInput'), { ssr: false });
const AnalysisDashboard = dynamic(() => import('@/components/support/AnalysisDashboard'), { ssr: false });
const ProcessingOverlay = dynamic(() => import('@/components/support/ProcessingOverlay'), { ssr: false });

export default function SupportPage() {
  const [analysis, setAnalysis] = useState<TicketAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [error, setError] = useState('');
  const [lastTicket, setLastTicket] = useState('');
  const [showDashboard, setShowDashboard] = useState(false);

  const inputSectionRef = useRef<HTMLDivElement>(null);

  // Scroll to input section
  const scrollToInput = useCallback(() => {
    inputSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  // Analyze ticket
  const handleAnalyze = useCallback(async (ticket: string) => {
    setIsLoading(true);
    setError('');
    setAnalysis(null);
    setLastTicket(ticket);
    setShowDashboard(false);

    try {
      const response = await fetch('/support/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticket }),
      });

      const data: AnalysisResponse = await response.json();

      if (!data.success || !data.data) {
        throw new Error(data.error || 'Unable to analyze the support ticket.');
      }

      // Small delay to let the processing animation complete visually
      await new Promise((resolve) => setTimeout(resolve, 800));

      setAnalysis(data.data);
      setShowDashboard(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Regenerate (re-analyze the same ticket)
  const handleRegenerate = useCallback(async () => {
    if (!lastTicket) return;
    setIsRegenerating(true);
    setError('');

    try {
      const response = await fetch('/support/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticket: lastTicket }),
      });

      const data: AnalysisResponse = await response.json();

      if (!data.success || !data.data) {
        throw new Error(data.error || 'Unable to regenerate the analysis.');
      }

      setAnalysis(data.data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to regenerate.';
      setError(message);
    } finally {
      setIsRegenerating(false);
    }
  }, [lastTicket]);

  // Reset to input view
  const handleNewTicket = useCallback(() => {
    setAnalysis(null);
    setShowDashboard(false);
    setError('');
    setLastTicket('');
  }, []);

  return (
    <main className="relative min-h-screen bg-deep-space overflow-x-hidden">
      {/* ---- Top Navigation ---- */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4 flex items-center justify-between pointer-events-auto">
        <a
          href="/"
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/50 hover:text-white text-xs transition-all backdrop-blur-md border border-white/5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden md:inline">Back to Villa</span>
        </a>

        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 backdrop-blur-md border border-white/5">
          <Brain className="w-4 h-4 text-ai-blue-light" />
          <span className="font-heading font-bold text-xs hologram-text hidden md:inline">
            AI Support Assistant
          </span>
        </div>
      </nav>

      {/* ---- Hero Section ---- */}
      <HeroSection onAnalyzeClick={scrollToInput} />

      {/* ---- Dashboard Section ---- */}
      <section
        ref={inputSectionRef}
        className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 pb-20 pt-8 scroll-mt-20"
      >
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <h2 className="font-heading font-bold text-2xl md:text-3xl mb-2">
            <span className="hologram-text">Analyze</span>{' '}
            <span className="text-white/80">a Support Ticket</span>
          </h2>
          <p className="text-white/30 text-sm font-body max-w-xl mx-auto">
            Paste a customer support ticket below. The AI engine will classify, assess risk,
            and generate a safe response in structured JSON format.
          </p>
        </motion.div>

        {/* Two-Panel Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* ---- Left Panel: Input ---- */}
          <div className="lg:sticky lg:top-24">
            <TicketInput onSubmit={handleAnalyze} isLoading={isLoading} />
          </div>

          {/* ---- Right Panel: Results ---- */}
          <div className="min-h-[400px]">
            <AnimatePresence mode="wait">
              {/* Error State */}
              {error && !isLoading && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="glass-surface-heavy rounded-2xl p-8 text-center"
                >
                  <div className="w-14 h-14 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto mb-4 border border-red-500/15">
                    <AlertCircle className="w-7 h-7 text-red-400" />
                  </div>
                  <h3 className="font-heading font-semibold text-white/80 mb-2">
                    Analysis Failed
                  </h3>
                  <p className="text-sm text-white/40 font-body mb-5 max-w-sm mx-auto">
                    {error}
                  </p>
                  <button
                    onClick={() => lastTicket && handleAnalyze(lastTicket)}
                    className="btn-premium px-5 py-2.5 text-white text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Retry Analysis
                  </button>
                </motion.div>
              )}

              {/* Empty State */}
              {!analysis && !error && !isLoading && (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="glass-surface rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[400px]"
                >
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    className="text-5xl mb-6"
                  >
                    🧠
                  </motion.div>
                  <h3 className="font-heading font-semibold text-white/60 mb-2">
                    AI Analysis Results
                  </h3>
                  <p className="text-xs text-white/25 font-body max-w-xs">
                    Enter a support ticket and click &quot;Analyze Ticket&quot; to see
                    structured AI insights, risk assessment, and a draft response.
                  </p>
                </motion.div>
              )}

              {/* Results */}
              {analysis && showDashboard && !isLoading && (
                <motion.div
                  key="results"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  {/* New Ticket button */}
                  <div className="flex justify-end mb-3">
                    <button
                      onClick={handleNewTicket}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/40 hover:text-white/70 text-[11px] transition-all border border-white/5 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      New Ticket
                    </button>
                  </div>

                  <AnalysisDashboard
                    analysis={analysis}
                    onRegenerate={handleRegenerate}
                    isRegenerating={isRegenerating}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ---- Processing Overlay ---- */}
      <AnimatePresence>
        {isLoading && <ProcessingOverlay />}
      </AnimatePresence>

      {/* ---- Footer ---- */}
      <footer className="relative z-10 border-t border-white/5 py-8 text-center">
        <p className="text-[11px] text-white/15 font-body">
          AI Support Ticket Assistant — Powered by structured AI analysis with safety validation
        </p>
      </footer>
    </main>
  );
}
