

import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Disclaimer",
    description:
        "Read the Ticket O Deal Disclaimer for information about travel services, customer support, payments, transparent pricing, and advertising management.",
    keywords: [
        "Ticket ODeal Disclaimer",
        "travel website disclaimer",
        "travel booking information",
        "travel payment information",
        "travel customer support",
    ],
    alternates: {
        canonical: "/disclaimer",
    },
    openGraph: {
        title: "Disclaimer | Ticket O Deal",
        description:
            "Important information about Ticekt O Deal's travel services, payments, pricing, customer support, and advertising.",
        url: "/disclaimer",
        siteName: "Ticket O Deal",
        type: "website",
    },
};

export default function DisclaimerPage() {
    return (
        <main className="min-h-screen bg-[#fff5ef] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
            <div className="mx-auto max-w-[1440px]">

                {/* Page Header */}
                <div className="mb-8 text-center md:mb-18">
                    <div className="flex flex-col items-center justify-between gap-6 px-4 md:flex-row md:px-10">
                        <div className="flex flex-col items-start justify-start">
                            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#c47755]">
                                Important Information
                            </p>

                            <h1 className="text-3xl font-bold tracking-tight text-[#252525] sm:text-4xl lg:text-5xl">
                                Disclaimer
                            </h1>

                            <p className="mx-auto mt-4 max-w-2xl text-start text-sm leading-7 text-gray-600 sm:text-base">
                                Ticket O Deal is a self-operating travel agency that is not partnered with any airline carrier. We have our expert travel agents to answer any queries from customers via phone or email. No airline staff are available to help.
                            </p>
                            <p className="mx-auto mt-4 max-w-2xl text-start text-sm leading-7 text-gray-600 sm:text-base">
                                Whatever payments are made on our platform are easy and quick. We keep up transparent pricing and a breakdown of every price is shown beforehand                            </p>
                            <p className="mx-auto mt-4 max-w-2xl text-start text-sm leading-7 text-gray-600 sm:text-base">
                                The ads running on our platform are all managed by Ticket O Deal. Everything from booking to payment and customer relationships is in the hands of Ticket O Deal.                            </p>
                        </div>

                    </div>
                </div>
            </div>
        </main>
    );
}
