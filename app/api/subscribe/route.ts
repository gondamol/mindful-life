import { NextRequest, NextResponse } from 'next/server';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { Resend } from 'resend';
import { getActionPlanEmail } from '@/lib/emailTemplates';
import { clientKey, rateLimit } from '@/lib/ai/rateLimit';
import { isUnsubscribeConfigured, verifyUnsubscribeToken } from '@/lib/unsubscribeToken';

// SECURITY NOTES
// - This endpoint is intentionally anonymous: the calculator funnel does not
//   require an account. To stop it being used as an open email relay, the only
//   email it can send is the fixed action-plan template, only to a NEWLY
//   inserted address (so each address gets it at most once, enforced by the
//   UNIQUE email column), only when Supabase + Resend are configured, and
//   behind per-IP, per-recipient and global send limits.
// - All user-supplied values are validated/whitelisted here and HTML-escaped
//   in lib/emailTemplates.ts.
// - Rate limits are in-memory per server instance (see lib/ai/rateLimit.ts) and
//   reset on cold start: a coarse guard only. Add a shared store or a WAF rule
//   (and ideally a CAPTCHA/BotID or double opt-in) for stronger protection.

const SUBSCRIPTION_TYPES = new Set(['newsletter', 'action_plan', 'course_updates', 'all']);
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]+$/;
const HOUR = 60 * 60;

function cleanString(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const v = value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
  return v || null;
}

function boundedNumber(value: unknown, min: number, max: number): number | undefined {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n) || n < min || n > max) return undefined;
  return Math.round(n * 10) / 10;
}

/** Keep only the known numeric assessment fields; drop everything else. */
function sanitizeMetadata(value: unknown): Record<string, number> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const m = value as Record<string, unknown>;
  const out: Record<string, number> = {};
  const fields: Array<[string, number, number]> = [
    ['age', 1, 120],
    ['dailyScreenHours', 0, 24],
    ['screenTimeMonths', 0, 2000],
    // Can legitimately exceed 100% (see lib/calculations.ts).
    ['screenTimePercentage', 0, 10000],
    ['actualFreeTimeMonths', -2000, 2000],
  ];
  for (const [key, min, max] of fields) {
    const n = boundedNumber(m[key], min, max);
    if (n !== undefined) out[key] = n;
  }
  return out;
}

function emailSendCapPerHour(): number {
  const n = Number.parseInt(process.env.SUBSCRIBE_EMAIL_MAX_PER_HOUR ?? '', 10);
  return Number.isFinite(n) && n > 0 ? n : 50;
}

function tooMany(retryAfterSeconds: number) {
  return NextResponse.json(
    { error: 'Too many requests. Please try again later.' },
    { status: 429, headers: { 'Retry-After': String(retryAfterSeconds) } }
  );
}

// Lazy Supabase client so missing env vars don't crash builds.
let cachedSupabase: SupabaseClient | null = null;
function getSupabase(): SupabaseClient | null {
  if (cachedSupabase) return cachedSupabase;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  cachedSupabase = createClient(url, key);
  return cachedSupabase;
}

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

