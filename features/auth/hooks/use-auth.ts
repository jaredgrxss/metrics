"use client";

import type { SubmitEvent } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function useAuth() {
  const router = useRouter();
  const [pendingMethod, setPendingMethod] = useState<
    "email" | "google" | "signOut" | null
  >(null);
  const [error, setError] = useState<string | null>(null);

  async function signInWithEmail(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    setPendingMethod("email");
    setError(null);

    const formData = new FormData(event.currentTarget);

    const result = await authClient.signIn.email({
      email: String(formData.get("email")),
      password: String(formData.get("password")),
      callbackURL: "/dashboard",
      rememberMe: true,
    });

    if (result.error) {
      setError(result.error.message ?? "Unable to sign in.");
      setPendingMethod(null);
    }
  }

  async function signInWithGoogle() {
    setPendingMethod("google");
    setError(null);

    const result = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
      errorCallbackURL: "/login",
    });

    if (result.error) {
      setError(result.error.message ?? "Unable to connect to Google.");
      setPendingMethod(null);
    }
  }

  async function signOut() {
    setPendingMethod("signOut");
    setError(null);

    const result = await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/login");
          router.refresh();
        },
      },
    });

    if (result.error) {
      setError(result.error.message ?? "Unable to sign out.");
      setPendingMethod(null);
    }
  }

  return {
    error,
    isEmailLoading: pendingMethod === "email",
    isGoogleLoading: pendingMethod === "google",
    isSignOutLoading: pendingMethod === "signOut",
    signInWithEmail,
    signInWithGoogle,
    signOut,
  };
}
