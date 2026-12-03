'use client';

import { useRef, Suspense } from 'react';
import { motion } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { Sparkles, Brain, Shield, FileText } from 'lucide-react';
import AIOrb from './AIOrb';
import ThreeScene from './ThreeScene';

interface HeroSectionProps {
  onAnalyzeClick: () => void;
}

export default function HeroSection({ onAnalyzeClick }: HeroSectionProps) {
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden">
      {/* ---- Background Gradient Blobs ---- */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 -left-48 w-[500px] h-[500px] rounded-full bg-ai-blue/8 blur-[150px]" />
        <div className="absolute bottom-1/4 -right-48 w-[500px] h-[500px] rounded-full bg-cyber-purple/8 blur-[150px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full bg-luxury-gold/5 blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* ---- Left: Text Content ---- */}
        <div className="flex flex-col gap-6">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-ai-blue/10 border border-ai-blue/20 text-ai-blue-light text-xs font-medium w-fit"
          >
            <Sparkles className="w-3.5 h-3.5" />
            AI-Powered Analysis Engine
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="font-heading font-bold text-4xl md:text-5xl lg:text-6xl leading-[1.1]"
          >
            <span className="hologram-text">AI-Powered</span>
            <br />
            <span className="text-white">Support Intelligence</span>
          </motion.h1>

          {/* Subheading */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="text-white/40 font-body text-base md:text-lg max-w-lg leading-relaxed"
          >
            Analyze support tickets, detect risks, classify issues, and generate safe
            customer responses — all powered by structured AI.
          </motion.p>

          {/* CTA Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <button
              onClick={onAnalyzeClick}
              className="btn-premium px-8 py-4 text-white text-base font-heading font-semibold inline-flex items-center gap-3 cursor-pointer"
            >
              <Brain className="w-5 h-5" />
              Analyze a Ticket
            </button>
          </motion.div>

          {/* Feature pills */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex flex-wrap gap-3 mt-2"
          >
            {[
              { icon: <FileText className="w-3.5 h-3.5" />, text: 'Structured Output' },
              { icon: <Shield className="w-3.5 h-3.5" />, text: 'Risk Detection' },
              { icon: <Sparkles className="w-3.5 h-3.5" />, text: 'Safe Responses' },
            ].map((pill) => (
              <span
                key={pill.text}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/8 text-white/35 text-[11px] font-body"
              >
                {pill.icon}
                {pill.text}
              </span>
            ))}
          </motion.div>
        </div>

        {/* ---- Right: 3D Visualization ---- */}
        <motion.div
          ref={canvasContainerRef}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="relative h-[400px] lg:h-[500px]"
        >
          {/* Floating info cards */}
          <FloatingCard
            icon="📩"
            label="Ticket"
            color="#3b82f6"
            className="absolute top-8 left-4 z-20"
            delay={1.0}
          />
          <FloatingCard
            icon="🧠"
            label="AI Analysis"
            color="#8b5cf6"
            className="absolute top-20 right-4 z-20"
            delay={1.2}
          />
          <FloatingCard
            icon="🛡️"
            label="Risk Detection"
            color="#f59e0b"
            className="absolute bottom-24 left-8 z-20"
            delay={1.4}
          />
          <FloatingCard
            icon="✅"
            label="Safe Response"
            color="#10b981"
            className="absolute bottom-12 right-8 z-20"
            delay={1.6}
          />

          {/* 3D Canvas */}
          <Canvas
            camera={{ position: [0, 0, 6], fov: 45 }}
            style={{ pointerEvents: 'none' }}
            dpr={[1, 1.5]}
          >
            <Suspense fallback={null}>
              <AIOrb isProcessing={false} />
              <ThreeScene isProcessing={false} />
            </Suspense>
          </Canvas>
        </motion.div>
      </div>
    </section>
  );
}

// ---- Floating Info Card ----
function FloatingCard({
  icon,
  label,
  color,
  className = '',
  delay = 0,
}: {
  icon: string;
  label: string;
  color: string;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: [0, -8, 0] }}
      transition={{
        opacity: { delay, duration: 0.5 },
        y: { delay: delay + 0.5, duration: 4, repeat: Infinity, ease: 'easeInOut' },
      }}
      className={`glass-surface rounded-xl px-3 py-2 flex items-center gap-2 ${className}`}
      style={{ borderColor: `${color}33` }}
    >
      <span className="text-sm">{icon}</span>
      <span className="text-[11px] font-medium text-white/60 font-body">{label}</span>
      <div
        className="w-1.5 h-1.5 rounded-full animate-pulse"
        style={{ background: color }}
      />
    </motion.div>
  );
}
