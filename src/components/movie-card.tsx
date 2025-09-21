/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ThumbsUp,
  ThumbsDown,
  MessageCircle,
  Star,
  TrendingUp,
  Eye,
  Heart,
  Share2,
} from "lucide-react";
import { formatRelativeTime, getScoreColor } from "@/lib/utils";
import { MovieWithDetails } from "@/types/database";
import { useAuth } from "./auth-provider";

interface MovieCardProps {
  movie: MovieWithDetails;
  onVote?: (movieId: string, voteType: "up" | "down") => Promise<void>;
  userVote?: "up" | "down" | null;
}

export function MovieCard({ movie, onVote, userVote }: MovieCardProps) {
  const { user } = useAuth();
  const [isVoting, setIsVoting] = useState(false);

  const handleVote = async (voteType: "up" | "down") => {
    if (!user || !onVote) {
      toast.error("Please sign in to vote");
      return;
    }

    setIsVoting(true);
    try {
      const result = await onVote(movie.id, voteType);

      // Show appropriate toast based on the result
      if ((result as any)?.action === "removed") {
        toast.success(`${voteType === "up" ? "Upvote" : "Downvote"} removed!`);
      } else if ((result as any)?.action === "updated") {
        toast.success(`${voteType === "up" ? "Upvoted" : "Downvoted"}!`);
      } else if ((result as any)?.action === "added") {
        toast.success(`${voteType === "up" ? "Upvoted" : "Downvoted"}!`);
      } else {
        // Fallback for backward compatibility
        toast.success(voteType === "up" ? "Upvoted!" : "Downvoted!");
      }
    } catch (error) {
      console.error("Error voting:", error);
      toast.error("Failed to vote. Please try again.");
    } finally {
      setIsVoting(false);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: movie.title,
          text: movie.description,
          url: window.location.origin + `/movies/${movie.id}`,
        });
        toast.success("Shared successfully!");
      } catch (error) {
        console.error("Error sharing:", error);
      }
    } else {
      navigator.clipboard.writeText(
        window.location.origin + `/movies/${movie.id}`
      );
      toast.success("Link copied to clipboard!");
    }
  };

  const handleViewMovie = async () => {
    // Track view when movie is clicked
    try {
      await fetch(`/api/movies/${movie.id}/view`, {
        method: "POST",
      });
    } catch (error) {
      console.error("Error tracking view:", error);
    }
  };

  const isUpvoted = userVote === "up";
  const isDownvoted = userVote === "down";

  return (
    <div className="group relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 hover:shadow-2xl transition-all duration-300 overflow-hidden">
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-transparent to-purple-50/50 dark:from-blue-900/20 dark:via-transparent dark:to-purple-900/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

      <div className="relative p-4 sm:p-6">
        {/* Header with movie title and score */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-4 gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white line-clamp-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {movie.title}
              </h3>
              {movie.votes.score > 10 && (
                <div className="flex items-center gap-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400 px-2 py-1 rounded-full text-xs font-semibold flex-shrink-0">
                  <Star className="h-3 w-3 fill-current" />
                  <span>Trending</span>
                </div>
              )}
            </div>
            <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed line-clamp-2">
              {movie.description}
            </p>
          </div>

          {/* Score display */}
          <div className="flex flex-row sm:flex-col items-center justify-between sm:justify-center gap-2 sm:gap-0">
            <div
              className={`text-xl sm:text-2xl font-bold ${getScoreColor(
                movie.votes.score
              )}`}
            >
              {movie.votes.score > 0 ? "+" : ""}
              {movie.votes.score}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
              <div className="flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                <span>Score</span>
              </div>
            </div>
          </div>
        </div>

        {/* Movie stats */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 gap-3">
          <div className="flex items-center space-x-3 sm:space-x-6">
            <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
              <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs font-semibold">
                  {movie.user.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="min-w-0">
                <div className="font-medium text-gray-900 dark:text-white truncate">
                  {movie.user.name}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {formatRelativeTime(movie.created_at)}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3 sm:space-x-4 text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center space-x-1">
              <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="text-xs sm:text-sm">
                {movie.visit_count || 0} visits
              </span>
            </div>
            <div className="flex items-center space-x-1">
              <Heart className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="text-xs sm:text-sm">{movie.votes.up} likes</span>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center space-x-2 sm:space-x-3">
            {user ? (
              <>
                <button
                  onClick={() => handleVote("up")}
                  disabled={isVoting}
                  className={`group/btn flex items-center space-x-1 sm:space-x-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                    isUpvoted
                      ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-2 border-green-200 dark:border-green-700 shadow-md"
                      : "text-gray-600 dark:text-gray-400 hover:bg-green-50 dark:hover:bg-green-900/20 hover:text-green-700 dark:hover:text-green-400 hover:border-green-200 dark:hover:border-green-700 border-2 border-transparent"
                  } ${
                    isVoting
                      ? "opacity-50 cursor-not-allowed"
                      : "cursor-pointer"
                  }`}
                >
                  <ThumbsUp
                    className={`h-3 w-3 sm:h-4 sm:w-4 ${
                      isUpvoted ? "fill-current" : ""
                    }`}
                  />
                  <span className="hidden sm:inline">Upvote</span>
                  <span className="sm:hidden">↑</span>
                  <span className="text-xs bg-white/50 dark:bg-gray-800/50 px-1.5 py-0.5 rounded-full">
                    {movie.votes.up}
                  </span>
                </button>
                <button
                  onClick={() => handleVote("down")}
                  disabled={isVoting}
                  className={`group/btn flex items-center space-x-1 sm:space-x-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                    isDownvoted
                      ? "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-2 border-red-200 dark:border-red-700 shadow-md"
                      : "text-gray-600 dark:text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-700 dark:hover:text-red-400 hover:border-red-200 dark:hover:border-red-700 border-2 border-transparent"
                  } ${
                    isVoting
                      ? "opacity-50 cursor-not-allowed"
                      : "cursor-pointer"
                  }`}
                >
                  <ThumbsDown
                    className={`h-3 w-3 sm:h-4 sm:w-4 ${
                      isDownvoted ? "fill-current" : ""
                    }`}
                  />
                  <span className="hidden sm:inline">Downvote</span>
                  <span className="sm:hidden">↓</span>
                  <span className="text-xs bg-white/50 dark:bg-gray-800/50 px-1.5 py-0.5 rounded-full">
                    {movie.votes.down}
                  </span>
                </button>
              </>
            ) : (
              <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 px-3 sm:px-4 py-2 rounded-xl">
                Sign in to vote
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3">
            <button
              onClick={handleShare}
              className="flex items-center space-x-1 sm:space-x-2 px-3 sm:px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-all duration-200 cursor-pointer"
            >
              <Share2 className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="text-xs sm:text-sm font-medium hidden sm:inline">
                Share
              </span>
            </button>

            <Link
              href={`/movies/${movie.id}`}
              onClick={handleViewMovie}
              className="group/link flex items-center space-x-1 sm:space-x-2 px-3 sm:px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 cursor-pointer"
            >
              <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="text-xs sm:text-sm font-semibold">Visit</span>
              <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white/30 rounded-full group-hover/link:bg-white/50 transition-colors"></div>
            </Link>

            <Link
              href={`/movies/${movie.id}`}
              onClick={handleViewMovie}
              className="group/link flex items-center space-x-1 sm:space-x-2 px-3 sm:px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 cursor-pointer"
            >
              <MessageCircle className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="text-xs sm:text-sm font-semibold hidden sm:inline">
                {movie.comments_count} comments
              </span>
              <span className="text-xs sm:text-sm font-semibold sm:hidden">
                {movie.comments_count}
              </span>
              <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white/30 rounded-full group-hover/link:bg-white/50 transition-colors"></div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
