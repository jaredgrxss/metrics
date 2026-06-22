"use client";

import Image from "next/image";
import { handleLogin } from "../actions";
import Link from "next/link";

export default function Login() {
  return (
    <section className="min-h-screen flex flex-col px-5 gap-y-5">
      {/* Logo */}
      <Image
        src="metrics-m.svg"
        alt="Company Logo"
        width={50}
        height={50}
        className="mt-30 mx-auto"
      />

      <p className="mx-auto font-semibold text-black/70">Sign In</p>

      {/* Form */}
      <form action={handleLogin} className="flex flex-col mt-5 gap-y-4 px-5">
        <input
          type="email"
          placeholder="Email address"
          className="text-black/60  bg-gray-100 rounded-lg p-2 w-full"
        />
        <input
          type="password"
          placeholder="Password"
          className="text-black/60  bg-gray-100 rounded-lg p-2 w-full"
        />
        <button type="submit" className="bg-blue-800 text-white rounded-lg p-1">
          Sign In
        </button>
      </form>

      <Link
        href="/reset-password"
        className="text-center text-black/30 text-xs"
      >
        Forgot your password?
      </Link>

      <div className="flex items-center gap-x-2">
        <hr className="flex-1" />
        <p>OR</p>
        <hr className="flex-1" />
      </div>
      {/* OAuth */}
      <Link href="/oauth/google" className="mt-5 text-center">
        Login with Google
      </Link>
    </section>
  );
}