export async function POST(req: NextRequest) {
  try {
    const ipLimit = rateLimit(`subscribe:${clientKey(req)}`, {
      capacity: 5,
      refillPerSecond: 5 / (10 * 60),
    });
    if (!ipLimit.allowed) return tooMany(ipLimit.retryAfterSeconds);

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
    }
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }
    const raw = body as Record<string, unknown>;

    // Validate email
    const email = typeof raw.email === 'string' ? raw.email.trim().toLowerCase() : '';
    if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: 'Valid email is required' },
        { status: 400 }
      );
    }

    const name = cleanString(raw.name, 100);
    const subscriptionType =
      typeof raw.subscriptionType === 'string' && SUBSCRIPTION_TYPES.has(raw.subscriptionType)
        ? raw.subscriptionType
        : 'all';
    const sourceRaw = cleanString(raw.source, 50);
    const source = sourceRaw && /^[a-z0-9_-]+$/i.test(sourceRaw) ? sourceRaw : 'unknown';
    const metadata = sanitizeMetadata(raw.metadata);

    const supabase = getSupabase();
    if (!supabase) {
      // No DB configured. Acknowledge gracefully so the UI doesn't break.
      return NextResponse.json({
        message: 'Thanks! Email persistence is not configured on this deployment. Your address has not been saved.',
        success: true,
        emailSent: false,
        persisted: false,
      });
    }

    // Check if email already exists
    const { data: existing } = await supabase
      .from('email_subscriptions')
      .select('id, subscribed')
      .eq('email', email)
      .single();

    if (existing) {
      // If already subscribed, update metadata
      if (existing.subscribed) {
        return NextResponse.json({
          message: 'You are already subscribed!',
          alreadySubscribed: true
        });
      } else {
        // Resubscribe
        const { error } = await supabase
          .from('email_subscriptions')
          .update({
            subscribed: true,
            unsubscribed_at: null,
            metadata
          })
          .eq('email', email);

        if (error) throw error;

        return NextResponse.json({
          message: 'Welcome back! You have been resubscribed.',
          resubscribed: true
        });
      }
    }

    // Insert new subscription
    const { error } = await supabase
      .from('email_subscriptions')
      .insert({
        email,
        name,
        subscription_type: subscriptionType,
        source,
        metadata,
        subscribed: true
      });

    if (error) throw error;

    // Send action plan email if Resend is configured. Only reached for a newly
    // inserted address, and only within per-recipient / global send limits.
    let emailSent = false;
    const canSend =
      resend &&
      subscriptionType === 'action_plan' &&
      rateLimit(`subscribe-email-to:${email}`, { capacity: 1, refillPerSecond: 1 / (24 * HOUR) }).allowed &&
      rateLimit('subscribe-email-global', {
        capacity: emailSendCapPerHour(),
        refillPerSecond: emailSendCapPerHour() / HOUR,
      }).allowed;
    if (canSend) {
      try {
        const emailContent = getActionPlanEmail({
          name: name || undefined,
          age: metadata.age || 25,
          screenTimeMonths: metadata.screenTimeMonths || 0,
          screenTimePercentage: metadata.screenTimePercentage || 0,
          actualFreeTimeMonths: metadata.actualFreeTimeMonths || 0
        });

        const fromEmail = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
        
        await resend.emails.send({
          from: fromEmail,
          to: email,
          subject: emailContent.subject,
          html: emailContent.html,
          text: emailContent.text
        });

        emailSent = true;
      } catch (emailError) {
        console.error('Failed to send action plan email:', emailError instanceof Error ? emailError.message : 'unknown');
        // Don't fail the whole request if email fails
      }
    }

    return NextResponse.json({
      message: emailSent 
        ? 'Successfully subscribed! Check your email for your action plan.'
        : 'Successfully subscribed! We\'ll send your action plan soon.',
      success: true,
      emailSent
    });

  } catch (error: unknown) {
    console.error('Subscription error:', error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: 'Failed to subscribe' },
      { status: 500 }
    );
  }
}

// Unsubscribe endpoint
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = rateLimit(`unsubscribe:${clientKey(req)}`, {
      capacity: 10,
      refillPerSecond: 10 / HOUR,
    });
    if (!limit.allowed) return tooMany(limit.retryAfterSeconds);

    const email = searchParams.get('email')?.trim().toLowerCase();
    const token = searchParams.get('token');

    if (!email || email.length > 254 || !token) {
      return NextResponse.json(
        { error: 'Email and token are required' },
        { status: 400 }
      );
    }

    // Fail closed: without a signing secret nobody can unsubscribe arbitrary
    // addresses via this endpoint.
    if (!isUnsubscribeConfigured()) {
      return NextResponse.json(
        { error: 'Unsubscribe is not configured on this deployment.' },
        { status: 503 }
      );
    }
    if (!verifyUnsubscribeToken(email, token)) {
      return NextResponse.json({ error: 'Invalid unsubscribe link.' }, { status: 403 });
    }

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({
        message: 'No email database configured on this deployment.',
        success: true,
        persisted: false,
      });
    }

    const { error } = await supabase
      .from('email_subscriptions')
      .update({
        subscribed: false,
        unsubscribed_at: new Date().toISOString()
      })
      .eq('email', email);

    if (error) throw error;

    return NextResponse.json({
      message: 'Successfully unsubscribed',
      success: true
    });

  } catch (error: unknown) {
    console.error('Unsubscribe error:', error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: 'Failed to unsubscribe' },
      { status: 500 }
    );
  }
}
