
"use client";


import HotelGallery from "@/app/components/HotelGallery";
import PropertyMap from "@/app/components/PropertyMap";
import Link from "next/link";
import {roomOptions} from "@/lib/rooms.mjs";
import Reviews from "@/app/components/Reviews";
import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";

import Header from "@/app/components/Header";
import { hotelToday, stayNights } from "@/lib/stay";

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

export default function HotelPage() {
  return (
    <>
      <Header />
      <Suspense fallback={<p className="p-8">Loading hotel…</p>}>
        <HotelDetails />
      </Suspense>
    </>
  );
}

function HotelDetails() {
  const { id } = useParams();
  const router = useRouter();
  const params = useSearchParams();
  const [saved,setSaved] = useState("");
  const [availability,setAvailability]=useState(null);
  const [related,setRelated]=useState([]);
  const [hotel, setHotel] = useState(null);
  const [mode, setMode] = useState("unavailable");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [rooms,setRooms] = useState(Number(params.get("rooms")) || 1);
  const [roomCategory,setRoomCategory] = useState(params.get("roomCategory")==="Family"?"Family":"Classic");
  const [bookingError, setBookingError] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [checkIn, setCheckIn] = useState(params.get("checkIn") || "");
  const [checkOut, setCheckOut] = useState(params.get("checkOut") || "");
  const [guests, setGuests] = useState(Number(params.get("guests"))>=1 && Number(params.get("guests"))<=72 ? params.get("guests") : "1");
  const today = hotelToday();

  useEffect(() => {
    async function fetchHotel() {
      try {
        const response = await fetch(`/api/hotels/${id}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Hotel not found.");
        }

        setHotel(data.hotel);
        setRelated(data.related||[]);
        setMode(data.paymentMode);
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

  const nights = stayNights(checkIn, checkOut);
  useEffect(()=>{
    if(!id || !nights || nights>30 || checkIn<today)return;
    const controller=new AbortController();
    const params=new URLSearchParams({hotel:id,checkIn,checkOut});
    fetch("/api/availability?"+params,{signal:controller.signal}).then(r=>r.json()).then(data=>{
      if(!controller.signal.aborted)setAvailability({key:[id,checkIn,checkOut].join("/"),categories:data.categories||[]});
    }).catch(()=>{});
    return ()=>controller.abort();
  },[id,checkIn,checkOut,nights,today]);
  const currentAvailability=availability?.key===[id,checkIn,checkOut].join("/")?availability.categories.find(c=>c.name===roomCategory):null;
  const category=hotel?roomOptions(hotel).find(room=>room.name===roomCategory):null;
  const totalPrice = hotel ? Math.round(nights * rooms * (category.nightlyPaise/100) * 100) / 100 : 0;

  async function handleBooking(event) {
    event.preventDefault();
    if (bookingLoading) return;
    setBookingError("");
    if (!nights || checkIn < today) {
      setBookingError("Choose a valid check-in and check-out.");
      return;
    }

    setBookingLoading(true);
    let checkoutOpened = false;
    try {
      const online = mode === "razorpay";
      const response = await fetch(online ? "/api/payments/create-order" : "/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hotelId: id, checkIn, checkOut, rooms, roomCategory, guests: Number(guests) }),
      });
      if (response.status === 401) {
        const stay = new URLSearchParams({ checkIn, checkOut, guests, rooms, roomCategory });
        router.push("/login?" + new URLSearchParams({ next: `/hotel/${id}?${stay}` }));
        return;
      }

      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Unable to reserve this room.");
      if (!online) {
        router.push("/my-bookings");
        return;
      }
      if (!await loadRazorpayScript()) throw new Error("Unable to load online checkout. Please try again.");

      const checkout = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: "StayRoute",
        description: `Booking at ${data.hotelName}`,
        order_id: data.orderId,
        async handler(payment) {
          try {
            const verification = await fetch("/api/payments/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...payment, bookingId: data.bookingId }),
            });
            const result = await verification.json();
            if (!verification.ok || !result.success) throw new Error();
            router.push("/my-bookings");
          } catch {
            router.push("/my-bookings?confirmation=pending");
          }
        },
        modal: {
          ondismiss() {
            setBookingLoading(false);
            setBookingError("Checkout closed. You can try again when ready.");
          },
        },
        theme: { color: "#115e59" },
      });
      checkout.on("payment.failed", () => {
        setBookingError("Payment failed. Try again in checkout or close it to return.");
      });
      checkout.open();
      checkoutOpened = true;
    } catch (error) {
      setBookingError(error.message || "Unable to complete checkout. Please try again.");
    } finally {
      if (!checkoutOpened) setBookingLoading(false);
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

        <button className="mb-3 text-teal-800 underline" onClick={async ()=>{
          try {
            const response=await fetch("/api/profile",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"save",hotel:id})});
            setSaved(response.ok?"Saved to your profile.":response.status===401?"Sign in to save this stay.":"Unable to save stay.");
          } catch {setSaved("Unable to save stay.");}
        }}>Save this stay</button><span role="status" className="ml-3">{saved}</span>
        {/* Hotel Image */}
        <div className="overflow-hidden rounded-2xl shadow-md">
          <HotelGallery hotel={hotel} />
        </div>

        <PropertyMap key={hotel._id} hotel={hotel} />
        <Reviews hotel={id} />
        {related.length>0 && <section className="my-5"><h2 className="text-xl font-semibold">More stays in {hotel.city}</h2><nav className="mt-3 flex flex-wrap gap-4">{related.map(h=><Link key={h._id} href={"/hotel/"+h._id+"?"+params} className="text-teal-800 underline">{h.name} · ₹{h.price}</Link>)}</nav></section>}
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

            <h2 className="mt-2 text-3xl font-bold text-teal-800">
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
                <label htmlFor="check-in" className="mb-2 block text-sm font-semibold text-gray-700">
                  Check-in Date
                </label>

                <input id="check-in"
                  type="date"
                  value={checkIn}
                  min={today || undefined}
                  onChange={(e) => setCheckIn(e.target.value)}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-3 outline-none focus:border-teal-700"
                />
              </div>

              {/* Check-out */}
              <div className="mb-4">
                <label htmlFor="check-out" className="mb-2 block text-sm font-semibold text-gray-700">
                  Check-out Date
                </label>

                <input id="check-out"
                  type="date"
                  value={checkOut}
                  min={checkIn || today || undefined}
                  onChange={(e) => setCheckOut(e.target.value)}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-3 outline-none focus:border-teal-700"
                />
              </div>

              <label className="mb-4 block">Room category<select className="block w-full rounded border p-3" value={roomCategory} onChange={e=>setRoomCategory(e.target.value)}><option>Classic</option><option>Family</option></select></label>
              <label className="mb-4 block">Rooms<input className="block w-full rounded border p-3" type="number" min="1" max="6" required value={rooms} onChange={e=>setRooms(Number(e.target.value))} /></label>
              {currentAvailability && <p className="mb-3 text-sm">{currentAvailability.available} rooms available · sleeps {currentAvailability.capacity} per room</p>}
              <p className="mb-4 text-sm">Cancel through the check-in date. Online refunds require review.</p>
              {/* Guests */}
              <div className="mb-5">
                <label htmlFor="guests" className="mb-2 block text-sm font-semibold text-gray-700">
                  Number of Guests
                </label>

                <select id="guests"
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-3 outline-none focus:border-teal-700"
                >
                  {Array.from({length:Math.max(1,rooms)*category.capacity},(_,i)=>i+1).map((number) => (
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
                      ₹{category.nightlyPaise/100} × {rooms} room(s) × {nights} nights
                    </span>

                    <span>₹{totalPrice}</span>
                  </div>

                  <hr className="my-3" />

                  <div className="flex justify-between font-bold text-gray-800">
                    <span>Total Amount</span>

                    <span className="text-teal-800">
                      ₹{totalPrice}
                    </span>
                  </div>
                </div>
              )}

              {bookingError && <p role="alert" className="mb-3 text-sm text-red-700">{bookingError}</p>}

              {/* Payment Button */}
              <button
                type="submit"
                disabled={bookingLoading || mode === "unavailable"}
                className="w-full rounded-lg bg-teal-800 py-3 font-semibold text-white transition hover:bg-teal-950 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {bookingLoading
                  ? "Processing..."
                  : mode === "property" ? "Reserve and pay at property" : "Proceed to payment"}
              </button>

              <p className="mt-3 text-center text-xs text-gray-500">
                {mode === "razorpay" && "Online payment via Razorpay"}
                {mode === "property" && "Payment is due at the property."}
                {mode === "unavailable" && "Bookings are currently unavailable."}
              </p>

            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
