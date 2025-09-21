"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  ThumbsUp,
  ThumbsDown,
  MessageCircle,
  Trash2,
  Star,
  TrendingUp,
  Eye,
  Heart,
  Share2,
  Send,
  Loader2,
} from "lucide-react";
import { MovieWithDetails, CommentWithUser } from "@/types/database";
import {
  formatRelativeTime,
  getScoreColor,
  validateComment,
} from "@/lib/utils";
import { useAuth } from "@/components/auth-provider";
import { ConfirmationModal } from "@/components/confirmation-modal";

export default function MovieDetailPage() {
  const params = useParams();
  const { user } = useAuth();
  const [movie, setMovie] = useState<MovieWithDetails | null>(null);
  const [comments, setComments] = useState<CommentWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isVoting, setIsVoting] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState("");
  const [deleteCommentModal, setDeleteCommentModal] = useState<{
    isOpen: boolean;
    commentId: string | null;
  }>({
    isOpen: false,
    commentId: null,
  });
  const [isDeletingComment, setIsDeletingComment] = useState(false);

  const movieId = params.id as string;

  const trackView = useCallback(async () => {
    try {
      await fetch(`/api/movies/${movieId}/view`, {
        method: "POST",
      });
    } catch (error) {
      console.error("Error tracking view:", error);
    }
  }, [movieId]);

  const fetchMovie = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/movies/${movieId}`);
      const data = await response.json();

      if (response.ok) {
        setMovie(data.movie);
        setError("");
      } else {
        setError(data.error || "Movie not found");
      }
    } catch (error) {
      console.error("Error fetching movie:", error);
      setError("Failed to fetch movie");
    } finally {
      setLoading(false);
    }
  }, [movieId]);

  const fetchComments = useCallback(async () => {
    try {
      const response = await fetch(`/api/comments?movie_id=${movieId}`);
      const data = await response.json();

      if (response.ok) {
        setComments(data.comments);
      }
    } catch (error) {
      console.error("Error fetching comments:", error);
    }
  }, [movieId]);

  useEffect(() => {
    if (movieId) {
      fetchMovie();
      fetchComments();
      trackView();
    }
  }, [movieId, fetchMovie, fetchComments, trackView]);

  const handleVote = async (voteType: "up" | "down") => {
    if (!user) {
      toast.error("Please sign in to vote");
      return;
    }

    setIsVoting(true);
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
        setMovie((prev) =>
          prev
            ? {
                ...prev,
                votes: data.votes,
                user_vote: data.vote_type,
              }
            : null
        );
        toast.success(voteType === "up" ? "Upvoted!" : "Downvoted!");
      } else {
        console.error("Vote error:", data.error);
        toast.error(data.error || "Failed to vote");
      }
    } catch (error) {
      console.error("Error voting:", error);
      toast.error("Failed to vote. Please try again.");
    } finally {
      setIsVoting(false);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    setCommentError("");

    const validation = validateComment(newComment);
    if (!validation.valid) {
      setCommentError(validation.message!);
      toast.error(validation.message!);
      return;
    }

    setIsSubmittingComment(true);
    try {
      const response = await fetch("/api/comments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          movie_id: movieId,
          body: newComment.trim(),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setComments((prev) => [data.comment, ...prev]);
        setNewComment("");
        toast.success("Comment posted successfully!");
      } else {
        setCommentError(data.error || "Failed to add comment");
        toast.error(data.error || "Failed to add comment");
      }
    } catch (error) {
      console.error("Error adding comment:", error);
      setCommentError("Failed to add comment");
      toast.error("Failed to add comment");
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleDeleteComment = (commentId: string) => {
    setDeleteCommentModal({
      isOpen: true,
      commentId,
    });
  };

  const confirmDeleteComment = async () => {
    if (!deleteCommentModal.commentId) return;

    setIsDeletingComment(true);
    try {
      const response = await fetch(
        `/api/comments/${deleteCommentModal.commentId}`,
        {
          method: "DELETE",
        }
      );

      if (response.ok) {
        setComments((prev) =>
          prev.filter((comment) => comment.id !== deleteCommentModal.commentId)
        );
        toast.success("Comment deleted successfully!");
        setDeleteCommentModal({ isOpen: false, commentId: null });
      } else {
        const data = await response.json();
        console.error("Delete error:", data.error);
        toast.error(data.error || "Failed to delete comment");
      }
    } catch (error) {
      console.error("Error deleting comment:", error);
      toast.error("Failed to delete comment");
    } finally {
      setIsDeletingComment(false);
    }
  };

  const closeDeleteCommentModal = () => {
    if (!isDeletingComment) {
      setDeleteCommentModal({ isOpen: false, commentId: null });
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col items-center justify-center py-20">
          <div className="relative">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600"></div>
            <div
              className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-400 animate-spin"
              style={{
                animationDirection: "reverse",
                animationDuration: "1.5s",
              }}
            ></div>
          </div>
          <p className="mt-4 text-gray-600 font-medium">
            Loading movie details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error || "Movie not found"}</p>
          <Link
            href="/"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
          >
            Back to Movies
          </Link>
        </div>
      </div>
    );
  }

  const isUpvoted = movie.user_vote === "up";
  const isDownvoted = movie.user_vote === "down";

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <Link
        href="/"
        className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Movies</span>
      </Link>

      {/* Movie Details */}
      <div className="group relative bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden mb-8">
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 via-transparent to-purple-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

        <div className="relative p-8">
          {/* Header with movie title and trending badge */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1 pr-6">
              <div className="flex items-center gap-3 mb-4">
                <h1 className="text-4xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                  {movie.title}
                </h1>
                {movie.votes.score > 10 && (
                  <div className="flex items-center gap-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3 py-1.5 rounded-full text-sm font-semibold shadow-lg">
                    <Star className="h-4 w-4 fill-current" />
                    <span>Trending</span>
                  </div>
                )}
              </div>
              <p className="text-gray-700 text-lg leading-relaxed">
                {movie.description}
              </p>
            </div>

            {/* Score display */}
            <div className="flex flex-col items-center bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-2xl border border-blue-100">
              <div
                className={`text-4xl font-bold ${getScoreColor(
                  movie.votes.score
                )}`}
              >
                {movie.votes.score > 0 ? "+" : ""}
                {movie.votes.score}
              </div>
              <div className="text-sm text-gray-600 text-center mt-2">
                <div className="flex items-center gap-1 mb-1">
                  <TrendingUp className="h-4 w-4" />
                  <span>Score</span>
                </div>
                <div className="text-xs text-gray-500">
                  {movie.votes.up} up • {movie.votes.down} down
                </div>
              </div>
            </div>
          </div>

          {/* Movie stats and author info */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-8">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-lg font-bold">
                    {movie.user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <div className="font-semibold text-gray-900">
                    {movie.user.name}
                  </div>
                  <div className="text-sm text-gray-500">
                    {formatRelativeTime(movie.created_at)}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-6 text-sm text-gray-500">
              <div className="flex items-center space-x-2">
                <Eye className="h-4 w-4" />
                <span>{movie.visit_count || 0} visits</span>
              </div>
              <div className="flex items-center space-x-2">
                <Heart className="h-4 w-4" />
                <span>{movie.votes.up} likes</span>
              </div>
              <div className="flex items-center space-x-2">
                <MessageCircle className="h-4 w-4" />
                <span>{comments.length} comments</span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {user ? (
                <>
                  <button
                    onClick={() => handleVote("up")}
                    disabled={isVoting}
                    className={`group/btn flex items-center space-x-3 px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                      isUpvoted
                        ? "bg-green-100 text-green-700 border-2 border-green-200 shadow-md"
                        : "text-gray-600 hover:bg-green-50 hover:text-green-700 hover:border-green-200 border-2 border-transparent"
                    } ${
                      isVoting
                        ? "opacity-50 cursor-not-allowed"
                        : "cursor-pointer"
                    }`}
                  >
                    {isVoting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ThumbsUp
                        className={`h-4 w-4 ${isUpvoted ? "fill-current" : ""}`}
                      />
                    )}
                    <span>Upvote</span>
                    <span className="text-xs bg-white/50 px-2 py-1 rounded-full">
                      {movie.votes.up}
                    </span>
                  </button>
                  <button
                    onClick={() => handleVote("down")}
                    disabled={isVoting}
                    className={`group/btn flex items-center space-x-3 px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                      isDownvoted
                        ? "bg-red-100 text-red-700 border-2 border-red-200 shadow-md"
                        : "text-gray-600 hover:bg-red-50 hover:text-red-700 hover:border-red-200 border-2 border-transparent"
                    } ${
                      isVoting
                        ? "opacity-50 cursor-not-allowed"
                        : "cursor-pointer"
                    }`}
                  >
                    {isVoting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ThumbsDown
                        className={`h-4 w-4 ${
                          isDownvoted ? "fill-current" : ""
                        }`}
                      />
                    )}
                    <span>Downvote</span>
                    <span className="text-xs bg-white/50 px-2 py-1 rounded-full">
                      {movie.votes.down}
                    </span>
                  </button>
                </>
              ) : (
                <div className="text-sm text-gray-500 bg-gray-50 px-6 py-3 rounded-xl">
                  Sign in to vote
                </div>
              )}
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: movie.title,
                      text: movie.description,
                      url: window.location.href,
                    });
                  } else {
                    navigator.clipboard.writeText(window.location.href);
                    toast.success("Link copied to clipboard!");
                  }
                }}
                className="flex items-center space-x-2 px-4 py-3 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-200 cursor-pointer"
              >
                <Share2 className="h-4 w-4" />
                <span className="text-sm font-medium">Share</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Comments</h2>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <MessageCircle className="h-5 w-5" />
            <span>
              {comments.length} {comments.length === 1 ? "comment" : "comments"}
            </span>
          </div>
        </div>

        {/* Add Comment Form */}
        {user ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-6">
            <div className="flex items-start space-x-4">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white text-sm font-semibold">
                  {user.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <form onSubmit={handleSubmitComment} className="flex-1">
                <div className="mb-4">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Share your thoughts about this movie..."
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-colors"
                  />
                  {commentError && (
                    <p className="mt-2 text-sm text-red-600 flex items-center">
                      <svg
                        className="w-4 h-4 mr-1"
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
                      {commentError}
                    </p>
                  )}
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSubmittingComment || !newComment.trim()}
                    className="group flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 text-white px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none cursor-pointer disabled:cursor-not-allowed"
                  >
                    {isSubmittingComment ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Posting...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>Post Comment</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl border border-gray-200 p-8 text-center">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageCircle className="h-8 w-8 text-gray-400" />
            </div>
            <p className="text-gray-600 text-lg mb-4">
              Sign in to leave a comment
            </p>
            <p className="text-sm text-gray-500">
              Join the discussion and share your thoughts about this movie!
            </p>
          </div>
        )}

        {/* Comments List */}
        {comments.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageCircle className="h-10 w-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No comments yet
            </h3>
            <p className="text-gray-500">
              Be the first to share your thoughts about this movie!
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {comments.map((comment) => (
              <div
                key={comment.id}
                className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-gray-400 to-gray-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-semibold">
                        {comment.user.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">
                        {comment.user.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {formatRelativeTime(comment.created_at)}
                      </div>
                    </div>
                  </div>
                  {(user?.id === comment.user_id || user?.role === "admin") && (
                    <button
                      onClick={() => handleDeleteComment(comment.id)}
                      className="opacity-0 group-hover:opacity-100 text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition-all duration-200 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <p className="text-gray-700 leading-relaxed">{comment.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteCommentModal.isOpen}
        onClose={closeDeleteCommentModal}
        onConfirm={confirmDeleteComment}
        title="Delete Comment"
        message="Are you sure you want to delete this comment? This action cannot be undone."
        confirmText="Delete Comment"
        cancelText="Cancel"
        type="danger"
        isLoading={isDeletingComment}
      />
    </div>
  );
}
