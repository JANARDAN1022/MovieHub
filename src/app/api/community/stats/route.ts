/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { createClient } from "@/lib/auth";

export async function GET() {
  try {
    const supabase = await createClient();

    // Get total movies count
    const { count: totalMovies } = await supabase
      .from("movies")
      .select("*", { count: "exact", head: true });

    // Get total comments count
    const { count: totalComments } = await supabase
      .from("comments")
      .select("*", { count: "exact", head: true });

    // Get total users count
    const { count: totalUsers } = await supabase
      .from("users")
      .select("*", { count: "exact", head: true });

    // Get total visits count
    const { count: totalVisits } = await supabase
      .from("visits")
      .select("*", { count: "exact", head: true });

    // Get all movies for trending calculation
    const { data: allMovies } = await supabase
      .from("movies")
      .select("id, title")
      .order("created_at", { ascending: false })
      .limit(20);

    // Get all votes for score calculation
    const { data: allVotes } = await supabase
      .from("votes")
      .select("movie_id, vote_type");

    // Process trending movies to get scores
    const processedTrendingMovies =
      allMovies
        ?.map((movie) => {
          const movieVotes =
            allVotes?.filter(
              (vote) => (vote as any).movie_id === (movie as any).id
            ) || [];
          const upVotes = movieVotes.filter(
            (vote) => (vote as any).vote_type === "up"
          ).length;
          const downVotes = movieVotes.filter(
            (vote) => (vote as any).vote_type === "down"
          ).length;
          return {
            id: (movie as any).id,
            title: (movie as any).title,
            score: upVotes - downVotes,
          };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, 5) || [];

    return NextResponse.json({
      totalMovies: totalMovies || 0,
      totalComments: totalComments || 0,
      totalUsers: totalUsers || 0,
      totalVisits: totalVisits || 0,
      trendingMovies: processedTrendingMovies,
    });
  } catch (error) {
    console.error("Error fetching community stats:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
