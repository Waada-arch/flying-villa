// ============================================
// API ROUTE — POST /support/api/analyze
// Accepts a ticket, returns structured AI analysis
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { analyzeTicket } from '@/lib/support/ai';
import { validateTicketInput } from '@/lib/support/validation';

export async function POST(request: NextRequest) {
  try {
    // ---- Parse request body ----
    let body: { ticket?: string };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid request body. Expected JSON with a "ticket" field.' },
        { status: 400 }
      );
    }

    const { ticket } = body;

    // ---- Validate input ----
    const validation = validateTicketInput(ticket || '');
    if (!validation.valid || !validation.sanitized) {
      return NextResponse.json(
        { success: false, error: validation.error },
        { status: 400 }
      );
    }

    // ---- Call AI service ----
    const analysis = await analyzeTicket(validation.sanitized);

    return NextResponse.json({ success: true, data: analysis });
  } catch (error) {
    console.error('[/support/api/analyze] Error:', error);

    // ---- Determine error type ----
    const message =
      error instanceof Error ? error.message : 'Unable to analyze the support ticket.';

    // Never expose stack traces or API keys
    const safeMessage = message.includes('API key')
      ? 'AI service configuration error. Please contact the administrator.'
      : message.length > 300
      ? 'Unable to analyze the support ticket. Please try again.'
      : message;

    const status =
      message.includes('Rate limit') ? 429 :
      message.includes('authentication') ? 503 :
      500;

    return NextResponse.json({ success: false, error: safeMessage }, { status });
  }
}
