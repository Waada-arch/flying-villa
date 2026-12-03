'use client';

import { motion } from 'framer-motion';
import { ShieldAlert, AlertTriangle, Flag } from 'lucide-react';

interface RiskAlertProps {
  requiresHumanReview: boolean;
  riskFlags: string[];
}

export default function RiskAlert({ requiresHumanReview, riskFlags }: RiskAlertProps) {
  if (!requiresHumanReview && riskFlags.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="rounded-2xl p-5 border"
      style={{
        background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.08), rgba(239, 68, 68, 0.05))',
        borderColor: requiresHumanReview ? 'rgba(245, 158, 11, 0.25)' : 'rgba(245, 158, 11, 0.12)',
        boxShadow: requiresHumanReview
          ? '0 0 30px rgba(245, 158, 11, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.05)'
          : 'none',
      }}
    >
      {/* ---- Header ---- */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center border border-amber-500/20">
          <ShieldAlert className="w-5 h-5 text-amber-400" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-heading font-semibold text-amber-300">
              ⚠ Human Review Required
            </h3>
            {requiresHumanReview && (
              <motion.span
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="px-2 py-0.5 rounded-md bg-red-500/15 border border-red-500/20 text-[10px] text-red-400 font-semibold uppercase"
              >
                Escalate
              </motion.span>
            )}
          </div>
          <p className="text-[11px] text-white/30 font-body mt-0.5">
            This ticket has been flagged for sensitive content requiring human oversight.
          </p>
        </div>
      </div>

      {/* ---- Risk Flags ---- */}
      {riskFlags.length > 0 && (
        <div className="space-y-2 ml-[52px]">
          {riskFlags.map((flag, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.1 }}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-amber-500/5 border border-amber-500/10"
            >
              <Flag className="w-3 h-3 text-amber-400/60 flex-shrink-0" />
              <span className="text-xs text-amber-200/70 font-body">{flag}</span>
            </motion.div>
          ))}
        </div>
      )}

      {/* ---- Notice ---- */}
      <div className="flex items-start gap-2 mt-4 ml-[52px] px-3 py-2 rounded-lg bg-white/[0.03]">
        <AlertTriangle className="w-3 h-3 text-white/20 flex-shrink-0 mt-0.5" />
        <p className="text-[10px] text-white/25 font-body leading-relaxed">
          This ticket has been automatically flagged. A qualified support agent should review
          and handle this case before any action is taken.
        </p>
      </div>
    </motion.div>
  );
}
