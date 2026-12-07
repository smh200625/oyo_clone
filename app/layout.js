import "./globals.css";

export const metadata = {
  title: { default: "StayRoute", template: "%s | StayRoute" },
  description: "Find and reserve hotel stays across India.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
