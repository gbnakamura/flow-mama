import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({ error: "Tickets for Restore & Connect on Thursday 14 January, 7.30–9pm, are not on sale yet. Please register your interest and Amber will be in touch." }, { status: 410 });
}
