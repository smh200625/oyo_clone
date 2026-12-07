
"use client";

import { useState } from "react";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  
const handleLogin = async (e) => {
  e.preventDefault();

  if (!email || !password) {
    alert("Please enter your email and password.");
    return;
  }

  try {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
      }),
    });

    const data = await response.json();

    if (response.ok) {
      alert("Login successful! Welcome, " + data.user.name);

      window.location.href = "/";
    } else {
      alert(data.message || "Login failed.");
    }
  } catch (error) {
    console.error("Login error:", error);
    alert("Unable to connect to the server. Please try again.");
  }
};


  return (
    <main className="flex min-h-screen items-center
      justify-center bg-gray-100 px-5 py-10">

      <div className="w-full max-w-md rounded-2xl
        bg-white p-8 shadow-lg">

        <Link href="/" className="text-3xl font-bold text-red-600">
          OYO
        </Link>

        <h1 className="mt-8 text-3xl font-bold text-gray-800">
          Welcome Back!
        </h1>

        <p className="mt-2 text-gray-500">
          Login to continue your journey.
        </p>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Email Address
            </label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border p-3
              text-gray-800 outline-none focus:border-red-500"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Password
            </label>

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border p-3
              text-gray-800 outline-none focus:border-red-500"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-red-600
            py-3 font-semibold text-white
            transition hover:bg-red-700"
          >
            Login
          </button>

        </form>

        <p className="mt-6 text-center text-gray-600">
          Don't have an account?{" "}
          <Link
            href="/signup"
            className="font-semibold text-red-600 hover:underline"
          >
            Sign Up
          </Link>
        </p>

        <Link
          href="/"
          className="mt-6 block text-center text-sm text-gray-500
          hover:text-red-600"
        >
          ← Back to Homepage
        </Link>

      </div>
    </main>
  );
}
