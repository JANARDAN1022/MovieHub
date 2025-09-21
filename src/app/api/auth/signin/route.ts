import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const body = await request.json();
    const { email, password, name, isSignUp } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    if (isSignUp) {
      // Sign up
      if (!name) {
        return NextResponse.json(
          { error: "Name is required for sign up" },
          { status: 400 }
        );
      }

      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name.trim(),
          },
        },
      });

      if (authError) {
        console.error("Sign up error:", authError);
        return NextResponse.json({ error: authError.message }, { status: 400 });
      }

      if (!authData.user) {
        return NextResponse.json(
          { error: "Failed to create user" },
          { status: 500 }
        );
      }

      return NextResponse.json({
        message:
          "Account created successfully. Please check your email to verify your account.",
        user: authData.user,
      });
    } else {
      // Sign in
      const { data: authData, error: authError } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (authError) {
        console.error("Sign in error:", authError);
        return NextResponse.json({ error: authError.message }, { status: 401 });
      }

      if (!authData.user) {
        return NextResponse.json(
          { error: "Failed to sign in" },
          { status: 500 }
        );
      }

      return NextResponse.json({
        message: "Signed in successfully",
        user: authData.user,
      });
    }
  } catch (error) {
    console.error("Error in auth signin:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
