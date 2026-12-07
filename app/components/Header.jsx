
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function Header() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkUser() {
      try {
        const response = await fetch("/api/auth/me");
        const data = await response.json();

        if (response.ok && data.success) {
          setUser(data.user);
        }
      } catch (error) {
        console.error("Authentication check failed:", error);
      } finally {
        setLoading(false);
      }
    }

    checkUser();
  }, []);

  async function handleLogout() {
    try {
      const response = await fetch("/api/logout", {
        method: "POST",
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setUser(null);
        window.location.href = "/";
      } else {
        alert("Logout failed. Please try again.");
      }
    } catch (error) {
      console.error("Logout error:", error);
      alert("Unable to logout. Please try again.");
    }
  }

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 px-8 py-5 shadow-sm">

      {/* Logo */}
      <Link href="/">
        <h1 className="text-3xl font-bold text-red-600">
          OYO
        </h1>
      </Link>

      {/* Navigation */}
      <nav className="flex flex-wrap items-center gap-6 text-gray-700">

        <div className="cursor-pointer hover:text-red-600">
          Become a Member
        </div>

        <div className="cursor-pointer hover:text-red-600">
          List Your Property
        </div>

        {!loading && (
          user ? (
            <div className="flex flex-wrap items-center gap-5">

              {/* My Bookings */}
              <Link
                href="/my-bookings"
                className="font-medium hover:text-red-600"
              >
                My Bookings
              </Link>

              {/* User Name */}
              <span className="font-semibold text-gray-800">
                Hi, {user.name}
              </span>

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="cursor-pointer hover:text-red-600"
              >
                Logout
              </button>

            </div>
          ) : (
            <Link
              href="/login"
              className="cursor-pointer hover:text-red-600"
            >
              Login / Signup
            </Link>
          )
        )}

      </nav>
    </header>
  );
}
