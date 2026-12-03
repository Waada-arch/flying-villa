'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquarePlus,
  Star,
  Send,
  CheckCircle2,
  ChevronDown,
  Headphones,
  Mail,
  Clock,
  Sparkles,
  ArrowLeft,
  ThumbsUp,
  AlertCircle,
  Bug,
  Lightbulb,
  HelpCircle,
} from 'lucide-react';
import GlassPanel from '@/components/ui/GlassPanel';
import HologramText from '@/components/ui/HologramText';

// ---- Types ----
type FeedbackCategory = 'general' | 'bug' | 'suggestion' | 'course' | 'support';
type FeedbackPriority = 'low' | 'medium' | 'high';

interface FeedbackEntry {
  id: string;
  category: FeedbackCategory;
  priority: FeedbackPriority;
  subject: string;
  message: string;
  rating: number;
  userName: string;
  userEmail: string;
  createdAt: string;
}

interface FAQItem {
  question: string;
  answer: string;
}

// ---- Constants ----
const CATEGORY_CONFIG: Record<
  FeedbackCategory,
  { label: string; icon: React.ReactNode; color: string; bgColor: string }
> = {
  general: {
    label: 'General Feedback',
    icon: <ThumbsUp className="w-4 h-4" />,
    color: '#3B82F6',
    bgColor: 'rgba(59, 130, 246, 0.15)',
  },
  bug: {
    label: 'Bug Report',
    icon: <Bug className="w-4 h-4" />,
    color: '#EF4444',
    bgColor: 'rgba(239, 68, 68, 0.15)',
  },
  suggestion: {
    label: 'Feature Suggestion',
    icon: <Lightbulb className="w-4 h-4" />,
    color: '#F5C451',
    bgColor: 'rgba(245, 196, 81, 0.15)',
  },
  course: {
    label: 'Course Feedback',
    icon: <Star className="w-4 h-4" />,
    color: '#8B5CF6',
    bgColor: 'rgba(139, 92, 246, 0.15)',
  },
  support: {
    label: 'Support Request',
    icon: <Headphones className="w-4 h-4" />,
    color: '#10B981',
    bgColor: 'rgba(16, 185, 129, 0.15)',
  },
};

const FAQ_DATA: FAQItem[] = [
  {
    question: 'How do I enroll in a course?',
    answer:
      'Navigate to the 3D villa and click on any course room to view its details. Click "Enter Room" to start learning. Your progress is tracked automatically.',
  },
  {
    question: 'Can I download my certificate?',
    answer:
      'Yes! Once you complete a course (100% video progress), your certificate is auto-generated. Scroll to the Certificate Vault at the bottom of the villa to download it.',
  },
  {
    question: 'How do I reset my password?',
    answer:
      'Currently, the villa uses a simplified authentication system. If you forgot your password, please register a new account or contact support.',
  },
  {
    question: 'Are the courses free?',
    answer:
      'All courses in the Flying AI Learning Villa are currently free! We offer premium AI, Python, DevOps, Ethical Hacking, and Data Science courses at no cost.',
  },
  {
    question: 'How do I track my learning progress?',
    answer:
      'Click the "Dashboard" button in the top navigation bar to see your overall progress, course completion stats, and learning analytics.',
  },
  {
    question: 'Can I use the platform on mobile?',
    answer:
      'The villa is optimized for desktop browsers for the best 3D experience. Mobile support is available with a simplified 2D interface.',
  },
];

const STORAGE_KEY = 'villa_feedback';

function getSavedFeedback(): FeedbackEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveFeedback(entries: FeedbackEntry[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

// ---- Star Rating Component ----
function StarRating({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const [hovered, setHovered] = useState(0);

  return (
    <div className="flex gap-1.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <motion.button
          key={star}
          type="button"
          whileHover={{ scale: 1.25 }}
          whileTap={{ scale: 0.9 }}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(star)}
          className="cursor-pointer transition-colors duration-200"
        >
          <Star
            className="w-7 h-7"
            fill={(hovered || value) >= star ? '#F5C451' : 'transparent'}
            stroke={(hovered || value) >= star ? '#F5C451' : 'rgba(255,255,255,0.2)'}
          />
        </motion.button>
      ))}
    </div>
  );
}

