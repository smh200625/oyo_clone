
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { returnPath } from "@/lib/return-path";

export default function Signup() {
  const [name, setName] = useState("");
  const [visible,setVisible] = useState(false);
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSignup(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      const next = returnPath(new URLSearchParams(window.location.search).get("next"));
      router.push("/login?" + new URLSearchParams({ next }));
    } catch (error) {
      setError(error.message || "Unable to connect. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
      <div className="bg-white w-full max-w-md p-8 rounded-xl shadow-lg">
        <Link href="/" className="text-3xl font-bold text-teal-800">
          StayRoute
        </Link>

        <h1 className="text-2xl font-bold mt-6 mb-2">
          Create your account
        </h1>

        <p className="text-gray-500 mb-6">
          Sign up to book your favourite stays.
        </p>

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium mb-1">
              Full Name
            </label>
            <input
              type="text"
              id="name" required value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-1">
              Email Address
            </label>
            <input
              type="email"
              id="email" required value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium mb-1">
              Password
            </label>
            <input
              type={visible ? "text" : "password"}
              id="password" required value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
              className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>

          <button type="button" aria-pressed={visible} onClick={()=>setVisible(!visible)}>{visible ? "Hide password" : "Show password"}</button>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button
            type="submit" disabled={submitting}
            className="w-full bg-teal-800 text-white py-3 rounded-lg font-semibold hover:bg-teal-950"
          >
            Create Account
          </button>
        </form>

        <p className="text-center text-sm mt-6 text-gray-600">
          Already have an account?{" "}
          <Link href="/login"
              onClick={(event) => {
                const next = new URLSearchParams(window.location.search).get("next");
                if (next) {
                  event.preventDefault();
                  router.push("/login?" + new URLSearchParams({ next: returnPath(next) }));
                }
              }} className="text-teal-800 font-semibold">
            Login
          </Link>
        </p>

        <Link
          href="/"
          className="block text-center text-sm text-gray-500 mt-4 hover:text-teal-800"
        >
          Back to Homepage
        </Link>
      </div>
    </div>
  );
}
