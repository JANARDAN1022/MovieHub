import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function formatRelativeTime(date: string | Date) {
  const now = new Date();
  const targetDate = new Date(date);
  const diffInSeconds = Math.floor(
    (now.getTime() - targetDate.getTime()) / 1000
  );

  if (diffInSeconds < 60) {
    return "just now";
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes}m ago`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours}h ago`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) {
    return `${diffInDays}d ago`;
  }

  return formatDate(date);
}

export function calculateScore(upvotes: number, downvotes: number): number {
  return upvotes - downvotes;
}

export function getScoreColor(score: number): string {
  if (score > 0) return "text-green-600";
  if (score < 0) return "text-red-600";
  return "text-gray-600";
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validatePassword(password: string): {
  valid: boolean;
  message?: string;
} {
  if (password.length < 6) {
    return {
      valid: false,
      message: "Password must be at least 6 characters long",
    };
  }
  return { valid: true };
}

export function validateMovieTitle(title: string): {
  valid: boolean;
  message?: string;
} {
  if (!title.trim()) {
    return { valid: false, message: "Movie title is required" };
  }
  if (title.length > 200) {
    return {
      valid: false,
      message: "Movie title must be less than 200 characters",
    };
  }
  return { valid: true };
}

export function validateMovieDescription(description: string): {
  valid: boolean;
  message?: string;
} {
  if (!description.trim()) {
    return { valid: false, message: "Movie description is required" };
  }
  if (description.length > 1000) {
    return {
      valid: false,
      message: "Movie description must be less than 1000 characters",
    };
  }
  return { valid: true };
}

export function validateComment(body: string): {
  valid: boolean;
  message?: string;
} {
  if (!body.trim()) {
    return { valid: false, message: "Comment cannot be empty" };
  }
  if (body.length > 500) {
    return {
      valid: false,
      message: "Comment must be less than 500 characters",
    };
  }
  return { valid: true };
}
