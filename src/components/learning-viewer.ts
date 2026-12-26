"use client";

import type { UserProfile } from "@/lib/auth-types";
import { useAuth } from "./auth-provider";

// Temporary public mock access, limited to the learning screens.
export const PUBLIC_LEARNING_MOCK = true;
const mockStartedAt = new Date().toISOString();
const mockExpiry = Date.parse(mockStartedAt) + 90 * 86_400_000;
const guest: UserProfile = {
  id: "public-learning-guest", firstName: "Guest", lastName: "Learner",
  email: "", avatar: "blue", role: "student", level: "Lifelong learner",
  country: "", learningGoal: "", interests: [], createdAt: mockStartedAt, enrollments: [],
};

export function useLearningViewer() {
  const auth = useAuth();
  const isMock = PUBLIC_LEARNING_MOCK && !auth.user;
  return {
    user: auth.user ?? (isMock ? guest : null),
    isMock, loading: isMock ? false : auth.loading, mockExpiry,
  };
}
