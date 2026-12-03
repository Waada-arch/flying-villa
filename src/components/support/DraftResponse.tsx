'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  MessageSquare,
  Copy,
  Check,
  Pencil,
  RefreshCw,
} from 'lucide-react';

interface DraftResponseProps {
  response: string;
  onRegenerate: () => void;
  isRegenerating: boolean;
}

export default function DraftResponse({
  response,
  onRegenerate,
  isRegenerating,
}: DraftResponseProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedResponse, setEditedResponse] = useState(response);
  const [copied, setCopied] = useState(false);

  const currentResponse = isEditing ? editedResponse : response;

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(currentResponse);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for non-secure contexts
      const textArea = document.createElement('textarea');
      textArea.value = currentResponse;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [currentResponse]);

  const handleToggleEdit = useCallback(() => {
    if (!isEditing) {
      setEditedResponse(response);
    }
    setIsEditing(!isEditing);
  }, [isEditing, response]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
      className="glass-surface rounded-2xl p-5"
    >
      {/* ---- Header ---- */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-heading font-semibold text-white/70 uppercase tracking-wider">
            Draft Response
          </h3>
          {isEditing && (
            <span className="px-2 py-0.5 rounded-md bg-ai-blue/15 border border-ai-blue/20 text-[10px] text-ai-blue-light font-medium">
              Editing
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {/* Copy */}
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/40 hover:text-white/70 text-[11px] transition-all border border-white/5 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                Copy
              </>
            )}
          </button>

          {/* Edit */}
          <button
            onClick={handleToggleEdit}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] transition-all border cursor-pointer ${
              isEditing
                ? 'bg-ai-blue/15 text-ai-blue-light border-ai-blue/20'
                : 'bg-white/5 hover:bg-white/10 text-white/40 hover:text-white/70 border-white/5'
            }`}
          >
            <Pencil className="w-3 h-3" />
            {isEditing ? 'Done' : 'Edit'}
          </button>

          {/* Regenerate */}
          <button
            onClick={onRegenerate}
            disabled={isRegenerating}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/40 hover:text-white/70 text-[11px] transition-all border border-white/5 cursor-pointer disabled:opacity-30 disabled:pointer-events-none"
          >
            <RefreshCw className={`w-3 h-3 ${isRegenerating ? 'animate-spin' : ''}`} />
            Regenerate
          </button>
        </div>
      </div>

      {/* ---- Response Content ---- */}
      {isEditing ? (
        <textarea
          value={editedResponse}
          onChange={(e) => setEditedResponse(e.target.value)}
          className="w-full min-h-[140px] px-4 py-3 rounded-xl bg-white/5 border border-ai-blue/20 text-sm text-white/80 font-body leading-relaxed focus:outline-none focus:border-ai-blue/40 transition-all resize-none scrollbar-villa"
        />
      ) : (
        <div className="px-4 py-3 rounded-xl bg-white/[0.03] border border-white/5">
          <p className="text-sm text-white/65 font-body leading-relaxed whitespace-pre-wrap">
            {currentResponse}
          </p>
        </div>
      )}

      {/* ---- Footer Note ---- */}
      <p className="text-[10px] text-white/20 font-body mt-3">
        ⚡ AI-generated draft. Review and customize before sending to the customer.
      </p>
    </motion.div>
  );
}
