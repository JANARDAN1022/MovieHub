/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient();
    const { id: movieId } = await params;

    // Get current user for vote status
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data: movie, error } = await supabase
      .from("movies")
      .select(
        `
        *,
        user:users(name, email),
        votes:votes(vote_type),
        comments:comments(id)
      `
      )
      .eq("id", movieId)
      .single();

    if (error || !movie) {
      return NextResponse.json({ error: "Movie not found" }, { status: 404 });
    }

    // Calculate score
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
        p_movie_id: movieId,
      }
    );

    // Get user's vote if logged in
    let user_vote = null;
    if (user) {
      const { data: userVote } = await (supabase as any)
        .from("votes")
        .select("vote_type")
        .eq("user_id", user.id)
        .eq("movie_id", movieId)
        .single();

      user_vote = userVote?.vote_type || null;
    }

    return NextResponse.json({
      movie: {
        ...(movie as any),
        votes: { up: upvotes, down: downvotes, score },
        comments_count,
        visit_count: visitCount || 0,
        user_vote,
      },
    });
  } catch (error) {
    console.error("Error in GET /api/movies/[id]:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id: movieId } = await params;

    // Check if user is admin
    const { data: userProfile, error: profileError } = await supabase
      .from("users")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || !userProfile) {
      return NextResponse.json(
        { error: "User profile not found" },
        { status: 404 }
      );
    }

    // Check if user is admin or owns the movie
    const { data: movie, error: movieError } = await supabase
      .from("movies")
      .select("added_by")
      .eq("id", movieId)
      .single();

    if (movieError || !movie) {
      return NextResponse.json({ error: "Movie not found" }, { status: 404 });
    }

    // Check permissions
    const isOwner = (movie as any).added_by === user.id;
    const isAdmin = (userProfile as any).role === "admin";

    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }

    // Delete movie (cascade will handle votes and comments)
    const { error: deleteError } = await supabase
      .from("movies")
      .delete()
      .eq("id", movieId);

    if (deleteError) {
      console.error("Error deleting movie:", deleteError);
      return NextResponse.json(
        { error: "Failed to delete movie" },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: "Movie deleted successfully" });
  } catch (error) {
    console.error("Error in DELETE /api/movies/[id]:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
