import type { Metadata } from "next";
import ContactPageClient from "./ContactPageClient";

export const metadata: Metadata = {
    title: "Contact Us | TicketODeal – Travel Support & Assistance",
   description:
    "Contact TicketODeal at +1-987-654-3211 for flight booking enquiries, payment assistance, cancellations, modifications, and travel support. Our team is here to help with your travel queries.",
    keywords: [
        "Contact TicketODeal",
        "TicketODeal customer support",
        "flight booking assistance",
        "travel support",
        "flight cancellation help",
        "flight payment assistance",
        "travel enquiry",
    ],

    alternates: {
        canonical: "/contact",
    },

    openGraph: {
        title: "Contact Us | TicketODeal",
        description:
            "Get in touch with TicketODeal for flight booking assistance, travel enquiries, and customer support.",
        url: "https://ticketodeal.com/contact",
        siteName: "TicketODeal",
        type: "website",
        images: [
            {
                url: "/images/contactBanner.png",
                width: 1200,
                height: 630,
                alt: "Contact TicketODeal",
            },
        ],
    },

    twitter: {
        card: "summary_large_image",
        title: "Contact Us | TicketODeal",
        description:
            "Contact TicketODeal for flight booking assistance and travel support.",
        images: ["/images/contactBanner.png"],
    },

    robots: {
        index: true,
        follow: true,
    },
};

export default function ContactPage() {
    return <ContactPageClient />;
}