import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

 
export const metadata: Metadata = {
  metadataBase: new URL("https://ticketodeal.com"),

  title: {
    default: "TicketODeal | Cheap Flight Tickets & Holiday Packages",
    template: "%s | TicketODeal",
  },

  description:
    "Book affordable domestic and international flight tickets with TicketODeal. Compare flight fares, discover exclusive travel deals, and explore holiday packages for your next trip.",

  keywords: [
    "TicketODeal",
    "Ticket O Deal",
    "cheap flight tickets",
    "cheap flights online",
    "flight booking",
    "online flight booking",
    "domestic flight tickets",
    "international flight tickets",
    "affordable air tickets",
    "best flight deals",
    "cheap airfares",
    "flight ticket offers",
    "holiday packages",
    "affordable holiday packages",
    "international holiday packages",
    "domestic holiday packages",
    "travel deals",
    "book flights online",
    "air ticket booking",
    "best travel deals",
  ],

  applicationName: "TicketODeal",

  authors: [{ name: "TicketODeal" }],
  creator: "TicketODeal",
  publisher: "TicketODeal",

  category: "travel",

  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://ticketodeal.com",
    siteName: "TicketODeal",
    title: "TicketODeal | Cheap Flights & Best Travel Deals",
    description:
      "Discover affordable flight tickets, compare airfares, explore exciting destinations, and find holiday packages with TicketODeal.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "TicketODeal - Cheap Flights and Holiday Packages",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "TicketODeal | Cheap Flights & Holiday Packages",
    description:
      "Compare flight fares, book affordable air tickets, and discover exciting holiday packages with TicketODeal.",
    images: ["/og-image.jpg"],
  },

  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },

  alternates: {
    canonical: "/",
  },
};


export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
       <body className="min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}