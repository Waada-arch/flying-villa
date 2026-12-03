// ============================================
// VALIDATION — AI OUTPUT & INPUT VALIDATION
// Uses Zod for runtime schema validation
// ============================================

import { z } from 'zod';
import type { TicketAnalysis } from '@/types/ticket';

// ---- Input Validation ----
export const MIN_TICKET_LENGTH = 20;
export const MAX_TICKET_LENGTH = 10_000;

export function validateTicketInput(ticket: string): {
  valid: boolean;
  error?: string;
  sanitized?: string;
} {
  if (!ticket || typeof ticket !== 'string') {
    return { valid: false, error: 'Please enter a support ticket before analyzing.' };
  }

  const trimmed = ticket.trim();

  if (trimmed.length === 0) {
    return { valid: false, error: 'Please enter a support ticket before analyzing.' };
  }

  if (trimmed.length < MIN_TICKET_LENGTH) {
    return {
      valid: false,
      error: `Ticket must be at least ${MIN_TICKET_LENGTH} characters. Please provide more detail.`,
    };
  }

  if (trimmed.length > MAX_TICKET_LENGTH) {
    return {
      valid: false,
      error: `Ticket exceeds maximum length of ${MAX_TICKET_LENGTH.toLocaleString()} characters.`,
    };
  }

  return { valid: true, sanitized: trimmed };
}

// ---- Zod Schema for AI Output ----
const CATEGORIES = [
  'Technical Issue',
  'Billing',
  'Payment',
  'Account Access',
  'Password Reset',
  'Product Issue',
  'Delivery Issue',
  'Refund Request',
  'Subscription',
  'Complaint',
  'Feature Request',
  'General Inquiry',
  'Security Concern',
  'Other',
] as const;

const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'] as const;
const SENTIMENTS = ['Positive', 'Neutral', 'Frustrated', 'Angry', 'Urgent'] as const;

export const TicketAnalysisSchema = z.object({
  summary: z.string().min(1, 'Summary is required'),
  category: z.enum(CATEGORIES),
  subcategory: z.string().min(1, 'Subcategory is required'),
  priority: z.enum(PRIORITIES),
  sentiment: z.enum(SENTIMENTS),
  customer_intent: z.string().min(1, 'Customer intent is required'),
  key_issues: z.array(z.string()).min(1, 'At least one key issue is required'),
  entities: z.object({
    product: z.string().nullable(),
    order_id: z.string().nullable(),
    account_id: z.string().nullable(),
  }),
  recommended_action: z.string().min(1, 'Recommended action is required'),
  requires_human_review: z.boolean(),
  risk_flags: z.array(z.string()),
  confidence_score: z.number().min(0).max(1),
  draft_response: z.string().min(1, 'Draft response is required'),
});

// ---- Safe JSON Parsing ----
export function safeParseJSON(raw: string): Record<string, unknown> | null {
  // Try direct parse first
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Continue to extraction methods
  }

  // Try to extract JSON from markdown code fences
  const fenceMatch = raw.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
  if (fenceMatch?.[1]) {
    try {
      const parsed = JSON.parse(fenceMatch[1].trim());
      if (typeof parsed === 'object' && parsed !== null) return parsed;
    } catch {
      // Continue
    }
  }

  // Try to find JSON object boundaries
  const firstBrace = raw.indexOf('{');
  const lastBrace = raw.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    try {
      const parsed = JSON.parse(raw.slice(firstBrace, lastBrace + 1));
      if (typeof parsed === 'object' && parsed !== null) return parsed;
    } catch {
      // Failed all attempts
    }
  }

  return null;
}

// ---- Validate AI Analysis Output ----
export function validateAnalysis(
  rawResponse: string
): { success: true; data: TicketAnalysis } | { success: false; error: string } {
  const parsed = safeParseJSON(rawResponse);

  if (!parsed) {
    return { success: false, error: 'AI returned invalid JSON. Unable to parse response.' };
  }

  const result = TicketAnalysisSchema.safeParse(parsed);

  if (result.success) {
    return { success: true, data: result.data as TicketAnalysis };
  }

  // Build human-readable error
  const issues = result.error.issues
    .slice(0, 3)
    .map((i) => `${i.path.join('.')}: ${i.message}`)
    .join('; ');

  return {
    success: false,
    error: `AI output validation failed: ${issues}`,
  };
}
