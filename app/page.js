import Header from "./components/Header";
import HeaderTwo from "./components/HeaderTwo";
import SearchBanner from "./components/SearchBanner";
import PromoBanners from "./components/PromoBanners";
import HotelSection from "./components/HotelSection";
import Footer from "./components/Footer";
export default function Home() {
  return (
    <main className="min-h-screen bg-white">

      {/* Navigation Bar */}
      <Header />
      <HeaderTwo />
      {/* Hero Section */}
      <SearchBanner />
      <PromoBanners />
      <HotelSection />
      {/* Popular Destinations */}
      <section className="px-10 py-12">

        <h2 className="mb-6 text-2xl font-bold text-gray-800">
          Explore Popular Destinations
        </h2>

        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">

          {["Mumbai", "Delhi", "Bangalore", "Pune"].map(
            (city) => (
              <div
                key={city}
                className="rounded-xl border p-8 text-center
                shadow-sm transition hover:shadow-lg"
              >
                <h3 className="text-xl font-semibold text-gray-800">
                  {city}
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Explore hotels
                </p>
              </div>
            )
          )}

        </div>

      </section>
      <Footer />
    </main>
  );
}
