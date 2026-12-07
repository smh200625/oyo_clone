import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white px-6 py-8">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
        <Link href="/" className="font-bold text-teal-900">StayRoute</Link>
        <nav aria-label="Footer" className="flex flex-wrap gap-5 text-sm text-slate-700">
          <Link href="/#hotels">Explore hotels</Link>
          <Link href="/my-bookings">My bookings</Link>
        </nav>
      </div>
    </footer>
  );
}
