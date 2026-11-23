"use server";

import { headers } from "next/headers";
import { contactSchema, type ContactField, type ContactState } from "@/lib/validation/contact";

const RATE_LIMIT = { max: 5, windowMs: 10 * 60 * 1000 };

// Best-effort, per-instance limiter. Serverless platforms run several
// instances, so swap this for a shared store (e.g. Upstash) if spam
// becomes a problem.
const recentSubmissions = new Map<string, number[]>();

function isRateLimited(key: string) {
  const now = Date.now();
  const recent = (recentSubmissions.get(key) ?? []).filter(
    (time) => now - time < RATE_LIMIT.windowMs,
  );
  const limited = recent.length >= RATE_LIMIT.max;
  if (!limited) recent.push(now);
  recentSubmissions.set(key, recent);
  return limited;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendContactMessage(
  _previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  // Honeypot: real visitors never see or fill this field.
  if (String(formData.get("company") ?? "").length > 0) {
    return { status: "success", message: "Thanks. Your message was sent." };
  }

  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    message: String(formData.get("message") ?? ""),
  };
  const parsed = contactSchema.safeParse(raw);

  if (!parsed.success) {
    const fieldErrors: Partial<Record<ContactField, string>> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as ContactField;
      fieldErrors[field] ??= issue.message;
    }
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      fieldErrors,
      values: raw,
    };
  }

  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) {
    return {
      status: "error",
      message: "Too many messages in a short time. Please try again later.",
      values: raw,
    };
  }

  const apiKey = process.env.SENDLIBERTY_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  // Optional: Sendliberty falls back to the first connected Gmail account.
  const from = process.env.CONTACT_FROM_EMAIL || undefined;
  if (!apiKey || !to) {
    return { status: "error", message: "Email delivery is pending setup.", values: raw };
  }

  const { name, email, message } = parsed.data;
  try {
    const response = await fetch("https://sendliberty.com/api/send", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to,
        replyTo: email,
        subject: `Portfolio message from ${name}`,
        html: `<p><strong>Name:</strong> ${escapeHtml(name)}<br><strong>Email:</strong> ${escapeHtml(email)}</p><p style="white-space:pre-wrap">${escapeHtml(message)}</p>`,
        text: `Name: ${name}
Email: ${email}

${message}`,
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new Error(`Sendliberty responded with ${response.status} ${detail}`.trim());
    }
  } catch (error) {
    console.error("Contact form delivery failed", error);
    return {
      status: "error",
      message: "Delivery could not be confirmed. Please try again.",
      values: raw,
    };
  }

  return { status: "success", message: "Thanks. Your message was sent." };
}
