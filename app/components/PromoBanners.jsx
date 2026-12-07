
export default function PromoBanners() {
  return (
    <section className="mx-6 my-10 grid grid-cols-1 gap-6 md:grid-cols-2">

      {/* First Promotional Banner */}
      <div className="flex min-h-52 items-center justify-between
        overflow-hidden rounded-2xl bg-gradient-to-r
        from-orange-500 to-red-600 p-8 text-white shadow-md">

        <div>
          <p className="mb-2 text-sm font-medium uppercase tracking-wider">
            Special Offer
          </p>

          <h2 className="text-3xl font-bold">
            Travel More,
            <br />
            Save More!
          </h2>

          <p className="mt-3 text-sm">
            Get exciting deals on your next stay.
          </p>
        </div>

        <div className="text-7xl">
          🏨
        </div>

      </div>

      {/* Second Promotional Banner */}
      <div className="flex min-h-52 items-center justify-between
        overflow-hidden rounded-2xl bg-gradient-to-r
        from-purple-600 to-indigo-700 p-8 text-white shadow-md">

        <div>
          <p className="mb-2 text-sm font-medium uppercase tracking-wider">
            Exclusive Deals
          </p>

          <h2 className="text-3xl font-bold">
            Your Perfect
            <br />
            Stay Awaits!
          </h2>

          <p className="mt-3 text-sm">
            Discover amazing hotels across India.
          </p>
        </div>

        <div className="text-7xl">
          ✈️
        </div>

      </div>

    </section>
  );
}
