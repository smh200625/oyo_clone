
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

// Load Razorpay Checkout script
function loadRazorpayScript() {
  return new Promise((resolve) => {
    // Check whether the script is already loaded
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
}

export default function HotelDetails() {
  const { id } = useParams();
  const router = useRouter();

  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);

  const [bookingLoading, setBookingLoading] = useState(false);
  const [today, setToday] = useState("");

  useEffect(() => {
    const currentDate = new Date();

    const localDate = new Date(
      currentDate.getTime() -
        currentDate.getTimezoneOffset() * 60000
    )
      .toISOString()
      .split("T")[0];

    setToday(localDate);
  }, []);

  useEffect(() => {
    async function fetchHotel() {
      try {
        const response = await fetch(`/api/hotels/${id}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Hotel not found.");
        }

        setHotel(data.hotel);
      } catch (err) {
        console.error("Hotel details error:", err);
        setError("Unable to load hotel details.");
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchHotel();
    }
  }, [id]);

  // Calculate number of nights
  const nights =
    checkIn &&
    checkOut &&
    new Date(checkOut) > new Date(checkIn)
      ? Math.ceil(
          (new Date(checkOut) - new Date(checkIn)) /
            (1000 * 60 * 60 * 24)
        )
      : 0;

  const totalPrice = hotel ? nights * hotel.price : 0;

  // Handle Razorpay payment
  async function handleBooking(e) {
    e.preventDefault();

    if (!checkIn || !checkOut || !guests) {
      alert("Please fill in all booking details.");
      return;
    }

    if (nights <= 0) {
      alert("Check-out date must be after check-in date.");
      return;
    }

    setBookingLoading(true);

    try {
      // Step 1: Load Razorpay Checkout
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        alert("Unable to load Razorpay. Please check your internet connection.");
        return;
      }

      // Step 2: Create an order on the server
      const orderResponse = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          hotelId: id,
          checkIn,
          checkOut,
          guests: Number(guests),
        }),
      });

      const orderData = await orderResponse.json();

      if (orderResponse.status === 401) {
        alert("Please login before booking a hotel.");
        router.push("/login");
        return;
      }

      if (!orderResponse.ok || !orderData.success) {
        alert(orderData.message || "Unable to create payment order.");
        return;
      }

      // Step 3: Configure Razorpay Checkout
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "OYO Clone",
        description: `Booking at ${orderData.hotelName}`,
        order_id: orderData.orderId,

        handler: async function (paymentResponse) {
          try {
            // Step 4: Verify payment on the server
            const verifyResponse = await fetch(
              "/api/payments/verify-payment",
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  bookingId: orderData.bookingId,
                  razorpay_order_id:
                    paymentResponse.razorpay_order_id,
                  razorpay_payment_id:
                    paymentResponse.razorpay_payment_id,
                  razorpay_signature:
                    paymentResponse.razorpay_signature,
                }),
              }
            );

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok || !verifyData.success) {
              alert(
                verifyData.message ||
                  "Payment verification failed. Please contact support."
              );
              return;
            }

            alert("Payment successful! Your hotel booking is confirmed.");

            setCheckIn("");
            setCheckOut("");
            setGuests(1);

            router.push("/my-bookings");
          } catch (err) {
            console.error("Payment verification error:", err);
            alert(
              "Payment was completed, but verification could not be completed. Please check My Bookings before trying again."
            );
          }
        },

        modal: {
          ondismiss: function () {
            alert("Payment window closed. Your booking is not confirmed.");
          },
        },

        theme: {
          color: "#e11d48",
        },
      };

      // Step 5: Open Razorpay Checkout
      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (response) {
        console.error("Payment failed:", response.error);

        alert(
          response.error.description ||
            "Payment failed. Please try again."
        );
      });

      razorpay.open();

    } catch (err) {
      console.error("Booking/payment error:", err);
      alert("Unable to process payment. Please try again.");
    } finally {
      setBookingLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="py-20 text-center text-gray-500">
        Loading hotel details...
      </div>
    );
  }

  if (error || !hotel) {
    return (
      <div className="py-20 text-center text-red-500">
        {error || "Hotel not found."}
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-10 md:px-12">
      <div className="mx-auto max-w-6xl">

        {/* Hotel Name */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800">
            {hotel.name}
          </h1>

          <p className="mt-2 text-gray-500">
            {hotel.address}, {hotel.city}
          </p>

          <span className="mt-3 inline-block rounded-md bg-green-600 px-3 py-1 text-sm font-semibold text-white">
            ★ {hotel.rating} Rating
          </span>
        </div>

        {/* Hotel Image */}
        <div className="overflow-hidden rounded-2xl shadow-md">
          <img
            src={
              hotel.images?.[0] ||
              "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200"
            }
            alt={hotel.name}
            className="h-72 w-full object-cover md:h-[450px]"
          />
        </div>

        {/* Hotel Information */}
        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">

          {/* Description and Facilities */}
          <div className="rounded-xl bg-white p-6 shadow-sm md:col-span-2">
            <h2 className="text-2xl font-bold text-gray-800">
              About this hotel
            </h2>

            <p className="mt-4 leading-7 text-gray-600">
              {hotel.description}
            </p>

            <h2 className="mt-8 text-xl font-bold text-gray-800">
              Hotel Facilities
            </h2>

            <div className="mt-4 flex flex-wrap gap-3">
              {hotel.facilities?.map((facility, index) => (
                <span
                  key={index}
                  className="rounded-lg bg-gray-100 px-4 py-2 text-sm text-gray-700"
                >
                  {facility}
                </span>
              ))}
            </div>
          </div>

          {/* Booking Section */}
          <div className="h-fit rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              Price per night
            </p>

            <h2 className="mt-2 text-3xl font-bold text-red-600">
              ₹{hotel.price}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Per room, per night
            </p>

            <hr className="my-5" />

            <h3 className="mb-4 text-xl font-bold text-gray-800">
              Book Your Stay
            </h3>

            <form onSubmit={handleBooking}>

              {/* Check-in */}
              <div className="mb-4">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Check-in Date
                </label>

                <input
                  type="date"
                  value={checkIn}
                  min={today || undefined}
                  onChange={(e) => setCheckIn(e.target.value)}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-3 outline-none focus:border-red-500"
                />
              </div>

              {/* Check-out */}
              <div className="mb-4">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Check-out Date
                </label>

                <input
                  type="date"
                  value={checkOut}
                  min={checkIn || today || undefined}
                  onChange={(e) => setCheckOut(e.target.value)}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-3 outline-none focus:border-red-500"
                />
              </div>

              {/* Guests */}
              <div className="mb-5">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Number of Guests
                </label>

                <select
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-3 outline-none focus:border-red-500"
                >
                  {[1, 2, 3, 4, 5, 6].map((number) => (
                    <option key={number} value={number}>
                      {number} {number === 1 ? "Guest" : "Guests"}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Calculation */}
              {nights > 0 && (
                <div className="mb-5 rounded-lg bg-gray-50 p-4">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>
                      ₹{hotel.price} × {nights} nights
                    </span>

                    <span>₹{totalPrice}</span>
                  </div>

                  <hr className="my-3" />

                  <div className="flex justify-between font-bold text-gray-800">
                    <span>Total Amount</span>

                    <span className="text-red-600">
                      ₹{totalPrice}
                    </span>
                  </div>
                </div>
              )}

              {/* Payment Button */}
              <button
                type="submit"
                disabled={bookingLoading || !today}
                className="w-full rounded-lg bg-red-600 py-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {bookingLoading
                  ? "Processing..."
                  : "Proceed to Payment"}
              </button>

              <p className="mt-3 text-center text-xs text-gray-500">
                Secure payment powered by Razorpay
              </p>

            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
