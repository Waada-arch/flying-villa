// ============================================
// TICKET ANALYSIS TYPES — AI SUPPORT TICKET ASSISTANT
// Structured output schema for AI analysis
// ============================================

// ---- Category Types ----
export type TicketCategory =
  | 'Technical Issue'
  | 'Billing'
  | 'Payment'
  | 'Account Access'
  | 'Password Reset'
  | 'Product Issue'
  | 'Delivery Issue'
  | 'Refund Request'
  | 'Subscription'
  | 'Complaint'
  | 'Feature Request'
  | 'General Inquiry'
  | 'Security Concern'
  | 'Other';

// ---- Priority ----
export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Critical';

// ---- Sentiment ----
export type TicketSentiment = 'Positive' | 'Neutral' | 'Frustrated' | 'Angry' | 'Urgent';

// ---- Entities extracted from ticket ----
export interface TicketEntities {
  product: string | null;
  order_id: string | null;
  account_id: string | null;
}

// ---- Full AI Analysis Schema ----
export interface TicketAnalysis {
  summary: string;
  category: TicketCategory;
  subcategory: string;
  priority: TicketPriority;
  sentiment: TicketSentiment;
  customer_intent: string;
  key_issues: string[];
  entities: TicketEntities;
  recommended_action: string;
  requires_human_review: boolean;
  risk_flags: string[];
  confidence_score: number;
  draft_response: string;
}

// ---- API Response Wrapper ----
export interface AnalysisResponse {
  success: boolean;
  data?: TicketAnalysis;
  error?: string;
}

// ---- Sample Ticket ----
export interface SampleTicket {
  id: string;
  title: string;
  text: string;
  expectedCategory: TicketCategory;
  expectedPriority: TicketPriority;
}

// ---- Processing Stage (for loading animation) ----
export type ProcessingStage =
  | 'understanding'
  | 'categorizing'
  | 'sentiment'
  | 'risk'
  | 'response'
  | 'validating'
  | 'complete';

export interface ProcessingStageInfo {
  id: ProcessingStage;
  label: string;
  icon: string;
}

export const PROCESSING_STAGES: ProcessingStageInfo[] = [
  { id: 'understanding', label: 'Understanding customer request', icon: '🧠' },
  { id: 'categorizing', label: 'Detecting category', icon: '📂' },
  { id: 'sentiment', label: 'Analyzing sentiment', icon: '💭' },
  { id: 'risk', label: 'Assessing risk', icon: '🛡️' },
  { id: 'response', label: 'Generating safe response', icon: '✍️' },
  { id: 'validating', label: 'Validating AI output', icon: '✅' },
];
