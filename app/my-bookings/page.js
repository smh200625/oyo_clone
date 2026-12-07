
"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/app/components/Header";
import { hotelToday } from "@/lib/stay";

export default function MyBookings() {
  const router = useRouter();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const fetchBookings = useCallback(async () => {
    const response = await fetch("/api/bookings");
    return { response, data: await response.json() };
  }, []);

  const refreshBookings = useCallback(() => {
    return fetchBookings().then(({ response, data }) => {

      if (response.status === 401) {
        router.replace("/login?next=%2Fmy-bookings");
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to fetch bookings.");
      }

      setBookings(data.bookings);
      setError("");
    }).catch(() => {
      setError("Unable to load your bookings. Please try again.");
    }).finally(() => setLoading(false));
  }, [fetchBookings, router]);

  useEffect(() => {
    void refreshBookings();
  }, [refreshBookings]);

  function formatDate(date) {
    return new Date(date).toLocaleDateString("en-IN", {
      timeZone: "UTC",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function getBookingStatusStyle(status) {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-700";
      case "cancelled":
        return "bg-gray-100 text-gray-600";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  }

  function getPaymentStatusStyle(status) {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "failed":
        return "bg-red-100 text-red-700";
      case "refunded":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  }

  function formatStatus(status) {
    if (!status) return "Not Recorded";

    return status.charAt(0).toUpperCase() + status.slice(1);
  }

  async function handleCancel(bookingId) {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this booking? Cancellation does not automatically refund a successful payment."
    );

    if (!confirmCancel) return;

    setCancellingId(bookingId);

    try {
      const response = await fetch("/api/bookings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ bookingId }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(data.message || "Unable to cancel booking.");
        return;
      }

      alert("Booking cancelled successfully!");

      await refreshBookings();
    } catch (err) {
      console.error("Cancellation error:", err);
      alert("Something went wrong. Please try again.");
    } finally {
      setCancellingId(null);
    }
  }

  if (loading) {
    return (
      <div className="py-20 text-center text-gray-500">
        Loading your bookings...
      </div>
    );
  }

  return (
    <>
    <Header />
    <main className="flex-1 bg-gray-50 px-6 py-12 md:px-12">
      <div className="mx-auto max-w-6xl">

        {/* Page Heading */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-gray-800">
            My Bookings
          </h1>

          <p className="mt-2 text-gray-500">
            Manage and view all your hotel reservations.
          </p>
        </div>

        {bookings.some((booking) => booking.status === "pending" && booking.razorpayOrderId) && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-amber-50 p-4 text-amber-950">
            <p>If you completed an online payment, refresh your bookings to check for confirmation.</p>
            <button className="font-semibold underline" onClick={refreshBookings}>Refresh bookings</button>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <p className="mb-6 text-center text-red-500">
            {error}
          </p>
        )}

        {/* No Bookings */}
        {!error && bookings.length === 0 && (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <h2 className="text-xl font-bold text-gray-800">
              No bookings yet!
            </h2>

            <p className="mt-2 text-gray-500">
              You haven&apos;t booked any hotels yet.
            </p>

            <button
              onClick={() => router.push("/")}
              className="mt-6 rounded-lg bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700"
            >
              Explore Hotels
            </button>
          </div>
        )}

        {/* Booking Cards */}
        <div className="grid grid-cols-1 gap-6">

          {bookings.map((booking) => (
            <div
              key={booking._id}
              className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm md:flex"
            >

              {/* Hotel Image */}
              <Image unoptimized width={800} height={540}
                src={
                  booking.hotel?.images?.[0] ||
                  "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800"
                }
                alt={booking.hotel?.name || "Hotel"}
                className="h-56 w-full object-cover md:h-auto md:w-72"
              />

              {/* Booking Details */}
              <div className="flex-1 p-6">

                {/* Hotel Name and Booking Status */}
                <div className="flex flex-wrap items-start justify-between gap-3">

                  <div>
                    <h2 className="text-xl font-bold text-gray-800">
                      {booking.hotel?.name || "Hotel unavailable"}
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      {booking.hotel?.address}, {booking.hotel?.city}
                    </p>
                  </div>

                  <span
                    className={`rounded-md px-3 py-1 text-sm font-semibold ${getBookingStatusStyle(
                      booking.status
                    )}`}
                  >
                    {formatStatus(booking.status)}
                  </span>

                </div>

                {/* Booking Information */}
                <div className="mt-6 grid grid-cols-2 gap-5 md:grid-cols-3">

                  <div>
                    <p className="text-sm text-gray-500">
                      Check-in
                    </p>

                    <p className="mt-1 font-semibold text-gray-800">
                      {formatDate(booking.checkIn)}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Check-out
                    </p>

                    <p className="mt-1 font-semibold text-gray-800">
                      {formatDate(booking.checkOut)}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Guests
                    </p>

                    <p className="mt-1 font-semibold text-gray-800">
                      {booking.guests}
                    </p>
                  </div>

                </div>

                {/* Total Price */}
                <div className="mt-6 border-t pt-4">
                  <p className="text-sm text-gray-500">
                    Total Booking Amount
                  </p>

                  <p className="mt-1 text-2xl font-bold text-red-600">
                    ₹{booking.totalPrice?.toLocaleString("en-IN")}
                  </p>
                </div>

                {/* Payment Information */}
                <div className="mt-5 rounded-lg bg-gray-50 p-4">

                  <h3 className="mb-3 font-bold text-gray-800">
                    Payment Information
                  </h3>

                  <div className="flex flex-wrap items-center justify-between gap-3">

                    <div>
                      <p className="text-sm text-gray-500">
                        Payment Status
                      </p>

                      <span
                        className={`mt-2 inline-block rounded-md px-3 py-1 text-sm font-semibold ${getPaymentStatusStyle(
                          booking.paymentStatus
                        )}`}
                      >
                        {booking.paymentMethod === "property" && booking.paymentStatus === "pending"
                          ? booking.status === "cancelled" ? "No payment due" : "Due at property"
                          : formatStatus(booking.paymentStatus)}
                      </span>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500">
                        Payment Method
                      </p>

                      <p className="mt-2 font-semibold text-gray-800">
                        {booking.paymentMethod === "property" ? "Pay at property"
                          : booking.razorpayOrderId ? "Razorpay" : "Not recorded"}
                      </p>
                    </div>

                  </div>

                  {/* Booking ID */}
                  <div className="mt-4">
                    <p className="text-sm text-gray-500">
                      Booking ID
                    </p>

                    <p className="mt-1 break-all text-sm font-medium text-gray-700">
                      {booking._id}
                    </p>
                  </div>

                  {/* Razorpay Payment ID */}
                  {booking.razorpayPaymentId && (
                    <div className="mt-3">
                      <p className="text-sm text-gray-500">
                        Razorpay Payment ID
                      </p>

                      <p className="mt-1 break-all text-sm font-medium text-gray-700">
                        {booking.razorpayPaymentId}
                      </p>
                    </div>
                  )}

                </div>

                {/* Cancel Booking Button */}
                {booking.status === "confirmed" && booking.checkIn.slice(0, 10) >= hotelToday() && (
                  <button
                    onClick={() => handleCancel(booking._id)}
                    disabled={cancellingId === booking._id}
                    className="mt-5 rounded-lg border border-red-600 px-5 py-2 font-semibold text-red-600 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
                  >
                    {cancellingId === booking._id
                      ? "Cancelling..."
                      : "Cancel Booking"}
                  </button>
                )}

              </div>
            </div>
          ))}

        </div>

      </div>
    </main>
    </>
  );
}
