import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({ error: "Payments are paused while the next Restore & Connect date is being confirmed." }, { status: 410 });
}
