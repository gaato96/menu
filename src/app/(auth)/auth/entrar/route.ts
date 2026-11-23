import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

/**
 * Consumes a single-use sign-in link (see ownerSignInLink in the superadmin)
 * and lands on the panel. Any failure goes to /login: an expired or reused
 * link must never leave a half-signed-in session behind.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const tokenHash = url.searchParams.get("token_hash");
  if (!tokenHash) return NextResponse.redirect(new URL("/login", url.origin));

  const supabase = await createClient();
  // Whoever was signed in in this browser stops being signed in here.
  await supabase.auth.signOut();
  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "magiclink" });
  if (error) return NextResponse.redirect(new URL("/login?error=link", url.origin));
  return NextResponse.redirect(new URL("/panel", url.origin));
}
