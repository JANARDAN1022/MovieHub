"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  TrendingUp,
  Star,
  Users,
  MessageCircle,
  Award,
  BookOpen,
  Shield,
  BarChart3,
  Filter,
  Clock,
} from "lucide-react";
import { useAuth } from "./auth-provider";

interface CommunityStats {
  totalMovies: number;
  totalComments: number;
  totalUsers: number;
  trendingMovies: Array<{
    id: string;
    title: string;
    score: number;
  }>;
}

export function CommunitySidebar() {
  const { user } = useAuth();
  const [stats, setStats] = useState<CommunityStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCommunityStats();
  }, []);

  const fetchCommunityStats = async () => {
    try {
      const response = await fetch("/api/community/stats");
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Error fetching community stats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="w-80 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-80 space-y-4 sm:space-y-6">
      {/* Community Info */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-4 sm:p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
            <Award className="h-4 w-4 sm:h-6 sm:w-6 text-white" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
              MovieHub
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              Movie Community
            </p>
          </div>
        </div>
        <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm leading-relaxed mb-4">
          Discover, recommend, and discuss movies with fellow cinephiles. Share
          your favorite films and find your next great watch!
        </p>
        <div className="flex items-center space-x-3 sm:space-x-4 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center space-x-1">
            <Users className="h-3 w-3 sm:h-4 sm:w-4" />
            <span>{stats?.totalUsers || 0} members</span>
          </div>
          <div className="flex items-center space-x-1">
            <MessageCircle className="h-3 w-3 sm:h-4 sm:w-4" />
            <span>{stats?.totalComments || 0} comments</span>
          </div>
        </div>
      </div>

      {/* Community Stats */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-4 sm:p-6">
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4 flex items-center">
          <BarChart3 className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
          Community Stats
        </h3>
        <div className="space-y-2 sm:space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
              Total Movies
            </span>
            <span className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">
              {stats?.totalMovies || 0}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
              Total Comments
            </span>
            <span className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">
              {stats?.totalComments || 0}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
              Active Users
            </span>
            <span className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">
              {stats?.totalUsers || 0}
            </span>
          </div>
        </div>
      </div>

      {/* Trending Movies */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-4 sm:p-6">
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4 flex items-center">
          <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
          Trending Now
        </h3>
        <div className="space-y-2 sm:space-y-3">
          {stats?.trendingMovies?.slice(0, 2).map((movie, index) => (
            <Link
              key={movie.id}
              href={`/movies/${movie.id}`}
              className="block p-2 sm:p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors group"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400">
                    {movie.title}
                  </p>
                  <div className="flex items-center space-x-2 mt-1">
                    <div className="flex items-center space-x-1">
                      <Star className="h-3 w-3 text-yellow-500" />
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {movie.score > 0 ? `+${movie.score}` : movie.score}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400 dark:text-gray-500">
                      •
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      #{index + 1}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          )) || (
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 text-center py-4">
              No trending movies yet
            </p>
          )}
        </div>
      </div>

      {/* Community Guidelines */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl border border-blue-100 dark:border-blue-800 p-4 sm:p-6">
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4 flex items-center">
          <BookOpen className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
          Community Guidelines
        </h3>
        <div className="space-y-2 sm:space-y-3 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
          <div className="flex items-start space-x-2">
            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
            <span>Be respectful and constructive in discussions</span>
          </div>
          <div className="flex items-start space-x-2">
            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
            <span>Share genuine movie recommendations</span>
          </div>
          <div className="flex items-start space-x-2">
            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
            <span>Use descriptive titles and descriptions</span>
          </div>
          <div className="flex items-start space-x-2">
            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
            <span>Vote based on quality, not personal bias</span>
          </div>
        </div>
      </div>

      {/* Admin Panel Link */}
      {user?.role === "admin" && (
        <div className="bg-gradient-to-br from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20 rounded-2xl border border-red-100 dark:border-red-800 p-4 sm:p-6">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4 flex items-center">
            <Shield className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
            Admin Panel
          </h3>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-3 sm:mb-4">
            Manage movies, users, and community content.
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer"
          >
            <Shield className="h-3 w-3 sm:h-4 sm:w-4" />
            <span>Admin Dashboard</span>
          </Link>
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Quick Actions
        </h3>
        <div className="space-y-2">
          <button className="w-full flex items-center space-x-3 p-3 rounded-xl hover:bg-gray-50 transition-colors text-left cursor-pointer">
            <Filter className="h-4 w-4 text-gray-500" />
            <span className="text-sm text-gray-700">Filter Movies</span>
          </button>
          <button className="w-full flex items-center space-x-3 p-3 rounded-xl hover:bg-gray-50 transition-colors text-left cursor-pointer">
            <Clock className="h-4 w-4 text-gray-500" />
            <span className="text-sm text-gray-700">Recent Activity</span>
          </button>
          <button className="w-full flex items-center space-x-3 p-3 rounded-xl hover:bg-gray-50 transition-colors text-left cursor-pointer">
            <Star className="h-4 w-4 text-gray-500" />
            <span className="text-sm text-gray-700">Top Rated</span>
          </button>
        </div>
      </div>
    </div>
  );
}
