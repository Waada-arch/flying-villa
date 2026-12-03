'use client';

import { motion } from 'framer-motion';
import {
  FolderOpen,
  AlertTriangle,
  TrendingUp,
  Gauge,
  Zap,
  Shield,
} from 'lucide-react';
import type { TicketAnalysis } from '@/types/ticket';

interface AnalysisOverviewProps {
  analysis: TicketAnalysis;
}

// ---- Priority Config ----
const PRIORITY_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  Low: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  Medium: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
  High: { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/20' },
  Critical: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20' },
};

// ---- Sentiment Config ----
const SENTIMENT_COLORS: Record<string, { bg: string; text: string; border: string; icon: string }> = {
  Positive: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20', icon: '😊' },
  Neutral: { bg: 'bg-slate-500/10', text: 'text-slate-400', border: 'border-slate-500/20', icon: '😐' },
  Frustrated: { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/20', icon: '😤' },
  Angry: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20', icon: '😡' },
  Urgent: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20', icon: '⚡' },
};

export default function AnalysisOverview({ analysis }: AnalysisOverviewProps) {
  const p = PRIORITY_COLORS[analysis.priority] || PRIORITY_COLORS.Medium;
  const s = SENTIMENT_COLORS[analysis.sentiment] || SENTIMENT_COLORS.Neutral;
  const confidencePct = Math.round(analysis.confidence_score * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="glass-surface rounded-2xl p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <Zap className="w-4 h-4 text-ai-blue-light" />
        <h3 className="text-xs font-heading font-semibold text-white/70 uppercase tracking-wider">
          Analysis Overview
        </h3>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* Category */}
        <div className="glass-surface rounded-xl p-3 flex flex-col gap-2">
          <div className="flex items-center gap-1.5">
            <FolderOpen className="w-3 h-3 text-ai-blue-light" />
            <span className="text-[10px] text-white/30 font-body uppercase">Category</span>
          </div>
          <span className="text-xs font-heading font-semibold text-white/80 leading-tight">
            {analysis.category}
          </span>
          <span className="text-[10px] text-white/25 font-body">{analysis.subcategory}</span>
        </div>

        {/* Priority */}
        <div className="glass-surface rounded-xl p-3 flex flex-col gap-2">
          <div className="flex items-center gap-1.5">
            <AlertTriangle className="w-3 h-3 text-white/40" />
            <span className="text-[10px] text-white/30 font-body uppercase">Priority</span>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-semibold w-fit border ${p.bg} ${p.text} ${p.border}`}
          >
            {analysis.priority === 'Critical' && (
              <Shield className="w-3 h-3" />
            )}
            {analysis.priority}
          </span>
        </div>

        {/* Sentiment */}
        <div className="glass-surface rounded-xl p-3 flex flex-col gap-2">
          <div className="flex items-center gap-1.5">
            <TrendingUp className="w-3 h-3 text-white/40" />
            <span className="text-[10px] text-white/30 font-body uppercase">Sentiment</span>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-semibold w-fit border ${s.bg} ${s.text} ${s.border}`}
          >
            <span>{s.icon}</span>
            {analysis.sentiment}
          </span>
        </div>

        {/* Confidence */}
        <div className="glass-surface rounded-xl p-3 flex flex-col gap-2">
          <div className="flex items-center gap-1.5">
            <Gauge className="w-3 h-3 text-white/40" />
            <span className="text-[10px] text-white/30 font-body uppercase">Confidence</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`text-lg font-heading font-bold ${
                confidencePct >= 80
                  ? 'text-emerald-400'
                  : confidencePct >= 60
                  ? 'text-amber-400'
                  : 'text-red-400'
              }`}
            >
              {confidencePct}%
            </span>
            {/* Mini bar */}
            <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${confidencePct}%` }}
                transition={{ duration: 1, delay: 0.3 }}
                className={`h-full rounded-full ${
                  confidencePct >= 80
                    ? 'bg-emerald-400'
                    : confidencePct >= 60
                    ? 'bg-amber-400'
                    : 'bg-red-400'
                }`}
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
