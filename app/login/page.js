
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { returnPath } from "@/lib/return-path";

export default function LoginPage() {
  const [visible,setVisible] = useState(false);
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      const next = returnPath(new URLSearchParams(window.location.search).get("next"));
      router.replace(next);
      router.refresh();
    } catch (error) {
      setError(error.message || "Unable to connect. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center
      justify-center bg-gray-100 px-5 py-10">

      <div className="w-full max-w-md rounded-2xl
        bg-white p-8 shadow-lg">

        <Link href="/" className="text-3xl font-bold text-teal-800">
          StayRoute
        </Link>

        <h1 className="mt-8 text-3xl font-bold text-gray-800">
          Welcome Back!
        </h1>

        <p className="mt-2 text-gray-500">
          Login to continue your journey.
        </p>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">

          <div>
            <label htmlFor="email" className="mb-2 block font-medium text-gray-700">
              Email Address
            </label>

            <input
              type="email"
              placeholder="Enter your email"
              id="email" required value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border p-3
              text-gray-800 outline-none focus:border-teal-700"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block font-medium text-gray-700">
              Password
            </label>

            <input
              type={visible ? "text" : "password"}
              placeholder="Enter your password"
              id="password" required value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border p-3
              text-gray-800 outline-none focus:border-teal-700"
            />
          </div>

          <button type="button" aria-pressed={visible} onClick={()=>setVisible(!visible)}>{visible ? "Hide password" : "Show password"}</button>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button
            type="submit" disabled={submitting}
            className="w-full rounded-lg bg-teal-800
            py-3 font-semibold text-white
            transition hover:bg-teal-950"
          >
            Login
          </button>

        </form>

        <p className="mt-6 text-center text-gray-600">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
              onClick={(event) => {
                const next = new URLSearchParams(window.location.search).get("next");
                if (next) {
                  event.preventDefault();
                  router.push("/signup?" + new URLSearchParams({ next: returnPath(next) }));
                }
              }}
            className="font-semibold text-teal-800 hover:underline"
          >
            Sign Up
          </Link>
        </p>

        <Link
          href="/"
          className="mt-6 block text-center text-sm text-gray-500
          hover:text-teal-800"
        >
          ← Back to Homepage
        </Link>

      </div>
    </main>
  );
}
