import "./globals.css";

export const metadata = {
  title: { default: "StayRoute", template: "%s | StayRoute" },
  openGraph: { title: "StayRoute | Hotel booking portfolio", description: "Explore fictional Indian stays and try a private booking demo.", type: "website" },
  description: "Find and reserve hotel stays across India.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
