"use client";

import { useState, useEffect, useCallback } from "react";
import { MovieCard } from "./movie-card";
import { AddMovieModal } from "./add-movie-modal";
import { AuthModal } from "./auth-modal";
import {
  Plus,
  Filter,
  SortAsc,
  SortDesc,
  TrendingUp,
  Eye,
  MessageCircle,
  Film,
  User,
} from "lucide-react";
import { MovieWithDetails } from "@/types/database";
import { useAuth } from "./auth-provider";

type SortOption =
  | "score"
  | "newest"
  | "oldest"
  | "views"
  | "comments"
  | "title";

export function MovieList() {
  const { user } = useAuth();
  const [movies, setMovies] = useState<MovieWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"signin" | "signup">(
    "signin"
  );
  const [sortBy, setSortBy] = useState<SortOption>("score");
  const [showFilters, setShowFilters] = useState(false);

  const fetchMovies = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/movies?sort=${sortBy}`);
      const data = await response.json();

      if (response.ok) {
        setMovies(data.movies);
        setError("");
      } else {
        setError(data.error || "Failed to fetch movies");
      }
    } catch (error) {
      console.error("Error fetching movies:", error);
      setError("Failed to fetch movies");
    } finally {
      setLoading(false);
    }
  }, [sortBy]);

  const fetchUserVotes = useCallback(async () => {
    if (!user) return;

    try {
      const votePromises = movies.map((movie) =>
        fetch(`/api/votes?movie_id=${movie.id}`)
          .then((res) => res.json())
          .then((data) => ({ movieId: movie.id, userVote: data.user_vote }))
          .catch(() => ({ movieId: movie.id, userVote: null }))
      );

      const votes = await Promise.all(votePromises);
      const voteMap = votes.reduce((acc, vote) => {
        acc[vote.movieId] = vote.userVote;
        return acc;
      }, {} as Record<string, "up" | "down" | null>);

      setMovies((prev) =>
        prev.map((movie) => ({
          ...movie,
          user_vote: voteMap[movie.id] || null,
        }))
      );
    } catch (error) {
      console.error("Error fetching user votes:", error);
    }
  }, [user, movies]);

  useEffect(() => {
    fetchMovies();
  }, [fetchMovies]);

  useEffect(() => {
    if (movies.length > 0) {
      fetchUserVotes();
    }
  }, [fetchUserVotes, movies.length]);

  const handleVote = async (movieId: string, voteType: "up" | "down") => {
    try {
      const response = await fetch("/api/votes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          movie_id: movieId,
          vote_type: voteType,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Update the movie in the list
        setMovies((prev) =>
          prev.map((movie) => {
            if (movie.id === movieId) {
              return {
                ...movie,
                votes: data.votes,
                user_vote: data.vote_type,
              };
            }
            return movie;
          })
        );

        // Return the result for the toast message
        return data;
      } else {
        console.error("Vote error:", data.error);
        throw new Error(data.error || "Failed to vote");
      }
    } catch (error) {
      console.error("Error voting:", error);
      throw error;
    }
  };

  const handleAddMovie = async (movieData: {
    title: string;
    description: string;
  }) => {
    try {
      const response = await fetch("/api/movies", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(movieData),
      });

      const data = await response.json();

      if (response.ok) {
        setMovies((prev) => [data.movie, ...prev]);
      } else {
        throw new Error(data.error || "Failed to add movie");
      }
    } catch (error) {
      console.error("Error adding movie:", error);
      throw error;
    }
  };

  const sortOptions = [
    { value: "score", label: "Hot (Score)", icon: TrendingUp },
    { value: "newest", label: "New", icon: SortAsc },
    { value: "oldest", label: "Old", icon: SortDesc },
    { value: "views", label: "Most Viewed", icon: Eye },
    { value: "comments", label: "Most Discussed", icon: MessageCircle },
    { value: "title", label: "A-Z", icon: SortAsc },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="relative mb-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600"></div>
          <div
            className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-400 animate-spin"
            style={{ animationDirection: "reverse", animationDuration: "1.5s" }}
          ></div>
        </div>
        <p className="text-gray-600 font-medium">Loading movies...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <div className="max-w-md mx-auto">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <svg
              className="w-8 h-8 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Oops! Something went wrong
          </h3>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={fetchMovies}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200 flex items-center mx-auto cursor-pointer"
          >
            <svg
              className="w-4 h-4 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Reddit-style Header */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-4 sm:p-6 mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-3 sm:space-x-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center flex-shrink-0">
              <Film className="h-5 w-5 sm:h-7 sm:w-7 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                MovieHub
              </h1>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 truncate">
                {movies.length} movies •{" "}
                {user ? `Welcome back, ${user.name}!` : "Join the community"}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-1 sm:space-x-2 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600 rounded-xl px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors cursor-pointer"
            >
              <Filter className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Sort & Filter</span>
              <span className="sm:hidden">Filter</span>
            </button>

            {user ? (
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white px-3 sm:px-6 py-2 rounded-xl font-semibold transition-all duration-200 flex items-center space-x-1 sm:space-x-2 shadow-lg hover:shadow-xl transform hover:scale-105 cursor-pointer text-xs sm:text-sm"
              >
                <Plus className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Create Post</span>
                <span className="sm:hidden">Add</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  setAuthModalMode("signup");
                  setIsAuthModalOpen(true);
                }}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-3 sm:px-6 py-2 rounded-xl font-semibold transition-all duration-200 flex items-center space-x-1 sm:space-x-2 shadow-lg hover:shadow-xl transform hover:scale-105 cursor-pointer text-xs sm:text-sm"
              >
                <User className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Join Community</span>
                <span className="sm:hidden">Join</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex flex-wrap gap-2">
            {sortOptions.map((option) => {
              const Icon = option.icon;
              return (
                <button
                  key={option.value}
                  onClick={() => setSortBy(option.value as SortOption)}
                  className={`flex items-center space-x-1 sm:space-x-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    sortBy === option.value
                      ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-700"
                      : "text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600"
                  }`}
                >
                  <Icon className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">{option.label}</span>
                  <span className="sm:hidden">
                    {option.label.split(" ")[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Movies List */}
      {movies.length === 0 ? (
        <div className="min-h-[60vh] flex items-center justify-center py-20">
          <div className="max-w-2xl mx-auto text-center px-6">
            {/* Professional Hero Section */}
            <div className="relative mb-12">
              {/* Main Icon with sophisticated animation */}
              <div className="relative inline-block">
                <div className="w-40 h-40 mx-auto bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 rounded-3xl flex items-center justify-center shadow-2xl border border-white/50 backdrop-blur-sm">
                  <div className="relative">
                    {/* Professional movie camera icon */}
                    <div className="relative">
                      <svg
                        className="w-20 h-20 text-indigo-600 animate-pulse"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                        />
                      </svg>
                      {/* Lens reflection */}
                      <div className="absolute top-2 right-2 w-3 h-3 bg-white/30 rounded-full"></div>
                    </div>

                    {/* Floating movie-themed icons around the main icon */}
                    <div
                      className="absolute -top-6 -right-6 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    >
                      <svg
                        className="w-4 h-4 text-white"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                      </svg>
                    </div>
                    <div
                      className="absolute -bottom-4 -left-6 w-6 h-6 bg-pink-400 rounded-full flex items-center justify-center shadow-lg animate-bounce"
                      style={{ animationDelay: "0.4s" }}
                    >
                      <svg
                        className="w-3 h-3 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2h3a1 1 0 110 2h-1v12a2 2 0 01-2 2H7a2 2 0 01-2-2V6H4a1 1 0 110-2h3zM9 6v10h6V6H9z"
                        />
                      </svg>
                    </div>
                    <div
                      className="absolute top-2 -left-8 w-5 h-5 bg-green-400 rounded-full flex items-center justify-center shadow-lg animate-bounce"
                      style={{ animationDelay: "0.6s" }}
                    >
                      <svg
                        className="w-2.5 h-2.5 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Subtle background glow */}
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 via-indigo-400/20 to-purple-400/20 rounded-3xl blur-xl -z-10 animate-pulse"></div>
              </div>
            </div>

            {/* Professional Content */}
            <div className="space-y-6">
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent mb-4">
                  Welcome to MovieHub
                </h1>
                <h2 className="text-xl font-semibold text-gray-700 mb-4">
                  {user
                    ? "Ready to share your first recommendation?"
                    : "Join our community of movie enthusiasts"}
                </h2>
                <p className="text-lg text-gray-600 leading-relaxed max-w-xl mx-auto">
                  {user
                    ? "Share your favorite movies with the community and discover amazing recommendations from fellow movie lovers. Your first recommendation could inspire someone&apos;s next great watch!"
                    : "Discover, recommend, and discuss movies with a passionate community. Sign in to start sharing your favorite films and finding your next great watch."}
                </p>
              </div>

              {/* Feature highlights */}
              <div className="grid md:grid-cols-3 gap-6 my-12">
                <div className="text-center p-6 bg-white/50 rounded-xl border border-gray-200/50 backdrop-blur-sm">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <svg
                      className="w-6 h-6 text-blue-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                      />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    Share Movies
                  </h3>
                  <p className="text-sm text-gray-600">
                    Recommend your favorite films
                  </p>
                </div>
                <div className="text-center p-6 bg-white/50 rounded-xl border border-gray-200/50 backdrop-blur-sm">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <svg
                      className="w-6 h-6 text-green-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                      />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    Vote & Rate
                  </h3>
                  <p className="text-sm text-gray-600">
                    Help others discover great films
                  </p>
                </div>
                <div className="text-center p-6 bg-white/50 rounded-xl border border-gray-200/50 backdrop-blur-sm">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <svg
                      className="w-6 h-6 text-purple-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                      />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Discuss</h3>
                  <p className="text-sm text-gray-600">
                    Share thoughts and reviews
                  </p>
                </div>
              </div>

              {/* Call to Action */}
              <div className="pt-6">
                {user ? (
                  <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-2xl shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300 cursor-pointer"
                  >
                    <span className="relative z-10 flex items-center">
                      <svg
                        className="w-6 h-6 mr-3 group-hover:rotate-12 transition-transform duration-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                        />
                      </svg>
                      Share Your First Movie
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-700 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </button>
                ) : (
                  <div className="space-y-4">
                    <button
                      onClick={() => setIsAuthModalOpen(true)}
                      className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-2xl shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300 cursor-pointer"
                    >
                      <span className="relative z-10 flex items-center">
                        <svg
                          className="w-6 h-6 mr-3 group-hover:rotate-12 transition-transform duration-300"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                          />
                        </svg>
                        Get Started - It&apos;s Free
                      </span>
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-700 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    </button>
                    <p className="text-sm text-gray-500">
                      Join thousands of movie lovers sharing their favorites
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onVote={user ? handleVote : undefined}
              userVote={movie.user_vote}
            />
          ))}
        </div>
      )}

      <AddMovieModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddMovie}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => {
          setIsAuthModalOpen(false);
          setAuthModalMode("signin");
        }}
        initialMode={authModalMode}
      />
    </div>
  );
}
