import { NextResponse } from "next/server";
import { createClient } from "@/lib/auth";
import { Database } from "@/types/database";

type UserProfile = Database["public"]["Tables"]["users"]["Row"];

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json({ user: null });
    }

    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: (profile as UserProfile).name,
        role: (profile as UserProfile).role,
        created_at: (profile as UserProfile).created_at,
        updated_at: (profile as UserProfile).updated_at,
      },
    });
  } catch (error) {
    console.error("Error in GET /api/auth:", error);
    return NextResponse.json({ user: null });
  }
}
