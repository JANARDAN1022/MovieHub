/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth";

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
    const { movie_id, vote_type } = body;

    if (!movie_id || !vote_type) {
      return NextResponse.json(
        { error: "movie_id and vote_type are required" },
        { status: 400 }
      );
    }

    if (!["up", "down"].includes(vote_type)) {
      return NextResponse.json(
        { error: 'vote_type must be "up" or "down"' },
        { status: 400 }
      );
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

    // Check if user already voted
    const { data: existingVote, error: voteError } = await supabase
      .from("votes")
      .select("id, vote_type")
      .eq("user_id", user.id)
      .eq("movie_id", movie_id)
      .single();

    if (voteError && voteError.code !== "PGRST116") {
      console.error("Error checking existing vote:", voteError);
      return NextResponse.json(
        { error: "Failed to check existing vote" },
        { status: 500 }
      );
    }

    let result;

    if (existingVote) {
      // Update existing vote
      if ((existingVote as any).vote_type === vote_type) {
        // Same vote type, remove the vote
        const { error: deleteError } = await supabase
          .from("votes")
          .delete()
          .eq("id", (existingVote as any).id);

        if (deleteError) {
          console.error("Error removing vote:", deleteError);
          return NextResponse.json(
            { error: "Failed to remove vote" },
            { status: 500 }
          );
        }

        result = { action: "removed", vote_type: null };
      } else {
        // Different vote type, update the vote
        const { error: updateError } = await (supabase as any)
          .from("votes")
          .update({ vote_type })
          .eq("id", (existingVote as any).id);

        if (updateError) {
          console.error("Error updating vote:", updateError);
          return NextResponse.json(
            { error: "Failed to update vote" },
            { status: 500 }
          );
        }

        result = { action: "updated", vote_type };
      }
    } else {
      // Create new vote
      const { error: insertError } = await (supabase as any)
        .from("votes")
        .insert({
          user_id: user.id,
          movie_id,
          vote_type,
        });

      if (insertError) {
        console.error("Error inserting vote:", insertError);
        return NextResponse.json({ error: "Failed to vote" }, { status: 500 });
      }

      result = { action: "added", vote_type };
    }

    // Get updated vote counts
    const { data: votes, error: votesError } = await supabase
      .from("votes")
      .select("vote_type")
      .eq("movie_id", movie_id);

    if (votesError) {
      console.error("Error fetching updated votes:", votesError);
      return NextResponse.json(
        { error: "Failed to get updated vote counts" },
        { status: 500 }
      );
    }

    const upvotes =
      votes?.filter((vote) => (vote as any).vote_type === "up").length || 0;
    const downvotes =
      votes?.filter((vote) => (vote as any).vote_type === "down").length || 0;
    const score = upvotes - downvotes;

    return NextResponse.json({
      ...result,
      votes: { up: upvotes, down: downvotes, score },
    });
  } catch (error) {
    console.error("Error in POST /api/votes:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);
    const movie_id = searchParams.get("movie_id");

    if (!movie_id) {
      return NextResponse.json(
        { error: "movie_id is required" },
        { status: 400 }
      );
    }

    // Get user's vote for this movie
    const { data: vote, error } = await supabase
      .from("votes")
      .select("vote_type")
      .eq("user_id", user.id)
      .eq("movie_id", movie_id)
      .single();

    if (error && error.code !== "PGRST116") {
      console.error("Error fetching vote:", error);
      return NextResponse.json(
        { error: "Failed to fetch vote" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      user_vote: (vote as any)?.vote_type || null,
    });
  } catch (error) {
    console.error("Error in GET /api/votes:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
