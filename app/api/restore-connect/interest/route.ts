import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/admin";

const interestSchema = z.object({
  name: z.string().trim().min(1).max(150),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(6).max(40).regex(/^[0-9+().\-\s]+$/),
  notes: z.string().trim().max(1000).default(""),
  website: z.string().max(200).default(""),
  consent: z.literal(true),
});

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return NextResponse.json({ error: "This request could not be verified." }, { status: 403 });
  }
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 8_000) {
    return NextResponse.json({ error: "The submitted details are too long." }, { status: 413 });
  }

  let body: string;
  try {
    body = await request.text();
  } catch {
    return NextResponse.json({ error: "Please check the form and try again." }, { status: 400 });
  }
  if (new TextEncoder().encode(body).byteLength > 8_000) {
    return NextResponse.json({ error: "The submitted details are too long." }, { status: 413 });
  }

  let raw: unknown;
  try {
    raw = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "Please check the form and try again." }, { status: 400 });
  }

  const parsed = interestSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter your name, a valid email address and phone number, and agree to be contacted." }, { status: 400 });
  }
  if (parsed.data.website) return NextResponse.json({ ok: true });
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Interest registration is not connected in this preview. Your details have not been saved." }, { status: 503 });
  }

  const { error } = await createSupabaseAdmin().from("restore_connect_interests").insert({
    full_name: parsed.data.name,
    email: parsed.data.email.toLowerCase(),
    phone: parsed.data.phone,
    notes: parsed.data.notes || null,
  });
  if (error) {
    console.error("Unable to save Restore & Connect interest", error);
    return NextResponse.json({ error: "We couldn't save your details just now. Please try again shortly." }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}
