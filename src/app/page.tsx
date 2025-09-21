"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { MovieList } from "@/components/movie-list";
import { CommunitySidebar } from "@/components/community-sidebar";
import { AuthModal } from "@/components/auth-modal";

function HomeContent() {
  const searchParams = useSearchParams();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"signin" | "signup">(
    "signin"
  );

  useEffect(() => {
    // Check if this is an email confirmation
    const code = searchParams.get("code");
    if (code) {
      // Show success message and open sign in modal
      toast.success(
        "Email verified successfully! Please sign in to continue.",
        {
          duration: 5000,
        }
      );
      setAuthModalMode("signin");
      setIsAuthModalOpen(true);

      // Clean up the URL
      const url = new URL(window.location.href);
      url.searchParams.delete("code");
      window.history.replaceState({}, "", url.toString());
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-8">
          {/* Main Content */}
          <div className="flex-1 min-w-0">
            <MovieList />
          </div>

          {/* Community Sidebar */}
          <div className="hidden lg:block lg:w-80 xl:w-96 flex-shrink-0">
            <div className="sticky top-24">
              <CommunitySidebar />
            </div>
          </div>
        </div>
      </div>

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

export default function Home() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <HomeContent />
    </Suspense>
  );
}
