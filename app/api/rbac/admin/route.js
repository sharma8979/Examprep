import { authorize } from "../../../../lib/auth";
import { NextResponse } from "next/server";

export async function POST(request) {
  const { user } = await request.json();

  const { allowed, message } = authorize(user, ["admin"]);
  if (!allowed) {
    return NextResponse.json({ error: message }, { status: 403 });
  }

  return NextResponse.json({ message: "Admin access granted!" }, { status: 200 });
}
