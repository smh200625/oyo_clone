
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Header() {
  const router = useRouter();
  const [message,setMessage]=useState("");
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
        router.replace("/");
        router.refresh();
      } else {
        setMessage("Logout failed. Please try again.");
      }
    } catch (error) {
      console.error("Logout error:", error);
      setMessage("Unable to logout. Please try again.");
    }
  }

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 px-8 py-5 shadow-sm">

      {/* Logo */}
      <Link href="/">
        <span className="text-2xl font-bold tracking-tight text-teal-900">StayRoute</span>
      </Link>

      {/* Navigation */}
      <nav className="flex flex-wrap items-center gap-6 text-gray-700">
        <Link href="/nearby" className="font-medium text-teal-800">Hotels near me</Link>
        <Link href="/demo" className="font-medium text-teal-800">Try demo</Link>

        {!loading && (
          user ? (
            <div className="flex flex-wrap items-center gap-5">

              <Link href="/profile">Profile & saved stays</Link>
              {user.role === "admin" && <Link href="/admin">Administration</Link>}
              {/* My Bookings */}
              <Link
                href="/my-bookings"
                className="font-medium hover:text-teal-800"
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
                className="cursor-pointer hover:text-teal-800"
              >
                Logout
              </button>

            </div>
          ) : (
            <Link
              href="/login"
              className="cursor-pointer hover:text-teal-800"
            >
              Login / Signup
            </Link>
          )
        )}

      </nav>
      {message && <p role="alert">{message}</p>}
    </header>
  );
}
