"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Shield,
  Trash2,
  Eye,
  ThumbsUp,
  ThumbsDown,
  MessageCircle,
  Calendar,
  User,
  Search,
  Users,
  Film,
  MessageSquare,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { ConfirmationModal } from "@/components/confirmation-modal";
import { MovieWithDetails } from "@/types/database";

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [movies, setMovies] = useState<MovieWithDetails[]>([]);
  const [loadingMovies, setLoadingMovies] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [stats, setStats] = useState({
    totalMovies: 0,
    totalUsers: 0,
    totalComments: 0,
    totalVisits: 0,
  });
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    movieId: string | null;
    movieTitle: string;
  }>({
    isOpen: false,
    movieId: null,
    movieTitle: "",
  });
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (loading) return; // Wait for auth to load

    if (!user) {
      router.push("/");
      return;
    }

    if (user.role !== "admin") {
      toast.error("Access denied. Admin privileges required.");
      router.push("/");
      return;
    }

    // Only fetch data if user is confirmed admin
    fetchMovies();
    fetchStats();
  }, [user, loading, router]);

  const fetchMovies = async () => {
    try {
      setLoadingMovies(true);
      const response = await fetch("/api/movies");
      const data = await response.json();

      if (response.ok) {
        setMovies(data.movies);
      } else {
        toast.error("Failed to fetch movies");
      }
    } catch (error) {
      console.error("Error fetching movies:", error);
      toast.error("Failed to fetch movies");
    } finally {
      setLoadingMovies(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/community/stats");
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const handleDeleteMovie = (movieId: string, movieTitle: string) => {
    setDeleteModal({
      isOpen: true,
      movieId,
      movieTitle,
    });
  };

  const confirmDeleteMovie = async () => {
    if (!deleteModal.movieId) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/movies/${deleteModal.movieId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setMovies(movies.filter((movie) => movie.id !== deleteModal.movieId));
        toast.success("Movie deleted successfully");
        fetchStats(); // Refresh stats
        setDeleteModal({ isOpen: false, movieId: null, movieTitle: "" });
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to delete movie");
      }
    } catch (error) {
      console.error("Error deleting movie:", error);
      toast.error("Failed to delete movie");
    } finally {
      setIsDeleting(false);
    }
  };

  const closeDeleteModal = () => {
    if (!isDeleting) {
      setDeleteModal({ isOpen: false, movieId: null, movieTitle: "" });
    }
  };

  const filteredMovies = movies.filter(
    (movie) =>
      movie.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      movie.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      movie.user.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedMovies = [...filteredMovies].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      case "oldest":
        return (
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
      case "score":
        return b.votes.score - a.votes.score;
      case "visits":
        return (b.visit_count || 0) - (a.visit_count || 0);
      case "comments":
        return b.comments_count - a.comments_count;
      default:
        return 0;
    }
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600"></div>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-600 rounded-xl flex items-center justify-center">
              <Shield className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Admin Dashboard
              </h1>
              <p className="text-gray-600">
                Manage movies, users, and community content
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Movies
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.totalMovies}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Film className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.totalUsers}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <Users className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Comments
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.totalComments}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <MessageSquare className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Visits
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.totalVisits}
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <Eye className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Movies Management */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">
                Movies Management
              </h2>
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search movies..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer bg-white"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="score">Highest Score</option>
                  <option value="visits">Most Visits</option>
                  <option value="comments">Most Comments</option>
                </select>
              </div>
            </div>
          </div>

          <div className="p-6">
            {loadingMovies ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-200 border-t-blue-600"></div>
              </div>
            ) : sortedMovies.length === 0 ? (
              <div className="text-center py-12">
                <Film className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No movies found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {sortedMovies.map((movie) => (
                  <div
                    key={movie.id}
                    className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          {movie.title}
                        </h3>
                        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                          {movie.description}
                        </p>

                        <div className="flex items-center space-x-6 text-sm text-gray-500 mb-4">
                          <div className="flex items-center space-x-1">
                            <User className="h-4 w-4" />
                            <span>{movie.user.name}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-4 w-4" />
                            <span>
                              {new Date(movie.created_at).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Eye className="h-4 w-4" />
                            <span>{movie.visit_count || 0} visits</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <MessageCircle className="h-4 w-4" />
                            <span>{movie.comments_count} comments</span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-1 text-green-600">
                            <ThumbsUp className="h-4 w-4" />
                            <span className="text-sm font-medium">
                              {movie.votes.up}
                            </span>
                          </div>
                          <div className="flex items-center space-x-1 text-red-600">
                            <ThumbsDown className="h-4 w-4" />
                            <span className="text-sm font-medium">
                              {movie.votes.down}
                            </span>
                          </div>
                          <div className="text-sm font-semibold text-gray-900">
                            Score: {movie.votes.score}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 ml-4">
                        <button
                          onClick={() => router.push(`/movies/${movie.id}`)}
                          className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() =>
                            handleDeleteMovie(movie.id, movie.title)
                          }
                          className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={closeDeleteModal}
        onConfirm={confirmDeleteMovie}
        title="Delete Movie"
        message={`Are you sure you want to delete "${deleteModal.movieTitle}"? This action cannot be undone and will permanently remove the movie and all its associated data.`}
        confirmText="Delete Movie"
        cancelText="Cancel"
        type="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}
