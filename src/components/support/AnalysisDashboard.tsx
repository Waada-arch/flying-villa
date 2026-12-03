'use client';

import { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Target,
  User,
  Package,
  Hash,
  Briefcase,
} from 'lucide-react';
import type { TicketAnalysis } from '@/types/ticket';
import AnalysisOverview from './AnalysisOverview';
import KeyIssues from './KeyIssues';
import RiskAlert from './RiskAlert';
import DraftResponse from './DraftResponse';

interface AnalysisDashboardProps {
  analysis: TicketAnalysis;
  onRegenerate: () => void;
  isRegenerating: boolean;
}

export default function AnalysisDashboard({
  analysis,
  onRegenerate,
  isRegenerating,
}: AnalysisDashboardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  // 3D tilt on mouse move
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      setTilt({ x: y * -3, y: x * 3 });
    },
    []
  );

  const handleMouseLeave = useCallback(() => {
    setTilt({ x: 0, y: 0 });
  }, []);

  const hasEntities =
    analysis.entities.product ||
    analysis.entities.order_id ||
    analysis.entities.account_id;

  return (
    <motion.div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      style={{
        transform: `perspective(1200px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: 'transform 0.15s ease-out',
      }}
      className="space-y-4"
    >
      {/* ---- Analysis Overview (Category, Priority, Sentiment, Confidence) ---- */}
      <AnalysisOverview analysis={analysis} />

      {/* ---- Summary & Intent ---- */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-surface rounded-2xl p-5"
      >
        <div className="flex items-center gap-2 mb-3">
          <FileText className="w-4 h-4 text-ai-blue-light" />
          <h3 className="text-xs font-heading font-semibold text-white/70 uppercase tracking-wider">
            Ticket Summary
          </h3>
        </div>
        <p className="text-sm text-white/65 font-body leading-relaxed mb-4">
          {analysis.summary}
        </p>

        <div className="flex items-center gap-2 pt-3 border-t border-white/5">
          <Target className="w-3.5 h-3.5 text-cyber-purple-light" />
          <span className="text-[10px] text-white/30 font-body uppercase tracking-wider">
            Customer Intent
          </span>
        </div>
        <p className="text-xs text-white/50 font-body mt-1.5 leading-relaxed">
          {analysis.customer_intent}
        </p>
      </motion.div>

      {/* ---- Key Issues ---- */}
      <KeyIssues issues={analysis.key_issues} />

      {/* ---- Entities ---- */}
      {hasEntities && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="glass-surface rounded-2xl p-5"
        >
          <div className="flex items-center gap-2 mb-3">
            <Briefcase className="w-4 h-4 text-ai-blue-light" />
            <h3 className="text-xs font-heading font-semibold text-white/70 uppercase tracking-wider">
              Extracted Entities
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {analysis.entities.product && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.03] border border-white/5">
                <Package className="w-3.5 h-3.5 text-white/30" />
                <div>
                  <span className="text-[10px] text-white/25 font-body block">Product</span>
                  <span className="text-xs text-white/60 font-body">{analysis.entities.product}</span>
                </div>
              </div>
            )}
            {analysis.entities.order_id && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.03] border border-white/5">
                <Hash className="w-3.5 h-3.5 text-white/30" />
                <div>
                  <span className="text-[10px] text-white/25 font-body block">Order ID</span>
                  <span className="text-xs text-white/60 font-body font-mono">{analysis.entities.order_id}</span>
                </div>
              </div>
            )}
            {analysis.entities.account_id && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.03] border border-white/5">
                <User className="w-3.5 h-3.5 text-white/30" />
                <div>
                  <span className="text-[10px] text-white/25 font-body block">Account ID</span>
                  <span className="text-xs text-white/60 font-body font-mono">{analysis.entities.account_id}</span>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* ---- Recommended Action ---- */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
        className="glass-surface rounded-2xl p-5"
      >
        <div className="flex items-center gap-2 mb-3">
          <Target className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-heading font-semibold text-white/70 uppercase tracking-wider">
            Recommended Action
          </h3>
        </div>
        <div className="px-4 py-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
          <p className="text-sm text-emerald-300/70 font-body leading-relaxed">
            {analysis.recommended_action}
          </p>
        </div>
      </motion.div>

      {/* ---- Risk Alert ---- */}
      <RiskAlert
        requiresHumanReview={analysis.requires_human_review}
        riskFlags={analysis.risk_flags}
      />

      {/* ---- Draft Response ---- */}
      <DraftResponse
        response={analysis.draft_response}
        onRegenerate={onRegenerate}
        isRegenerating={isRegenerating}
      />
    </motion.div>
  );
}
