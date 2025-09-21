/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth";
import { validateMovieTitle, validateMovieDescription } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const sort = searchParams.get("sort") || "score";
    const limit = parseInt(searchParams.get("limit") || "20");
    const offset = parseInt(searchParams.get("offset") || "0");

    let query = supabase
      .from("movies")
      .select(
        `
        *,
        user:users(name, email),
        votes:votes(vote_type),
        comments:comments(id)
      `
      )
      .range(offset, offset + limit - 1);

    // Apply sorting
    switch (sort) {
      case "newest":
        query = query.order("created_at", { ascending: false });
        break;
      case "oldest":
        query = query.order("created_at", { ascending: true });
        break;
      case "title":
        query = query.order("title", { ascending: true });
        break;
      case "score":
      default:
        // We'll calculate score in the application layer
        query = query.order("created_at", { ascending: false });
        break;
    }

    const { data: movies, error } = await query;

    if (error) {
      console.error("Error fetching movies:", error);
      return NextResponse.json(
        { error: "Failed to fetch movies" },
        { status: 500 }
      );
    }

    // Calculate scores and format response
    const moviesWithScores = await Promise.all(
      movies?.map(async (movie) => {
        const upvotes =
          (movie as any).votes?.filter((vote: any) => vote.vote_type === "up")
            .length || 0;
        const downvotes =
          (movie as any).votes?.filter((vote: any) => vote.vote_type === "down")
            .length || 0;
        const score = upvotes - downvotes;
        const comments_count = (movie as any).comments?.length || 0;

        // Get visit count for this movie
        const { data: visitCount } = await (supabase as any).rpc(
          "get_movie_visit_count",
          {
            p_movie_id: (movie as any).id,
          }
        );

        return {
          ...(movie as any),
          votes: { up: upvotes, down: downvotes, score },
          comments_count,
          visit_count: visitCount || 0,
          user_vote: null, // Will be set by client if user is logged in
        };
      }) || []
    );

    // Sort by score if requested
    if (sort === "score") {
      moviesWithScores.sort((a, b) => b.votes.score - a.votes.score);
    }

    return NextResponse.json({ movies: moviesWithScores });
  } catch (error) {
    console.error("Error in GET /api/movies:", error);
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
    const { title, description } = body;

    // Validate input
    const titleValidation = validateMovieTitle(title);
    if (!titleValidation.valid) {
      return NextResponse.json(
        { error: titleValidation.message },
        { status: 400 }
      );
    }

    const descriptionValidation = validateMovieDescription(description);
    if (!descriptionValidation.valid) {
      return NextResponse.json(
        { error: descriptionValidation.message },
        { status: 400 }
      );
    }

    // Check if user profile exists
    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("id")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return NextResponse.json(
        { error: "User profile not found" },
        { status: 404 }
      );
    }

    // Insert movie
    const { data: movie, error: insertError } = await (supabase as any)
      .from("movies")
      .insert({
        title: title.trim(),
        description: description.trim(),
        added_by: user.id,
      })
      .select(
        `
        *,
        user:users(name, email)
      `
      )
      .single();

    if (insertError) {
      console.error("Error inserting movie:", insertError);
      return NextResponse.json(
        { error: "Failed to add movie" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        movie: {
          ...movie,
          votes: { up: 0, down: 0, score: 0 },
          comments_count: 0,
          user_vote: null,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error in POST /api/movies:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