// ---- FAQ Accordion ----
function FAQAccordion({ item, index }: { item: FAQItem; index: number }) {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
    >
      <GlassPanel
        className="p-0 overflow-hidden"
        hover
        onClick={() => setOpen(!open)}
      >
        <div className="flex items-center justify-between p-4 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-ai-blue/10 flex items-center justify-center">
              <HelpCircle className="w-4 h-4 text-ai-blue-light" />
            </div>
            <span className="text-sm font-medium text-white/80 text-left">
              {item.question}
            </span>
          </div>
          <motion.div
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.3 }}
            className="flex-shrink-0"
          >
            <ChevronDown className="w-4 h-4 text-white/30" />
          </motion.div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-4 pt-0 text-xs text-white/50 leading-relaxed border-t border-white/5 pt-3 ml-11">
                {item.answer}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </GlassPanel>
    </motion.div>
  );
}

// ---- Main Customer Service Page ----
export default function CustomerServicePage({
  userName,
  userEmail,
  onBack,
}: {
  userName: string;
  userEmail: string;
  onBack: () => void;
}) {
  const [activeTab, setActiveTab] = useState<'feedback' | 'faq' | 'contact'>('feedback');
  const [category, setCategory] = useState<FeedbackCategory>('general');
  const [priority, setPriority] = useState<FeedbackPriority>('medium');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [rating, setRating] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = useCallback(() => {
    setCategory('general');
    setPriority('medium');
    setSubject('');
    setMessage('');
    setRating(0);
    setSubmitted(false);
  }, []);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!subject.trim() || !message.trim()) return;

      setIsSubmitting(true);

      // Simulate a small delay for UX
      setTimeout(() => {
        const entry: FeedbackEntry = {
          id: 'fb_' + Date.now().toString(36),
          category,
          priority,
          subject: subject.trim(),
          message: message.trim(),
          rating,
          userName,
          userEmail,
          createdAt: new Date().toISOString(),
        };

        const existing = getSavedFeedback();
        existing.unshift(entry);
        saveFeedback(existing);

        setIsSubmitting(false);
        setSubmitted(true);
      }, 1200);
    },
    [category, priority, subject, message, rating, userName, userEmail]
  );

  const tabs = [
    { id: 'feedback' as const, label: 'Send Feedback', icon: <MessageSquarePlus className="w-4 h-4" /> },
    { id: 'faq' as const, label: 'FAQ', icon: <HelpCircle className="w-4 h-4" /> },
    { id: 'contact' as const, label: 'Contact Us', icon: <Headphones className="w-4 h-4" /> },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] bg-deep-space/95 backdrop-blur-xl overflow-y-auto scrollbar-villa"
    >
      {/* ---- Background Decorations ---- */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 -left-32 w-96 h-96 rounded-full bg-ai-blue/5 blur-[120px]" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 rounded-full bg-cyber-purple/5 blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-luxury-gold/3 blur-[160px]" />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 py-8 md:py-12">
        {/* ---- Header ---- */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onBack}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/50 hover:text-white text-xs transition-all border border-white/5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden md:inline">Back to Villa</span>
            </motion.button>
            <div>
              <HologramText as="h1" className="text-xl md:text-2xl">
                Customer Service
              </HologramText>
              <p className="text-white/30 text-xs font-body mt-1">
                We&apos;re here to help you learn better
              </p>
            </div>
          </div>
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
            className="text-3xl"
          >
            🎧
          </motion.div>
        </motion.div>

        {/* ---- Tab Navigation ---- */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex gap-2 mb-8"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id === 'feedback') resetForm();
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium transition-all duration-300 cursor-pointer border ${
                activeTab === tab.id
                  ? 'bg-ai-blue/15 text-ai-blue-light border-ai-blue/30 shadow-glow-blue'
                  : 'bg-white/5 text-white/40 hover:text-white/60 hover:bg-white/8 border-white/5'
              }`}
            >
              {tab.icon}
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </motion.div>

        {/* ---- TAB: Feedback Form ---- */}
        <AnimatePresence mode="wait">
          {activeTab === 'feedback' && (
            <motion.div
              key="feedback"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
            >
              {submitted ? (
                /* ---- Success State ---- */
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center py-20 text-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                    className="w-20 h-20 rounded-full bg-emerald-500/15 flex items-center justify-center mb-6"
                  >
                    <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                  </motion.div>
                  <HologramText as="h2" className="text-2xl mb-3">
                    Thank You!
                  </HologramText>
                  <p className="text-white/40 text-sm font-body max-w-md mb-8">
                    Your feedback has been submitted successfully. We appreciate your input
                    and will use it to improve the Flying AI Learning Villa experience.
                  </p>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={resetForm}
                    className="btn-premium px-6 py-3 text-white text-sm inline-flex items-center gap-2"
                  >
                    <MessageSquarePlus className="w-4 h-4" />
                    Send More Feedback
                  </motion.button>
                </motion.div>
              ) : (
                /* ---- Feedback Form ---- */
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Category Selection */}
                  <div>
                    <label className="block text-xs text-white/40 font-body mb-3 tracking-wide uppercase">
                      Category
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                      {(Object.entries(CATEGORY_CONFIG) as [FeedbackCategory, typeof CATEGORY_CONFIG[FeedbackCategory]][]).map(
                        ([key, config]) => (
                          <motion.button
                            key={key}
                            type="button"
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => setCategory(key)}
                            className={`flex flex-col items-center gap-2 p-3 rounded-xl text-xs transition-all duration-300 cursor-pointer border ${
                              category === key
                                ? 'border-opacity-40 shadow-lg'
                                : 'bg-white/5 text-white/40 border-white/5 hover:bg-white/8'
                            }`}
                            style={
                              category === key
                                ? {
                                    background: config.bgColor,
                                    color: config.color,
                                    borderColor: config.color,
                                  }
                                : {}
                            }
                          >
                            {config.icon}
                            <span className="font-medium text-center leading-tight">
                              {config.label}
                            </span>
                          </motion.button>
                        )
                      )}
                    </div>
                  </div>

                  {/* Rating */}
                  <GlassPanel className="p-4">
                    <label className="block text-xs text-white/40 font-body mb-3 tracking-wide uppercase">
                      How would you rate your experience?
                    </label>
                    <StarRating value={rating} onChange={setRating} />
                  </GlassPanel>

                  {/* Priority */}
                  <div>
                    <label className="block text-xs text-white/40 font-body mb-3 tracking-wide uppercase">
                      Priority
                    </label>
                    <div className="flex gap-2">
                      {(['low', 'medium', 'high'] as FeedbackPriority[]).map((p) => {
                        const colors = {
                          low: { active: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30', dot: 'bg-emerald-400' },
                          medium: { active: 'bg-amber-500/15 text-amber-400 border-amber-500/30', dot: 'bg-amber-400' },
                          high: { active: 'bg-red-500/15 text-red-400 border-red-500/30', dot: 'bg-red-400' },
                        };
                        return (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setPriority(p)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer border ${
                              priority === p
                                ? colors[p].active
                                : 'bg-white/5 text-white/40 border-white/5 hover:bg-white/8'
                            }`}
                          >
                            <div className={`w-2 h-2 rounded-full ${priority === p ? colors[p].dot : 'bg-white/20'}`} />
                            {p.charAt(0).toUpperCase() + p.slice(1)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Subject */}
                  <div>
                    <label className="block text-xs text-white/40 font-body mb-2 tracking-wide uppercase">
                      Subject
                    </label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Brief summary of your feedback..."
                      required
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-white/20 font-body focus:outline-none focus:border-ai-blue/50 focus:bg-white/8 transition-all duration-300"
                    />
                  </div>

                  {/* Message */}
                  <div>
                    <label className="block text-xs text-white/40 font-body mb-2 tracking-wide uppercase">
                      Message
                    </label>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us more about your experience, issue, or suggestion..."
                      required
                      rows={5}
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-white/20 font-body focus:outline-none focus:border-ai-blue/50 focus:bg-white/8 transition-all duration-300 resize-none scrollbar-villa"
                    />
                  </div>

                  {/* Submit */}
                  <div className="flex items-center justify-between pt-2">
                    <p className="text-[10px] text-white/20 font-body">
                      Submitting as <span className="text-white/40">{userName}</span>
                    </p>
                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      disabled={isSubmitting || !subject.trim() || !message.trim()}
                      className="btn-premium px-6 py-3 text-white text-sm inline-flex items-center gap-2 disabled:opacity-40 disabled:pointer-events-none"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          Submit Feedback
                        </>
                      )}
                    </motion.button>
                  </div>
                </form>
              )}
            </motion.div>
          )}

          {/* ---- TAB: FAQ ---- */}
          {activeTab === 'faq' && (
            <motion.div
              key="faq"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="space-y-3"
            >
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 text-luxury-gold" />
                <span className="text-xs text-white/40 font-body">
                  Frequently Asked Questions
                </span>
              </div>
              {FAQ_DATA.map((item, i) => (
                <FAQAccordion key={i} item={item} index={i} />
              ))}

              <GlassPanel className="p-5 mt-6" glow="blue">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-ai-blue-light flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-white/70 mb-1">
                      Can&apos;t find what you&apos;re looking for?
                    </p>
                    <p className="text-xs text-white/40 font-body">
                      Switch to the &quot;Send Feedback&quot; tab to submit a support request,
                      or reach out through our contact options.
                    </p>
                  </div>
                </div>
              </GlassPanel>
            </motion.div>
          )}

          {/* ---- TAB: Contact Us ---- */}
          {activeTab === 'contact' && (
            <motion.div
              key="contact"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Contact Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    icon: <Mail className="w-6 h-6" />,
                    title: 'Email Support',
                    detail: 'support@flyingvilla.ai',
                    sub: 'Response within 24 hours',
                    color: '#3B82F6',
                  },
                  {
                    icon: <Headphones className="w-6 h-6" />,
                    title: 'Live Chat',
                    detail: 'AI Assistant',
                    sub: 'Available 24/7 in the villa',
                    color: '#8B5CF6',
                  },
                  {
                    icon: <Clock className="w-6 h-6" />,
                    title: 'Working Hours',
                    detail: 'Mon – Sat',
                    sub: '9:00 AM – 6:00 PM IST',
                    color: '#10B981',
                  },
                ].map((card, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <GlassPanel className="p-6 text-center" hover>
                      <div
                        className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center"
                        style={{
                          background: `linear-gradient(135deg, ${card.color}22, ${card.color}11)`,
                          border: `1px solid ${card.color}33`,
                        }}
                      >
                        <div style={{ color: card.color }}>{card.icon}</div>
                      </div>
                      <h3 className="text-sm font-heading font-semibold text-white/80 mb-1">
                        {card.title}
                      </h3>
                      <p className="text-xs text-white/50 font-body font-medium mb-0.5">
                        {card.detail}
                      </p>
                      <p className="text-[10px] text-white/25 font-body">{card.sub}</p>
                    </GlassPanel>
                  </motion.div>
                ))}
              </div>

              {/* Quick Contact Form */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
              >
                <GlassPanel heavy className="p-6 md:p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-ai-blue/20 to-cyber-purple/20 flex items-center justify-center border border-white/10">
                      <Send className="w-5 h-5 text-ai-blue-light" />
                    </div>
                    <div>
                      <h3 className="text-sm font-heading font-semibold text-white/80">
                        Quick Message
                      </h3>
                      <p className="text-[10px] text-white/30 font-body">
                        Send us a direct message
                      </p>
                    </div>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setActiveTab('feedback');
                    }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        defaultValue={userName}
                        placeholder="Your name"
                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-white/20 font-body focus:outline-none focus:border-ai-blue/50 transition-all"
                      />
                      <input
                        type="email"
                        defaultValue={userEmail}
                        placeholder="Your email"
                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-white/20 font-body focus:outline-none focus:border-ai-blue/50 transition-all"
                      />
                    </div>
                    <textarea
                      placeholder="How can we help you?"
                      rows={4}
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-white/20 font-body focus:outline-none focus:border-ai-blue/50 transition-all resize-none scrollbar-villa"
                    />
                    <div className="flex justify-end">
                      <motion.button
                        type="submit"
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        className="btn-premium px-5 py-2.5 text-white text-xs inline-flex items-center gap-2"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Send Message
                      </motion.button>
                    </div>
                  </form>
                </GlassPanel>
              </motion.div>

              {/* Support Guarantee Banner */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <GlassPanel className="p-5" glow="gold">
                  <div className="flex items-center gap-4">
                    <motion.div
                      animate={{ rotate: [0, 360] }}
                      transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                      className="text-3xl flex-shrink-0"
                    >
                      ⭐
                    </motion.div>
                    <div>
                      <HologramText as="h3" variant="gold" className="text-sm mb-1">
                        Premium Support Guarantee
                      </HologramText>
                      <p className="text-xs text-white/40 font-body">
                        Every learner deserves excellent support. We guarantee a response
                        within 24 hours for all feedback and support requests.
                      </p>
                    </div>
                  </div>
                </GlassPanel>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
