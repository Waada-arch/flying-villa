'use client';

import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';

interface KeyIssuesProps {
  issues: string[];
}

export default function KeyIssues({ issues }: KeyIssuesProps) {
  if (issues.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="glass-surface rounded-2xl p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <AlertCircle className="w-4 h-4 text-ai-blue-light" />
        <h3 className="text-xs font-heading font-semibold text-white/70 uppercase tracking-wider">
          Key Issues Detected
        </h3>
        <span className="ml-auto text-[10px] text-white/25 font-body">
          {issues.length} issue{issues.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {issues.map((issue, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.35 + i * 0.08 }}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/8 hover:bg-white/8 hover:border-white/12 transition-all duration-200 cursor-default group"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-ai-blue-light group-hover:bg-ai-blue transition-colors" />
            <span className="text-xs text-white/60 font-body group-hover:text-white/80 transition-colors">
              {issue}
            </span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
