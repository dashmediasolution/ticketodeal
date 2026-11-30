
import Link from "next/link";
import {
    ShieldCheck,
    Plane,
    CreditCard,
    Clock,
    RefreshCw,
    Mail,
    ChevronRight,
    CalendarClock,
    FileText,
} from "lucide-react";
import Image from "next/image";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Refund & Cancellation Policy",
    description:
        "Read the Ticket O Deal Refund and Cancellation Policy to understand flight cancellation procedures, refund eligibility, processing timelines, applicable fees, and booking changes.",
    keywords: [
        "Ticket O Deal refund policy",
        "flight cancellation policy",
        "flight refund policy",
        "flight cancellation fees",
        "airline refund processing",
        "flight booking changes",
    ],
    alternates: {
        canonical: "/cancellation-and-refund-policy",
    },
    openGraph: {
        title: "Refund & Cancellation Policy",
        description:
            "Understand flight cancellation procedures, refund eligibility, processing timelines, and applicable fees at Ticket O Deal.",
        url: "/cancellation-and-refund-policy",
        siteName: "Ticket O Deal",
        type: "website",
    },
};
const sections = [
    { id: "s1", label: "24-Hour Cancellation Policy" },
    { id: "s2", label: "Cancellation and Refund Processing" },
    { id: "s3", label: "Deadline to Request a Refund" },
    { id: "s4", label: "Fees for each service" },
    { id: "s5", label: "The Ideal Way to Cancel or Change Flights" },
    { id: "s6", label: "What Is a No-Show?" },
    { id: "s7", label: "Airline Cancellations and Schedule Changes" },
    { id: "s8", label: "What are Partially Used Flight Tickets?" },
    { id: "s9", label: "What Cannot Be Refunded?" },
    { id: "s10", label: "Travel Insurance" },
    { id: "s11", label: "Chargebacks" },
    { id: "s12", label: "What is Not in Our Control?" },
    { id: "s13", label: "What’s New on Refund & Cancelation Policy?" },
    { id: "s14", label: "Ask Us Any Time" },
];

const policyCards = [
    {
        icon: Clock,
        title: "24-Hour Cancellation",
        description:
            "Eligible bookings may qualify for a full refund when canceled within 24 hours of booking.",
    },
    {
        icon: CreditCard,
        title: "Transparent Fees",
        description:
            "Applicable airline penalties and service charges are disclosed before processing.",
    },
    {
        icon: RefreshCw,
        title: "Refund Processing",
        description:
            "Approved refunds are generally processed within 7–21 business days after supplier funds are received.",
    },
    {
        icon: Plane,
        title: "Airline Fare Rules",
        description:
            "Cancellation and refund eligibility depends on the airline's applicable fare conditions.",
    },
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

function SubHeading({ children }: { children: React.ReactNode }) {
    return (
        <h3 className="mt-6 font-semibold text-gray-900">
            {children}
        </h3>
    );
}

function BulletList({ items }: { items: string[] }) {
    return (
        <ul className="mt-3 space-y-2 text-sm leading-7 text-gray-600">
            {items.map((item) => (
                <li key={item} className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d17b54]" />
                    <span>{item}</span>
                </li>
            ))}
        </ul>
    );
}

