
import Link from "next/link";
import {
    ShieldCheck,
    Database,
    Mail,
    ChevronRight,
} from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Fare Disclosure Policy ",
    description:
        "Read the Ticket O Deal Fare Disclosure Policy to understand flight pricing, fare availability, taxes, government fees, promotional offers, and booking conditions.",
    keywords: [
        "Ticket O Deal Fare Disclosure Policy",
        "flight fare disclosure",
        "flight ticket pricing",
        "airline taxes and fees",
        "flight fare rules",
        "airfare transparency",
        "flight booking charges",
    ],
    alternates: {
        canonical: "/fare-disclosure-policy",
    },
    openGraph: {
        title: "Fare Disclosure Policy",
        description:
            "Learn about flight fares, taxes, government fees, fare availability, and booking conditions at Ticket O Deal.",
        url: "/fare-disclosure-policy",
        siteName: "Ticket O Deal",
        type: "website",
    },
};
const companyDetails = {
    brandName: "Ticket O Deal",
    businessAddress: "447 Broadway, 2nd Floor, 3514, New York, NY 10013, New York, US",
 
    supportPhone: "+1 (855) 342-0301",
    contactUrl: "/contact",
};

const sections = [
    { id: "s1", label: "Transparent Rates as Our Priority" },
    { id: "s2", label: "How the Fares are Shown" },
    { id: "s3", label: "Instantaneous Fare Availability" },
    { id: "s4", label: "Updated Prices Before the Ticket is Issued" },
    { id: "s5", label: "Errors and Corrections in Fares" },
    { id: "s6", label: "Promos and Special Offers" },
    { id: "s7", label: "Fare Rules and Restrictions" },
    { id: "s8", label: "Taxes and Government Fees" },
    { id: "s9", label: "Third-Party Providers" },
    { id: "s10", label: "Customer's Responsibilities" },
    { id: "s11", label: "Policy Updates" },
    { id: "s12", label: "Contact Us" },
];

function PolicySection({
    id,
    number,
    title,
    children,
}: {
    id: string;
    number: string;
    title: string;
    children: React.ReactNode;
}) {
    return (
        <section
            id={id}
            className="scroll-mt-8 border-b border-gray-100 py-8 last:border-0"
        >
            <h2 className="text-xl font-bold text-gray-900 sm:text-2xl md:text-3xl">
                {number}. {title}
            </h2>

            <div className="mt-4 space-y-3 text-sm leading-7 text-gray-600 md:text-base">
                {children}
            </div>
        </section>
    );
}

function BulletList({ items }: { items: string[] }) {
    return (
        <ul className="mt-3 space-y-2 text-sm leading-7 text-gray-600 md:text-base">
            {items.map((item) => (
                <li key={item} className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d17b54]" />
                    <span>{item}</span>
                </li>
            ))}
        </ul>
    );
}

