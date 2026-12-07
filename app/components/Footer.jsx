
export default function Footer() {
  return (
    <footer className="bg-gray-900 px-8 py-12 text-white">

      <div className="mx-auto grid max-w-7xl
        grid-cols-1 gap-10 sm:grid-cols-2
        lg:grid-cols-4">

        {/* Company */}
        <div>
          <h2 className="mb-4 text-3xl font-bold text-red-500">
            OYO
          </h2>

          <p className="text-sm leading-7 text-gray-400">
            Discover comfortable and affordable stays
            across India. Your perfect stay is just a
            booking away.
          </p>
        </div>

        {/* About */}
        <div>
          <h3 className="mb-4 text-lg font-semibold">
            About Us
          </h3>

          <ul className="space-y-3 text-sm text-gray-400">
            <li className="cursor-pointer hover:text-white">
              About OYO
            </li>
            <li className="cursor-pointer hover:text-white">
              Careers
            </li>
            <li className="cursor-pointer hover:text-white">
              Our Hotels
            </li>
            <li className="cursor-pointer hover:text-white">
              Contact Us
            </li>
          </ul>
        </div>

        {/* Useful Links */}
        <div>
          <h3 className="mb-4 text-lg font-semibold">
            Useful Links
          </h3>

          <ul className="space-y-3 text-sm text-gray-400">
            <li className="cursor-pointer hover:text-white">
              Login / Signup
            </li>
            <li className="cursor-pointer hover:text-white">
              List Your Property
            </li>
            <li className="cursor-pointer hover:text-white">
              Privacy Policy
            </li>
            <li className="cursor-pointer hover:text-white">
              Terms and Conditions
            </li>
          </ul>
        </div>

        {/* Support */}
        <div>
          <h3 className="mb-4 text-lg font-semibold">
            Support
          </h3>

          <ul className="space-y-3 text-sm text-gray-400">
            <li>Help Center</li>
            <li>Customer Support</li>
            <li>Booking Assistance</li>
            <li>FAQs</li>
          </ul>
        </div>

      </div>

      {/* Copyright */}
      <div className="mt-12 border-t border-gray-700 pt-6
        text-center text-sm text-gray-500">

        © 2026 OYO Clone. All Rights Reserved.

      </div>

    </footer>
  );
}