export default function RefundCancellationPolicyPage() {
    return (
        <main className="min-h-screen bg-[#fff5ef] px-4 py-8 sm:px-6 lg:px-10 lg:py-2">
            <div className="mx-auto mb-10 max-w-[1440px]">

                {/* Page Header */}
                <div className="mb-8 md:mb-18">
                    <div className="flex flex-col items-center justify-between gap-6 px-4 md:flex-row md:px-10">
                        <div className="flex w-full flex-col items-start justify-start">
                            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#c47755]">
                                Clear & Transparent Booking Terms
                            </p>

                            <h1 className="text-3xl font-bold tracking-tight text-[#252525] sm:text-4xl lg:text-5xl">
                                Refund & Cancellation Policy
                            </h1>

                            <p className="mt-4 max-w-2xl text-sm leading-7 text-gray-600 sm:text-base">
                                Understand Ticket O Deal's cancellation procedures,
                                refund eligibility, applicable service fees, and the
                                steps involved in managing your flight booking.
                            </p>

                            <p className="mt-4 text-xs font-medium text-gray-500">
                                Last Updated: November 30, 2026
                            </p>
                        </div>

                        <div>
                            <Image
                                src="/images/cancel-refund.webp"
                                alt="Flight cancellation and refund illustration"
                                width={180}
                                height={140}
                                priority
                                className="h-auto w-56 object-contain sm:w-44 md:w-100"
                            />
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
                                    <FileText size={19} />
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

                            <nav aria-label="Refund and cancellation policy sections">
                                <ul className="space-y-1">
                                    {sections.map((section, index) => (
                                        <li key={section.id}>
                                            <a
                                                href={`#${section.id}`}
                                                className="group flex items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-[13px] font-medium text-gray-600 transition hover:bg-[#fff4ee] hover:text-[#c96b42] md:text-[14px]"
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
                                        Our Commitment to Transparent Refunds
                                    </h2>

                                    <p className="mt-2 text-sm leading-7 text-gray-600">
                                        Travel plans can change unexpectedly, and we
                                        understand that flexibility matters. Ticket O Deal
                                        aims to make cancellations and refund requests
                                        simple and transparent. This policy explains
                                        applicable airline penalties, service charges,
                                        refund conditions, and the steps to manage
                                        your booking.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Introduction */}
                        <div className="mb-8 space-y-3 text-sm leading-7 text-gray-600">
                            <p>
                                This Refund and Cancellation Policy applies to all
                                bookings made through the Ticket O Deal platform.
                            </p>

                            <p>
                            A sudden plan change is understandable, so our cancelation policy allows passengers to easily cancel their existing bookings and claim a refund soon.
                            </p>

                            <p>
                               This policy can be a great help and a great relief for our passengers. Everything can be done smoothly. The process is simple to carry out online.
                            </p>

                            <p>
                               Flight changes and cancelation follow the same rule, and there is a fee per change and cancelation request, with the penalty levied by the carrier. We show you the fees applied before you can pay for a
                            </p>
                        </div>

                        {/* Policy Cards */}
                        <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {policyCards.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <div
                                        key={item.title}
                                        className="rounded-xl border border-gray-100 bg-gray-50/70 p-4"
                                    >
                                        <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-[#fff0e8] text-[#c96b42]">
                                            <Icon size={18} />
                                        </div>

                                        <h3 className="text-sm font-bold text-gray-900">
                                            {item.title}
                                        </h3>

                                        <p className="mt-2 text-xs leading-6 text-gray-600">
                                            {item.description}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>

                        {/* 1. 24-Hour Cancellation */}
                        <PolicySection
                            id="s1"
                            number="1"
                            title="24-Hour Cancellation Policy"
                        >
                        

                            <p>
                              Tickets that are eligible can be canceled within 24 hours and receive a 100% refund as per the US Department of Transportation. That is possible only if the tickets are booked at least 7 days prior to departure.
                            </p>
                        </PolicySection>

                        {/* 2. Cancellation and Refund Processing */}
                        <PolicySection
                            id="s2"
                            number="2"
                            title="Cancellation and Refund Processing"
                        >
                            <p>
                        The airline rules decide if you qualify to get a refund for your canceled flights or a future flight credit. Different tickets or fare classes have specific refund policies
                            </p>

                          

                            <BulletList
                                items={[
                                    "If it is a refundable booking, you can cancel it any time before the flight takes off and secure a refund. But the airline penalty will be deducted from the refundable amount.",
                                    "For non-refundable tickets, there is no money back on cancelations. The passengers may get an e-credit, or they might have their flight reschedule.",
                                    "For basic economy and promotional fares, the refund rules are very strict. Some of them cannot be changed at all",
                                ]}
                            />

 
                            <p>
                             You can get clarifications about fare rules from our experts before you pay. If you prefer booking online, the latest rules will be shown at checkout.
                            </p>

                            <p>
                               You can get clarifications about fare rules from our experts before you pay. If you prefer booking online, the latest rules will be shown at checkout.
                            </p>
                        </PolicySection>

                        {/* 3. Refund Timeline */}
                        <PolicySection
                            id="s3"
                            number="3"
                            title="Deadline to Request a Refund"
                        >
                            <p>
                                When the refund is approved, the airline or supplier transfers it to the customer’s original payment method (debit/credit cards). This can take about 7 to 21 business days.
                            </p>

                          
                            <p>
                              The airline can take its own time to refund, and that is beyond our control. Sometimes, it can take several weeks to credit the amount.
                            </p>

                            <p>
                             If the refund takes too long to come, you can contact us directly, and we will discuss your case with the airline.
                            </p>
                        </PolicySection>

                        {/* 4. Fees */}
                        <PolicySection
                            id="s4"
                            number="4"
                            title="Fees for Each Service"
                        >
                            <p>
                               Ticket O Deal will charge an administration fee for every change or cancelation request. Also, it will include the airline or supplier penalty. We provide the customer with the total of everything beforehand.
                            </p>

                            <p>
                                For flights canceled or rescheduled by airlines, the refund or rebooking depends on the airline’s rules and applicable law. No fee is applied for a flight cancelation or a major schedule change by the airline.
                            </p>

                          
                        </PolicySection>

                        {/* 5. How to Cancel or Change */}
                        <PolicySection
                            id="s5"
                            number="5"
                            title="The Ideal Way to Cancel or Change Flights"
                        >
                            <p>
                                Connect with us using the given contact information. Our experts are there to assist round-the-clock. You can call us on +1 (855) 342-0301.
                            </p>

                        

  

                            <p>
                         Provide your booking reference or PNR and the name of the passenger. Clarify if you request a cancelation, flight change, name change, or booking refund.
                            </p>

                            <p>
                            Our team will check the ticket rules and tell you the exact cost. This means you will get details of everything (airline penalty, service charge, etc.) before we start doing anything. We cannot move ahead until your confirmation. Once the supplier or airline releases the funds, the refund amount will be sent to your original booking method.
                            </p>
                        </PolicySection>

                        {/* 6. No Show */}
                        <PolicySection
                            id="s6"
                            number="6"
                            title="What Is a No-Show?"
                        >
                            <p>
                                A passenger is marked as “No-Show” when they miss a flight without canceling it in the first place. Most carriers see this as the ticket being used, and so there won’t be any refund or e-credit. If you are late to the airport or realize that you cannot make it to the boarding gates, call our experts before the departure time.
                            </p>

                            <p>
                               We will provide you with the necessary help at the last minute. Contacting us before departure can help you save some of your ticket value. But once the flight has flown, we cannot do anything after that.
                            </p>

                         
                        </PolicySection>

                        {/* 7. Airline Cancellations */}
                        <PolicySection
                            id="s7"
                            number="7"
                            title="Airline Cancellations and Schedule Changes"
                        >
                            <p>
                              When the cancelation is from the airline’s end, the passenger may be eligible for a new booking, a future flight credit, refund, or a voucher.
                            </p>

                            <p>
                               But that totally depends on the policy. Under the airline's contract of carriage and DOT rules, a passenger can secure a full refund or free rebooking. We will look at your options with you, suggest the most beneficial one, and handle the rebooking without charging any extra fee.
                            </p>

                           
                        </PolicySection>

                        {/* 8. Partially Used Tickets */}
                        <PolicySection
                            id="s8"
                            number="8"
                            title="What Are Partially Used Flight Tickets?"
                        >
                            <p>
                             If one segment of your round trip is completed, any available refund can be used on the remaining portion as per the airline's policy. You can avail the exact amount from our help before you choose what to do.
                            </p>

                         
                        </PolicySection>

                        {/* 9. Non Refundable Items */}
                        <PolicySection
                            id="s9"
                            number="9"
                            title="What Cannot Be Refunded?"
                        >
                            <p>
                               As per the fare rules, there are some things that cannot be refunded, like non-refundable airline tickets, service and processing fees, seat and baggage fees, travel insurance premiums, supplier charges, and discount/promos.
                            </p>

                          

                            <p>
                          Any confusion regarding any of these things? If yes, feel free to reach out to us.
                            </p>
                        </PolicySection>

                        {/* 10. Travel Insurance */}
                        <PolicySection
                            id="s10"
                            number="10"
                            title="Travel Insurance"
                        >
                            <p>
                               Airline refunds don’t cover every problem that occurs. Common examples include a medical emergency or missing a connecting flight booked on a separate ticket.
                            </p>

                            <p>
                               It is wise to purchase travel insurance for international tours. Whenever you make your reservation, our experts can help you select the right plan.
                            </p>

                         
                        </PolicySection>

                        {/* 11. Chargebacks */}
                        <PolicySection
                            id="s11"
                            number="11"
                            title="Chargebacks"
                        >
                            <p>
                             If you have a problem with a charge on your bill, discuss this with our experts before requesting the bank to cancel the payment.
                            </p>

                            <p>
                               We can fix such issues in no time on just a phone call. If you ask your bank to step in while we are already working on your refund, the process to get your money back might take longer.
                            </p>
 
                        </PolicySection>

                        {/* 12. Beyond Our Control */}
                        <PolicySection
                            id="s12"
                            number="12"
                            title="What is Not in Our Control"
                        >
                            <p>
                             We are not liable for delays, cancellations, or refund limits caused by events that are beyond our control or the supplier’s control.
                            </p>

  

                            <p>
                               The best example is extreme weather conditions, government restrictions, natural disasters, public health situations, or strikes and security incidents.
                            </p>

                            <p>
                              Transferring refunds in any such situation would depend on the airline’s terms and conditions, and our expert can assist through the process.
                            </p>
                        </PolicySection>

                        {/* 13. Policy Updates */}
                        <PolicySection
                            id="s13"
                            number="13"
                            title="What's New on Refund & Cancellation Policy?"
                        >
                            <p>
                               We amend our refund and cancelation policy in a timely manner. What you see on this page is the most updated version, and it is the one that currently applies.
                            </p>
 
                        </PolicySection>

                        {/* 14. Contact */}
                        <PolicySection
                            id="s14"
                            number="14"
                            title="Ask Us Any Time"
                        >
                            <p>
                              We are here to answer all your queries. Our support team is there 24/7. You will get the right person’s assistance.
                            </p>

                    

                            <div className="mt-5 rounded-xl border border-[#f3dfd3] bg-[#fff8f4] p-5 sm:p-6">
                                <div className="flex items-start gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#c96b42]">
                                        <Mail size={19} />
                                    </div>

                                    <div className="min-w-0">
                                        <h3 className="font-bold text-gray-900">
                                            Ticket O Deal
                                        </h3>

                                        <p className="mt-2 text-sm leading-6 text-gray-600">
                                            <strong>Address:</strong>{" "}
                                           447 Broadway, 2nd Floor, 3514, New York, NY 10013, New York, US
                                        </p>
 

                                        <p className="mt-2 text-sm leading-6 text-gray-600">
                                            <strong>Phone:</strong>{" "}
                                            <a
                                                href="tel:+18553420301"
                                                className="font-semibold text-[#bd653e] hover:underline"
                                            >
                                                +1 (855) 342-0301
                                            </a>
                                        </p>

                                        <Link
                                            href="/contact"
                                            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#bd653e] hover:underline"
                                        >
                                            Contact Our Team
                                            <ChevronRight size={15} />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </PolicySection>

                        {/* Bottom Navigation */}
                        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-gray-100 pt-6 sm:flex-row sm:items-center">
                            <p className="text-xs text-gray-500">
                                Thank you for choosing Ticket O Deal
                                for your travel needs.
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