export default function FareDisclosurePolicyPage() {
    return (
        <main className="min-h-screen bg-[#fff5ef] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
            <div className="mx-auto max-w-[1440px]">

                {/* Page Header */}
                <div className="mb-8 text-center md:mb-18">
                    <div className="flex flex-col items-center justify-between px-4 md:flex-row md:px-10">
                        <div className="flex flex-col items-start justify-start">
                            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#c47755]">
                                Transparent Travel Pricing
                            </p>

                            <h1 className="text-3xl font-bold tracking-tight text-[#252525] sm:text-4xl lg:text-5xl">
                                Fare Disclosure Policy
                            </h1>

                            <p className="mx-auto mt-4 max-w-2xl text-start text-sm leading-7 text-gray-600 sm:text-base">
                                Customers can easily learn how we set the fare,
                                apply taxes and service charges, whether a fare
                                is available or not, and other booking-related
                                taxes prior to booking.
                            </p>

                            <p className="mt-4 text-xs font-medium text-gray-500">
                                Last Updated: November 30, 2026
                            </p>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8">

                    {/* Table of Contents */}
                    <aside className="lg:sticky lg:top-24">
                        <div className="rounded-2xl border border-[#f0e6df] bg-white p-5 shadow-sm sm:p-6">
                            <div className="mb-5 flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff0e8] text-[#c96b42]">
                                    <Database size={19} />
                                </div>

                                <div>
                                    <h2 className="font-bold text-gray-900">
                                        On This Page
                                    </h2>
                                    <p className="text-xs text-gray-500">
                                        Navigate the policy
                                    </p>
                                </div>
                            </div>

                            <nav aria-label="Fare disclosure policy sections">
                                <ul className="space-y-1">
                                    {sections.map((section, index) => (
                                        <li key={section.id}>
                                            <a
                                                href={`#${section.id}`}
                                                className="group flex items-center justify-between gap-2 rounded-lg px-3 py-1 text-[13px] font-medium text-gray-600 transition hover:bg-[#fff4ee] hover:text-[#c96b42] md:text-[15px]"
                                            >
                                                <span className="flex items-center gap-2.5">
                                                    <span className="text-[11px] text-gray-400">
                                                        {String(index + 1).padStart(2, "0")}
                                                    </span>
                                                    {section.label}
                                                </span>

                                                <ChevronRight
                                                    size={14}
                                                    className="shrink-0 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100"
                                                />
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </nav>
                        </div>
                    </aside>

                    {/* Policy Content */}
                    <article className="min-w-0 rounded-2xl border border-[#f0e6df] bg-white px-5 py-7 shadow-sm sm:px-8 sm:py-10 lg:px-12">

                        {/* Policy Introduction */}
                        <div className="mb-9 rounded-xl border border-[#f5dfd2] bg-[#fff8f4] p-5 sm:p-6">
                            <div className="flex gap-3">
                                <ShieldCheck
                                    size={22}
                                    className="mt-0.5 shrink-0 text-[#c96b42]"
                                />

                                <div>
                                    <h2 className="font-bold text-gray-900">
                                        Transparent Rates as Our Priority
                                    </h2>

                                    <p className="mt-2 text-sm leading-7 text-gray-600">
                                        Customers can easily learn how we set the fare, apply taxes and service charges, whether a fare is available or not, and other booking-related taxes prior to booking
                                    </p>
                                </div>
                            </div>
                        </div>

               

                        {/* 1. Transparent Rates */}
                        <PolicySection
                            id="s1"
                            number="1"
                            title="Transparent Rates as Our Priority"
                        >
                            <p>
                                {companyDetails.brandName} assures a clear
                                understanding of each cost that applies to the
                                customer's booking beforehand. On our platform,
                                we will:
                            </p>

                            <BulletList
                                items={[
                                    "Show correct details about every fare.",
                                    "Reveal the taxes and fees that apply",
                                    "Avoid any additional fees",
                                    "Use transparent pricing practices.",
                                    "Give updates on significant fare changes.",
                                ]}
                            />

                            <p>
                                Our aim is to assist travelers so that they can
                                make informed decisions about their bookings
                                without stress.
                            </p>
                        </PolicySection>

                        {/* 2. How Fares Are Shown */}
                        <PolicySection
                            id="s2"
                            number="2"
                            title="How the Fares are Shown"
                        >
                            <p>
                                The fares that the customers see on the{" "}
                                {companyDetails.brandName} platform generally show:
                            </p>

                            <BulletList
                                items={[
                                    "The base fare",
                                    "Government fees",
                                    "Airport charges",
                                    "Surcharges by airline carriers",
                                    "Booking-related charges",
                                ]}
                            />

                            <p>
                                The total amount is always displayed before the
                                overall booking is done.
                            </p>

                            <p>
                                Although not included in the displayed fare,
                                optional services will charge extra. These may include:
                            </p>

                            <BulletList
                                items={[
                                    "Seat selection",
                                    "Travel insurance",
                                    "Checked baggage",
                                    "Priority boarding",
                                    "In-flight services",
                                    "Extra baggage allowance",
                                    "Other optional airline services",
                                ]}
                            />

                            <p>
                                You select the optional services on your own,
                                and they may have a separate cost levied by
                                the airline or travel provider.
                            </p>
                        </PolicySection>

                        {/* 3. Instantaneous Fare Availability */}
                        <PolicySection
                            id="s3"
                            number="3"
                            title="Instantaneous Fare Availability"
                        >
                            <p>
                                Airline prices may fluctuate based on these factors:
                            </p>

                            <BulletList
                                items={[
                                    "Seat availability",
                                    "Demand and market conditions",
                                    "Travel dates",
                                    "Fuel costs",
                                    "Route popularity",
                                    "Airline inventory updates",
                                    "Currency movements",
                                ]}
                            />

                            <p>
                                {companyDetails.brandName} does its best to show
                                customers the current and accurate fares. The
                                flight rates may vary between the time you search
                                and the moment you complete a purchase.
                            </p>

                            <p>
                                The flight ticket rates remain unassured till the
                                full purchase booking is done and the ticket has
                                been issued.
                            </p>
                        </PolicySection>

                        {/* 4. Updated Prices */}
                        <PolicySection
                            id="s4"
                            number="4"
                            title="Updated Prices Before the Ticket is Issued"
                        >
                            <p>
                                It happens many times that a fare gets changed
                                before the ticket is issued. This is often a
                                result of updates from carriers or travel providers.
                            </p>

                            <p>
                                In case of an increased flight rate before ticket
                                issuance, {companyDetails.brandName} may reach
                                out to you for:
                            </p>

                            <BulletList
                                items={[
                                    "Confirming if you accept the updated fare",
                                    "Offering alternative travel options on availability",
                                    "Canceling the purchase and providing any applicable refund in line with supplier policies",
                                ]}
                            />

                            <p>
                                The fare is not guaranteed till it has been issued.
                            </p>
                        </PolicySection>

                        {/* 5. Errors and Corrections */}
                        <PolicySection
                            id="s5"
                            number="5"
                            title="Errors and Corrections in Fares"
                        >
                            <p>
                                Sometimes, there can be certain errors that might
                                occur because of:
                            </p>

                            <BulletList
                                items={[
                                    "Technical glitches",
                                    "System synchronization delays",
                                    "Updates from travel providers' rates",
                                    "Human error",
                                    "Wrong data from the third party",
                                ]}
                            />

                            <p>
                                {companyDetails.brandName} gives you the liberty to:
                            </p>

                            <BulletList
                                items={[
                                    "Correct pricing errors",
                                    "Change wrong fare displays.",
                                    "Cancel bookings made at a wrong fare.",
                                    "Choose the right option to continue at the corrected price.",
                                ]}
                            />

                            <p>
                                If the fare price is affected by a pricing error,
                                {` ${companyDetails.brandName}`} will act quickly
                                and inform you.
                            </p>
                        </PolicySection>

                        {/* 6. Promos and Special Offers */}
                        <PolicySection
                            id="s6"
                            number="6"
                            title="Promos and Special Offers"
                        >
                            <p>
                                At {companyDetails.brandName}, we provide several
                                promotional fares and special offers on flight
                                tickets. All our travel deals are:
                            </p>

                            <BulletList
                                items={[
                                    "Based on availability",
                                    "May come with certain terms and conditions",
                                    "Can end at any time without prior notice",
                                    "Only applicable for specific travel dates",
                                    "Cannot be refunded or changed unless clearly specified",
                                ]}
                            />

                            <p>
                                Always read the ticket rules before you complete
                                your booking.
                            </p>
                        </PolicySection>

                        {/* 7. Fare Rules */}
                        <PolicySection
                            id="s7"
                            number="7"
                            title="Fare Rules and Restrictions"
                        >
                            <p>
                                Airline carriers have their own fare rules and
                                limitations. Based on what type of ticket you
                                choose, your booking might be:
                            </p>

                            <BulletList
                                items={[
                                    "Non-refundable",
                                    "Non-transferable",
                                    "Non-changeable",
                                    "Can include penalties and fees",
                                ]}
                            />

                            <p>
                                You must go through every fare rule for your
                                selected schedule before you complete the booking.
                            </p>
                        </PolicySection>

                        {/* 8. Taxes and Government Fees */}
                        <PolicySection
                            id="s8"
                            number="8"
                            title="Taxes and Government Fees"
                        >
                            <p>
                                Your air tickets will include the applicable
                                taxes, security fees, airport charges, and
                                government fees.
                            </p>

                            <p>
                                Government and carriers may change fees without
                                prior notice. If there are any changes made after
                                purchase, the total cost of your travel will be affected.
                            </p>
                        </PolicySection>

                        {/* 9. Third-Party Providers */}
                        <PolicySection
                            id="s9"
                            number="9"
                            title="Third-Party Providers"
                        >
                            <p>
                                {companyDetails.brandName} is a self-operated
                                travel company for customers and travel providers.
                            </p>

                            <p>
                                Fare availability, flight schedules, airline
                                policies, and ticket rates are in the hands of
                                carriers and other travel suppliers.
                            </p>

                            <p>
                                {companyDetails.brandName} can’t assure that
                                supplier-provided details will stay the same
                                after they are displayed on our site.
                            </p>
                        </PolicySection>

                        {/* 10. Customer Responsibilities */}
                        <PolicySection
                            id="s10"
                            number="10"
                            title="Customer's Responsibilities"
                        >
                            <p>
                                Being a customer, you must:
                            </p>

                            <BulletList
                                items={[
                                    "Check booking details carefully.",
                                    "Verify passenger names before the ticket is issued.",
                                    "Go through all the fare restrictions.",
                                    "Understand cancellation and refund policies.",
                                    "Ensure all travel information is accurate before payment.",
                                ]}
                            />

                            <p>
                                An additional fee may be charged by the airline
                                or supplier if there is any mistake on the
                                customer's end.
                            </p>
                        </PolicySection>

                        {/* 11. Policy Updates */}
                        <PolicySection
                            id="s11"
                            number="11"
                            title="Policy Updates"
                        >
                            <p>
                                The current Fare Disclosure Policy can be changed
                                at any time. All the changes will take effect as
                                they are posted on this page.
                            </p>

                            <p>
                                {companyDetails.brandName} allows customers to
                                regularly review this policy and stay up to date
                                on any new changes.
                            </p>
                        </PolicySection>

                        {/* 12. Contact Us */}
                        <PolicySection
                            id="s12"
                            number="12"
                            title="Contact Us"
                        >
                            <p>
                                For any queries regarding the Fare Disclosure
                                Policy or your travel purchase, feel free to
                                reach us at:
                            </p>

                            <div className="mt-5 rounded-xl border border-[#f3dfd3] bg-[#fff8f4] p-5 sm:p-6">
                                <div className="flex items-start gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#c96b42]">
                                        <Mail size={19} />
                                    </div>

                                    <div className="min-w-0">
                                        <h3 className="font-bold text-gray-900">
                                            {companyDetails.brandName}
                                        </h3>

                                        <p className="mt-3 text-sm leading-6 text-gray-600">
                                            <strong>Contact Number:</strong>{" "}
                                            <a
                                                href={`tel:${companyDetails.supportPhone}`}
                                                className="font-semibold text-[#bd653e] hover:underline"
                                            >
                                                {companyDetails.supportPhone}
                                            </a>
                                        </p>

                                     

                                        <p className="mt-2 text-sm leading-6 text-gray-600">
                                            <strong>Office Address:</strong>{" "}
                                            {companyDetails.businessAddress}
                                        </p>

                                        <p className="mt-2 text-sm leading-6 text-gray-600">
                                            <strong>Website:</strong>{" "}
                                            <Link
                                                href={companyDetails.contactUrl}
                                                className="font-semibold text-[#bd653e] hover:underline"
                                            >
                                                Contact Us
                                            </Link>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </PolicySection>

                        {/* Bottom Navigation */}
                        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-gray-100 pt-6 sm:flex-row sm:items-center">
                            <p className="text-xs text-gray-500">
                                Thank you for choosing {companyDetails.brandName}.
                            </p>

                            <Link
                                href="/"
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#c96b42] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#ae5834]"
                            >
                                Back to Home
                                <ChevronRight size={16} />
                            </Link>
                        </div>
                    </article>
                </div>
            </div>
        </main>
    );
}
