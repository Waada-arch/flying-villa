// ============================================
// AI SERVICE — MODULAR LLM INTEGRATION
// Supports OpenAI-compatible, OpenRouter, Gemini
// Falls back to local keyword analysis when no API key
// ============================================

import type { TicketAnalysis } from '@/types/ticket';
import { SYSTEM_PROMPT, CORRECTION_PROMPT, buildUserPrompt } from './prompts';
import { validateAnalysis } from './validation';

// ---- Configuration ----
const AI_API_KEY = process.env.AI_API_KEY || '';
const AI_MODEL = process.env.AI_MODEL || 'gpt-4o';
const AI_BASE_URL = process.env.AI_BASE_URL || 'https://api.openai.com/v1';
const MAX_RETRIES = 1;
const TIMEOUT_MS = 30_000;

// ---- Main Entry Point ----
export async function analyzeTicket(ticket: string): Promise<TicketAnalysis> {
  // Use local fallback if no API key configured
  if (!AI_API_KEY) {
    return localFallbackAnalysis(ticket);
  }

  return callAIProvider(ticket);
}

// ---- AI Provider Call ----
async function callAIProvider(ticket: string): Promise<TicketAnalysis> {
  let lastError = '';

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const isRetry = attempt > 0;
      const messages = [
        { role: 'system' as const, content: SYSTEM_PROMPT },
        { role: 'user' as const, content: buildUserPrompt(ticket) },
      ];

      if (isRetry) {
        messages.push({ role: 'user' as const, content: CORRECTION_PROMPT });
      }

      const rawResponse = await fetchChatCompletion(messages);
      const validated = validateAnalysis(rawResponse);

      if (validated.success) {
        return validated.data;
      }

      lastError = validated.error;
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Unknown AI service error';
    }
  }

  throw new Error(`AI analysis failed after ${MAX_RETRIES + 1} attempts: ${lastError}`);
}

// ---- OpenAI-Compatible Chat Completion ----
async function fetchChatCompletion(
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[]
): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(`${AI_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${AI_API_KEY}`,
      },
      body: JSON.stringify({
        model: AI_MODEL,
        messages,
        temperature: 0.3,
        max_tokens: 2000,
        response_format: { type: 'json_object' },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorBody = await response.text().catch(() => '');
      if (response.status === 429) {
        throw new Error('Rate limit exceeded. Please try again in a moment.');
      }
      if (response.status === 401 || response.status === 403) {
        throw new Error('AI API authentication failed. Check your API key.');
      }
      throw new Error(`AI API error (${response.status}): ${errorBody.slice(0, 200)}`);
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;

    if (!content || typeof content !== 'string') {
      throw new Error('AI returned an empty response.');
    }

    return content;
  } finally {
    clearTimeout(timeout);
  }
}

// ============================================
// LOCAL FALLBACK — Keyword-based analysis
// Used when no AI API key is configured
// ============================================

