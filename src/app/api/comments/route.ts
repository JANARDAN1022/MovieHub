/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth";
import { validateComment } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const movie_id = searchParams.get("movie_id");
    const limit = parseInt(searchParams.get("limit") || "50");
    const offset = parseInt(searchParams.get("offset") || "0");

    if (!movie_id) {
      return NextResponse.json(
        { error: "movie_id is required" },
        { status: 400 }
      );
    }

    const { data: comments, error } = await supabase
      .from("comments")
      .select(
        `
        *,
        user:users(name, email)
      `
      )
      .eq("movie_id", movie_id)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error("Error fetching comments:", error);
      return NextResponse.json(
        { error: "Failed to fetch comments" },
        { status: 500 }
      );
    }

    return NextResponse.json({ comments: comments || [] });
  } catch (error) {
    console.error("Error in GET /api/comments:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { movie_id, body: commentBody } = body;

    if (!movie_id || !commentBody) {
      return NextResponse.json(
        { error: "movie_id and body are required" },
        { status: 400 }
      );
    }

    // Validate comment
    const validation = validateComment(commentBody);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.message }, { status: 400 });
    }

    // Check if movie exists
    const { data: movie, error: movieError } = await supabase
      .from("movies")
      .select("id")
      .eq("id", movie_id)
      .single();

    if (movieError || !movie) {
      return NextResponse.json({ error: "Movie not found" }, { status: 404 });
    }

    // Insert comment
    const { data: comment, error: insertError } = await (supabase as any)
      .from("comments")
      .insert({
        user_id: user.id,
        movie_id,
        body: commentBody.trim(),
      })
      .select(
        `
        *,
        user:users(name, email)
      `
      )
      .single();

    if (insertError) {
      console.error("Error inserting comment:", insertError);
      return NextResponse.json(
        { error: "Failed to add comment" },
        { status: 500 }
      );
    }

    return NextResponse.json({ comment }, { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/comments:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
