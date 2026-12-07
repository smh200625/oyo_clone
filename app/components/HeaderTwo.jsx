
export default function HeaderTwo() {

  const cities = [
    "Bangalore",
    "Kolkata",
    "Mumbai",
    "Delhi"
  ];

  return (
    <div className="flex items-center justify-between
      bg-gray-100 px-10 py-4">

      <div className="font-semibold text-gray-700">
        Popular Cities:
      </div>

      <div className="flex flex-wrap items-center gap-10">

        {cities.map((city) => (
          <span
            key={city}
            className="cursor-pointer text-gray-600
            transition hover:text-red-600"
          >
            {city}
          </span>
        ))}

      </div>

    </div>
  );
}
