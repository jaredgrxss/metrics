"use client";

import Image from "next/image";
import Link from "next/link";
import { useAuth } from "../hooks/use-auth";

export default function Login() {
  const {
    error,
    isEmailLoading,
    isGoogleLoading,
    signInWithEmail,
    signInWithGoogle,
  } = useAuth();

  return (
    <section className="min-h-screen flex flex-col items-center justify-center gap-y-5">
      {/* Logo */}
      <Image
        src="/metrics-m.svg"
        alt="Company Logo"
        width={50}
        height={50}
        className="mx-auto"
        priority
      />

      <p className="text-center font-semibold text-black/70">Sign In</p>

      {/* Form */}
      <form
        onSubmit={signInWithEmail}
        className="flex flex-col mt-5 gap-y-4 w-full max-w-xs"
      >
        <input
          type="email"
          name="email"
          placeholder="Email address"
          className="text-black/60 border border-black/10 bg-gray-100 rounded-lg px-4 py-2 w-full"
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          className="text-black/60 border border-black/10 bg-gray-100 rounded-lg px-4 py-2 w-full"
        />
        <button
          type="submit"
          disabled={isEmailLoading}
          className="cursor-pointer bg-blue-800 text-white rounded-lg shadow-md p-1"
        >
          {isEmailLoading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <Link
        href="/reset-password"
        className="text-center text-black/30 text-xs"
      >
        Forgot your password?
      </Link>

      <div className="flex w-full max-w-xs items-center gap-x-2">
        <hr className="flex-1 border-black/30" />
        <p className="text-xs">OR</p>
        <hr className="flex-1 border-black/30" />
      </div>

      {/* OAuth */}
      <button
        onClick={signInWithGoogle}
        disabled={isGoogleLoading}
        className="cursor-pointer w-full max-w-xs mx-5 mt-1 flex items-center justify-center gap-3 rounded-lg border border-black/15 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-md transition-colors hover:bg-gray-50 active:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
      >
        <Image
          src="/google.svg"
          alt=""
          width={18}
          height={18}
          aria-hidden="true"
        />
        <span>
          {isGoogleLoading ? "Connecting to Google..." : "Continue with Google"}
        </span>
      </button>

      {error && (
        <p role="alert" className="mt-2 text-center text-sm text-red-600">
          {error}
        </p>
      )}
    </section>
  );
}