function localFallbackAnalysis(ticket: string): TicketAnalysis {
  const lower = ticket.toLowerCase();

  // ---- Category Detection ----
  const categoryPatterns: [string[], string, string][] = [
    [['hack', 'breach', 'unauthorized', 'someone else', 'compromised', 'security'], 'Security Concern', 'Account Security'],
    [['password', 'reset password', 'forgot password', 'can\'t log in', 'login', 'locked out'], 'Account Access', 'Login Issue'],
    [['charged twice', 'double charge', 'billing', 'invoice', 'overcharged'], 'Billing', 'Incorrect Charge'],
    [['payment', 'transaction', 'payment failed', 'declined'], 'Payment', 'Payment Processing'],
    [['refund', 'money back', 'reimbursement', 'return'], 'Refund Request', 'Refund Processing'],
    [['subscription', 'plan', 'upgrade', 'downgrade', 'cancel subscription'], 'Subscription', 'Plan Management'],
    [['delivery', 'shipping', 'package', 'track', 'not received', 'delayed'], 'Delivery Issue', 'Shipping Delay'],
    [['bug', 'error', 'crash', 'broken', 'not working', 'issue', 'problem'], 'Technical Issue', 'Software Bug'],
    [['feature', 'suggestion', 'would be great', 'wish', 'add', 'improve'], 'Feature Request', 'Enhancement'],
    [['complaint', 'terrible', 'worst', 'disappointed', 'unacceptable'], 'Complaint', 'Service Complaint'],
    [['product', 'defective', 'damaged', 'quality'], 'Product Issue', 'Product Quality'],
  ];

  let category = 'General Inquiry';
  let subcategory = 'General';

  for (const [keywords, cat, sub] of categoryPatterns) {
    if (keywords.some((kw) => lower.includes(kw))) {
      category = cat;
      subcategory = sub;
      break;
    }
  }

  // ---- Priority Detection ----
  let priority: 'Low' | 'Medium' | 'High' | 'Critical' = 'Medium';
  const criticalKeywords = ['hack', 'breach', 'unauthorized', 'security', 'compromised', 'emergency', 'immediately', 'urgent'];
  const highKeywords = ['charged twice', 'refund', 'payment failed', 'locked out', 'can\'t access', 'not working'];
  const lowKeywords = ['feature', 'suggestion', 'would be great', 'curious', 'wondering'];

  if (criticalKeywords.some((kw) => lower.includes(kw))) priority = 'Critical';
  else if (highKeywords.some((kw) => lower.includes(kw))) priority = 'High';
  else if (lowKeywords.some((kw) => lower.includes(kw))) priority = 'Low';

  // ---- Sentiment Detection ----
  let sentiment: 'Positive' | 'Neutral' | 'Frustrated' | 'Angry' | 'Urgent' = 'Neutral';
  const angryWords = ['terrible', 'worst', 'angry', 'furious', 'outraged', 'ridiculous', 'unacceptable'];
  const frustratedWords = ['frustrated', 'annoying', 'disappointing', 'struggling', 'can\'t believe'];
  const urgentWords = ['immediately', 'urgent', 'asap', 'right now', 'emergency'];
  const positiveWords = ['love', 'great', 'amazing', 'thank', 'appreciate', 'wonderful'];

  if (angryWords.some((w) => lower.includes(w))) sentiment = 'Angry';
  else if (urgentWords.some((w) => lower.includes(w))) sentiment = 'Urgent';
  else if (frustratedWords.some((w) => lower.includes(w))) sentiment = 'Frustrated';
  else if (positiveWords.some((w) => lower.includes(w))) sentiment = 'Positive';

  // ---- Key Issues ----
  const key_issues: string[] = [];
  const issuePatterns: [string[], string][] = [
    [['can\'t log in', 'cannot log in', 'unable to log in', 'locked out'], 'Unable to access account'],
    [['password', 'reset'], 'Password reset issue'],
    [['charged twice', 'double charge', 'overcharged'], 'Incorrect billing charge'],
    [['refund', 'money back'], 'Refund requested'],
    [['not working', 'broken', 'error', 'bug'], 'Feature or service not functioning'],
    [['hack', 'unauthorized', 'someone else', 'breach'], 'Potential security breach'],
    [['delivery', 'not received', 'shipping'], 'Delivery/shipping problem'],
    [['slow', 'performance'], 'Performance issue'],
    [['data', 'lost', 'missing'], 'Data loss concern'],
  ];

  for (const [keywords, issue] of issuePatterns) {
    if (keywords.some((kw) => lower.includes(kw))) {
      key_issues.push(issue);
    }
  }

  if (key_issues.length === 0) key_issues.push('Customer requires assistance');
  if (sentiment === 'Frustrated' || sentiment === 'Angry') {
    key_issues.push('Customer expressing ' + sentiment.toLowerCase() + ' sentiment');
  }

  // ---- Entity Extraction ----
  const orderMatch = lower.match(/(?:order|order\s*#|order\s*id)[:\s]*([A-Z0-9-]+)/i);
  const accountMatch = lower.match(/(?:account|account\s*#|account\s*id)[:\s]*([A-Z0-9-]+)/i);

  // ---- Human Review ----
  const securityKeywords = ['hack', 'breach', 'unauthorized', 'fraud', 'stolen', 'compromised', 'threat', 'legal'];
  const requires_human_review = securityKeywords.some((kw) => lower.includes(kw));

  const risk_flags: string[] = [];
  if (lower.includes('hack') || lower.includes('unauthorized') || lower.includes('breach')) {
    risk_flags.push('Possible account compromise');
  }
  if (lower.includes('security')) risk_flags.push('Sensitive security issue');
  if (lower.includes('fraud') || lower.includes('stolen')) risk_flags.push('Potential fraud detected');
  if (lower.includes('legal') || lower.includes('lawyer') || lower.includes('sue')) risk_flags.push('Legal escalation risk');
  if (lower.includes('threat')) risk_flags.push('Customer threat detected');

  // ---- Summary ----
  const summary = `Customer submitted a ${category.toLowerCase()} ticket${
    priority === 'Critical' ? ' requiring immediate attention' : ''
  }. ${key_issues[0]}.`;

  // ---- Customer Intent ----
  const intent_map: Record<string, string> = {
    'Security Concern': 'Secure their account and investigate unauthorized access',
    'Account Access': 'Regain access to their account',
    'Billing': 'Resolve an incorrect billing charge',
    'Payment': 'Fix a payment processing issue',
    'Refund Request': 'Obtain a refund for their purchase',
    'Subscription': 'Modify or manage their subscription',
    'Delivery Issue': 'Track or resolve a delivery problem',
    'Technical Issue': 'Get a technical problem resolved',
    'Feature Request': 'Suggest a product improvement',
    'Complaint': 'Express dissatisfaction and seek resolution',
    'Product Issue': 'Report and resolve a product problem',
  };
  const customer_intent = intent_map[category] || 'Get assistance with their inquiry';

  // ---- Recommended Action ----
  const action_map: Record<string, string> = {
    'Security Concern': 'Immediately escalate to the security team. Lock the account if necessary and initiate an investigation.',
    'Account Access': 'Verify customer identity and assist with account recovery or password reset.',
    'Billing': 'Review the billing records, verify the charge, and initiate correction if confirmed.',
    'Payment': 'Check payment gateway logs and assist with payment processing.',
    'Refund Request': 'Review the refund request against policy and escalate for approval if warranted.',
    'Subscription': 'Review the subscription details and assist with the requested changes.',
    'Delivery Issue': 'Check tracking information and coordinate with the shipping provider.',
    'Technical Issue': 'Reproduce the issue, check known bugs, and escalate to the engineering team if needed.',
    'Feature Request': 'Log the feature request and acknowledge the customer\'s suggestion.',
    'Complaint': 'Acknowledge the complaint, investigate the root cause, and provide a resolution plan.',
    'Product Issue': 'Assess the product issue and arrange replacement or repair as appropriate.',
  };
  const recommended_action = action_map[category] || 'Review the inquiry and provide appropriate assistance.';

  // ---- Draft Response ----
  let draft_response = 'Thank you for contacting support. ';

  if (sentiment === 'Angry' || sentiment === 'Frustrated') {
    draft_response += 'I understand how frustrating this experience must be, and I sincerely apologize for the inconvenience. ';
  } else if (sentiment === 'Urgent') {
    draft_response += 'I understand the urgency of your situation and want to assure you that we are treating this as a priority. ';
  } else {
    draft_response += 'We appreciate you reaching out to us. ';
  }

  if (requires_human_review) {
    draft_response +=
      'Given the nature of your concern, I am escalating this to our specialized team for immediate review. A senior support representative will be in touch with you shortly. ';
    draft_response +=
      'In the meantime, please do not share any sensitive credentials. If you suspect unauthorized account access, we recommend changing your password immediately.';
  } else {
    draft_response += `We are reviewing the details you provided regarding your ${category.toLowerCase()} concern. `;
    draft_response +=
      'Our team will take the appropriate next steps to resolve this matter. If we need any additional information, we will contact you directly. ';
    draft_response += 'Thank you for your patience.';
  }

  return {
    summary,
    category: category as TicketAnalysis['category'],
    subcategory,
    priority,
    sentiment,
    customer_intent,
    key_issues,
    entities: {
      product: null,
      order_id: orderMatch?.[1] || null,
      account_id: accountMatch?.[1] || null,
    },
    recommended_action,
    requires_human_review,
    risk_flags,
    confidence_score: requires_human_review ? 0.85 : 0.78,
    draft_response,
  };
}
