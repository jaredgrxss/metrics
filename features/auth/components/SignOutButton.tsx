"use client";

import { useAuth } from "../hooks/use-auth";

export default function SignOutButton() {
  const { isSignOutLoading, signOut } = useAuth();

  return (
    <button
      type="button"
      onClick={signOut}
      disabled={isSignOutLoading}
      className="rounded-lg px-3 py-2 text-left text-sm text-black/60 transition-colors hover:bg-black/[0.03] hover:text-black disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isSignOutLoading ? "Logging out..." : "Log out"}
    </button>
  );
}
