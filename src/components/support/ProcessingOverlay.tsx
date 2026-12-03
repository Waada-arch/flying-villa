'use client';

import { useState, useEffect, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { PROCESSING_STAGES } from '@/types/ticket';
import AIOrb from './AIOrb';

export default function ProcessingOverlay() {
  const [currentStage, setCurrentStage] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStage((prev) => {
        if (prev >= PROCESSING_STAGES.length - 1) return prev;
        return prev + 1;
      });
    }, 1800);

    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] bg-deep-space/90 backdrop-blur-xl flex items-center justify-center"
    >
      <div className="flex flex-col items-center gap-8 max-w-md w-full px-6">
        {/* ---- 3D Orb ---- */}
        <div className="w-48 h-48 relative">
          <Canvas camera={{ position: [0, 0, 4], fov: 45 }} dpr={[1, 1.5]}>
            <Suspense fallback={null}>
              <ambientLight intensity={0.3} />
              <AIOrb isProcessing={true} />
            </Suspense>
          </Canvas>

          {/* Pulse rings */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="absolute w-32 h-32 rounded-full border border-ai-blue/20 animate-pulse-ring" />
            <div className="absolute w-32 h-32 rounded-full border border-cyber-purple/15 animate-pulse-ring" style={{ animationDelay: '0.5s' }} />
          </div>
        </div>

        {/* ---- Title ---- */}
        <div className="text-center">
          <h2 className="font-heading font-bold text-xl hologram-text mb-2">
            Analyzing Support Ticket
          </h2>
          <p className="text-white/30 text-xs font-body">
            AI is processing your ticket through multiple analysis stages
          </p>
        </div>

        {/* ---- Processing Stages ---- */}
        <div className="w-full space-y-2.5">
          {PROCESSING_STAGES.map((stage, i) => {
            const status =
              i < currentStage ? 'done' : i === currentStage ? 'active' : 'pending';

            return (
              <motion.div
                key={stage.id}
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-500 ${
                  status === 'active'
                    ? 'glass-surface border-ai-blue/20'
                    : status === 'done'
                    ? 'bg-emerald-500/5 border border-emerald-500/10'
                    : 'bg-white/[0.02] border border-white/5'
                }`}
              >
                {/* Icon */}
                <span className="text-sm w-6 text-center flex-shrink-0">
                  {status === 'done' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" />
                  ) : status === 'active' ? (
                    <Loader2 className="w-4 h-4 text-ai-blue-light animate-spin mx-auto" />
                  ) : (
                    <span className="opacity-30">{stage.icon}</span>
                  )}
                </span>

                {/* Label */}
                <span
                  className={`text-xs font-body transition-colors duration-300 ${
                    status === 'done'
                      ? 'text-emerald-400/70'
                      : status === 'active'
                      ? 'text-white/80'
                      : 'text-white/20'
                  }`}
                >
                  {stage.label}
                </span>

                {/* Status indicator */}
                {status === 'active' && (
                  <motion.div
                    className="ml-auto flex gap-1"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    {[0, 1, 2].map((dot) => (
                      <motion.div
                        key={dot}
                        className="w-1 h-1 rounded-full bg-ai-blue-light"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          delay: dot * 0.2,
                        }}
                      />
                    ))}
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
