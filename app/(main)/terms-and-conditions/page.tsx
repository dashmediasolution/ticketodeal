
import type { Metadata } from "next";
import Link from "next/link";
import {
    ShieldCheck,
    FileText,
    ChevronRight,
    Mail,
} from "lucide-react";

export const metadata: Metadata = {
    title: "Terms & Conditions | Ticket O Deal",
    description:
        "Read Ticket O Deal's Terms and Conditions covering flight bookings, fares, payments, cancellations, refunds and travel services.",
    keywords: [
        "Ticket O Deal Terms and Conditions",
        "Flight Booking Terms",
        "Flight Cancellation Terms",
        "Travel Booking Conditions",
    ],
    openGraph: {
        title: "Terms & Conditions | Ticket O Deal",
        description:
            "Review the terms and conditions for using Ticket O Deal's flight booking and travel services.",
        type: "website",
    },
};

const sections = [
    { id: "what-we-do", label: "What Does Ticket O Deal Do?" },
    { id: "bookings-fares", label: "Bookings and Fares" },
    { id: "payment-method", label: "Payment Method" },
    {
        id: "cancellations-refunds",
        label: "Rules for Flight Cancellations, Changes and Refunds",
    },
    { id: "travel-documents", label: "Travel Documents" },
    {
        id: "schedules-delays",
        label: "Schedules, Delays and Supplier Actions",
    },
    {
        id: "phone-bookings",
        label: "Bookings on Calls and Phone-Only Deals",
    },
    { id: "travel-insurance", label: "Travel Insurance" },
    { id: "acceptable-use", label: "Acceptable Use" },
    { id: "intellectual-property", label: "Intellectual Property" },
    { id: "limitation-liability", label: "Limitation of Liability" },
     { id: "third-party-links", label: "Third-Party Links" },
    { id: "privacy-cookies", label: "Privacy and Cookies" },
    { id: "force-majeure", label: "Force Majeure" },
    { id: "changes-terms", label: "Changes to These Terms" },
    { id: "governing-law", label: "Governing Law and Jurisdiction" },
    { id: "contact-us", label: "Contact Us" },
    { id: "advertising-services", label: "Advertising Services" },
    {
        id: "company-fees",
        label: "Company, Service Fee and E-Ticket Delivery",
    },
];

const paragraphClass =
    "mt-3 text-sm leading-7 text-gray-600 md:text-base";

const headingClass =
    "text-xl font-bold text-gray-900 sm:text-2xl md:text-3xl";

function Section({
    id,
    title,
    children,
}: {
    id: string;
    title: string;
    children?: React.ReactNode;
}) {
    return (
        <section
            id={id}
            className="scroll-mt-28 border-b border-[#f0e6df] py-8 last:border-0"
        >
            <h2 className={headingClass}>{title}</h2>
            {children}
        </section>
    );
}

export default function TermsAndConditionsPage() {
    return (
        <main className="min-h-screen bg-[#fbf5f1] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
            <div className="mx-auto max-w-[1440px]">

                {/* Header */}
                <header className="mb-8 md:mb-14">
                    <div className="flex flex-col items-center justify-between gap-6 px-2 md:flex-row md:px-10">
                        <div className="flex w-full flex-col items-start">
                            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#c47755]">
                                Important Information
                            </p>

                            <h1 className="text-3xl font-bold tracking-tight text-[#252525] sm:text-4xl lg:text-5xl">
                                Terms &amp; Conditions
                            </h1>

                            <p className="mt-4 max-w-2xl text-sm leading-7 text-gray-600 sm:text-base">
                                The terms and conditions page of Ticket O Deal
                                includes all the rules for using our platform
                                and our services like flight search, booking
                                requests, and related travel support.
                            </p>
                        </div>

                        <div className="flex h-36 w-36 shrink-0 items-center justify-center rounded-2xl bg-white/70 text-[#c47755] sm:h-44 sm:w-44">
                            <FileText size={76} strokeWidth={1.2} />
                        </div>
                    </div>
                </header>

                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8">

                    {/* Sidebar */}
                    <aside className="lg:sticky lg:top-24">
                        <div className="rounded-2xl border border-[#ead8ce] bg-white p-5 shadow-sm sm:p-6">
                            <div className="mb-5 flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fbf0e9] text-[#c47755]">
                                    <FileText size={19} />
                                </div>

                                <div>
                                    <h2 className="font-bold text-gray-900">
                                        What Can You Find Here?
                                    </h2>
                                    <p className="text-xs text-gray-500">
                                        Navigate the terms
                                    </p>
                                </div>
                            </div>

                            <nav aria-label="Terms and conditions sections">
                                <ul className="space-y-1">
                                    {sections.map((section, index) => (
                                        <li key={section.id}>
                                            <a
                                                href={`#${section.id}`}
                                                className="group flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-gray-600 transition hover:bg-[#fbf3ee] hover:text-[#c47755] md:text-sm"
                                            >
                                                <span className="flex items-start gap-2.5">
                                                    <span className="pt-0.5 text-[11px] text-[#c47755]">
                                                        {String(index + 1).padStart(2, "0")}
                                                    </span>

                                                    <span>
                                                        {section.label}
                                                    </span>
                                                </span>

                                                <ChevronRight
                                                    size={14}
                                                    className="shrink-0 text-[#c47755] opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100"
                                                />
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </nav>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <article className="min-w-0 rounded-2xl border border-[#ead8ce] bg-white px-5 py-7 shadow-sm sm:px-8 sm:py-10 lg:px-12">

                        {/* Introduction */}
                        <div className="mb-9 rounded-xl border border-[#ead8ce] bg-[#fbf5f1] p-5 sm:p-6">
                            <div className="flex gap-3">
                                <ShieldCheck
                                    size={22}
                                    className="mt-0.5 shrink-0 text-[#c47755]"
                                />

                                <div>
                                    <h2 className="font-bold text-gray-900">
                                        Please Read These Terms Carefully
                                    </h2>

                                    <p className={paragraphClass}>
                                        The terms and conditions page of Ticket
                                        O Deal includes all the rules for using
                                        our platform and our services like
                                        flight search, booking requests, and
                                        related travel support.
                                    </p>

                                    <p className={paragraphClass}>
                                        With Ticket O Deal, you can easily look
                                        for flight rates and select your air
                                        tickets online or on call. From this
                                        moment, you confirm that you have read,
                                        understood and accepted these Terms. If
                                        you don&apos;t agree with them, don&apos;t
                                        use our services.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* 01 - What Does Ticket O Deal Do? */}
                        <Section
                            id="what-we-do"
                            title="What Does Ticket O Deal Do?"
                        >
                            <p className={paragraphClass}>
                                Ticket O Deal is one of the reputable agencies
                                in California, United States. We are a
                                self-governing company that can assist customers
                                with flight booking and organizing itineraries
                                with air carriers and other travel service
                                providers.
                            </p>

                            <p className={paragraphClass}>
                                Whatever you see on our platform is retrieved
                                from flight search data providers and often
                                updates from time to time.
                            </p>

                            <p className={paragraphClass}>
                                The flight is provided by the carrier that
                                issues the ticket. Ticket O Deal is the company
                                that looks after the customers’ booking request.
                            </p>

                            <p className={paragraphClass}>
                                For any help, you can connect with our experts
                                at +1 (855) 342-0301 any time, any day. They can
                                assist you in searching for the best fares,
                                explain your options, and complete your
                                reservation on just a call.
                            </p>
                        </Section>

                        {/* 02 - Bookings and Fares */}
                        <Section
                            id="bookings-fares"
                            title="Bookings and Fares"
                        >
                            <p className={paragraphClass}>
                                Prices and available tickets that are displayed
                                in search results update from time to time. A
                                price is only locked in after you agree to the
                                final cost, complete the payment, and the
                                airline issues your ticket.
                            </p>

                            <p className={paragraphClass}>
                                The final cost of a ticket includes everything
                                from flight price to government taxes and
                                service charges. The full price will be shown
                                to you before payment, and we will never charge
                                you until you are okay with it.
                            </p>

                            <p className={paragraphClass}>
                                Sending an online request means that you have
                                just booked your place in line, and it does not
                                signify a full ticket yet. Your trip is only
                                official once you are satisfied with the fare,
                                pay for it, and the airline creates the ticket.
                                After that, an e-ticket will be sent to your
                                email in a few hours.
                            </p>

                            <p className={paragraphClass}>
                                We advise you to carefully check every single
                                detail before you book! Double-check your name,
                                contact number, residential address, and other
                                details. Your name and address must match the
                                passport or official government ID.
                            </p>

                            <p className={paragraphClass}>
                                If a name is spelled incorrectly, the carrier
                                might charge a big fee to fix it or not let you
                                board the flight. For any spelling errors made
                                at the time of booking, Ticket O Deal is not
                                responsible in such situations.
                            </p>

                            <p className={paragraphClass}>
                                Lastly, if a computer mistake shows the
                                incorrect fare, we may have to cancel the
                                booking and give you your refund.
                            </p>
                        </Section>

                        {/* 03 - Payment Method */}
                        <Section
                            id="payment-method"
                            title="Payment Method"
                        >
                            <p className={paragraphClass}>
                                All payments are accepted in USD only.
                            </p>

                            <p className={paragraphClass}>
                                The website booking form doesn’t collect
                                payment card numbers, security codes, or billing
                                card details.
                            </p>

                            <p className={paragraphClass}>
                                Submitting a booking request doesn’t charge you
                                and does not issue a ticket. A travel agent will
                                confirm the itinerary, availability, fare
                                rules, and full total, including a minimal
                                service fee for each ticket. Payment is set
                                only after the customer accepts the total
                                amount.
                            </p>

                            <p className={paragraphClass}>
                                While paying, you confirm that you have the
                                authority to use that particular payment mode.
                                If the reservations are made from unauthorized
                                payment methods, they’ll be canceled.
                            </p>
                        </Section>

                        {/* 04 - Cancellations */}
                        <Section
                            id="cancellations-refunds"
                            title="Rules for Flight Cancellations, Changes and Refunds"
                        >
                            <p className={paragraphClass}>
                                Every change, cancellation, and refund follow
                                the fare rules of the airline or supplier
                                providing your travel. You&apos;ll find the full
                                details in our{" "}
                                <Link
                                    href="/refund-and-cancellations-policy"
                                    className="font-semibold text-[#c47755] hover:underline"
                                >
                                    Refund &amp; Cancellation Policy
                                </Link>
                                .
                            </p>

                            <p className={paragraphClass}>
                                Refunds approved by the supplier are returned
                                to your original payment method, usually within
                                7 to 21 business days after we receive the funds
                                from the supplier.
                            </p>

                            <p className={paragraphClass}>
                                A fee of $45 per change or cancellation request
                                will be applied, in addition to any airline
                                penalty. We disclose the applicable total and
                                obtain your approval before processing.
                            </p>

                            <p className={paragraphClass}>
                                If you miss your flight without cancelling in
                                advance, the airline&apos;s rules may mean you
                                lose the full value of the ticket.
                            </p>

                            <p className={paragraphClass}>
                                If you want to change or cancel the booking,
                                connect with us on the +1 (855) 342-0301 .
                            </p>
                        </Section>

                        {/* 05 - Travel Documents */}
                        <Section
                            id="travel-documents"
                            title="Travel Documents"
                        >
                            <p className={paragraphClass}>
                                You are responsible for making sure every
                                traveler has a valid passport, visa, and any
                                other documents needed for their destination
                                and any countries they pass through. As a
                                general rule, your passport should be valid for
                                at least six months after your return date, as
                                many countries require this.
                            </p>

                            <p className={paragraphClass}>
                                Airlines and immigration authorities can refuse
                                boarding or entry to anyone without the right
                                documents. We aren&apos;t liable for losses caused
                                by missing or invalid documents, although
                                we&apos;ll always do what we can to help.
                            </p>
                        </Section>

                        {/* 06 - Schedules */}
                        <Section
                            id="schedules-delays"
                            title="Schedules, Delays and Supplier Actions"
                        >
                            <p className={paragraphClass}>
                                Airlines can change their schedules at any time.
                                It is good to check your departure time directly
                                with the airline 24 to 72 hours before you
                                travel.
                            </p>

                            <p className={paragraphClass}>
                                We aren&apos;t liable for cancellations, delays,
                                overbooking, or schedule changes made by
                                airlines, hotels, or other suppliers. These are
                                covered by the supplier&apos;s contract of carriage
                                and by applicable regulations, such as U.S.
                                Department of Transportation passenger rights
                                for flights to or from the United States. We
                                will, however, help you rebook or claim
                                compensation wherever you&apos;re eligible.
                            </p>
                        </Section>

                        {/* 07 - Phone Bookings */}
                        <Section
                            id="phone-bookings"
                            title="Bookings on Calls and Phone-Only Deals"
                        >
                            <p className={paragraphClass}>
                                If the ticket prices are quoted over the call,
                                then they are valid only for the time our agent
                                informs you and depend on seat availability.
                            </p>

                            <p className={paragraphClass}>
                                A phone booking is confirmed as we receive
                                payment and issue a PNR. The T&amp;C will then
                                apply wholly.
                            </p>
                        </Section>

                        {/* 08 - Travel Insurance */}
                        <Section
                            id="travel-insurance"
                            title="Travel Insurance"
                        >
                            <p className={paragraphClass}>
                                For confident and secure travel, it is strongly
                                advised to purchase travel insurance. This will
                                cover your trip from start to end, including
                                flight cancellations, medical costs, lost
                                baggage, and missed connections.
                            </p>

                            <p className={paragraphClass}>
                                Refunds from air carriers may not cover
                                everything, so it is wise to get your trip
                                insured in the first place.
                            </p>

                            <p className={paragraphClass}>
                                <strong className="font-semibold text-gray-900">
                                    Note:
                                </strong>{" "}
                                Our platform is not liable for costs or losses
                                that suitable insurance would have covered. Our
                                experts can assist you in selecting a plan at
                                the time of booking.
                            </p>
                        </Section>

                        {/* 09 - Acceptable Use */}
                        <Section
                            id="acceptable-use"
                            title="Acceptable Use"
                        >
                            <p className={paragraphClass}>
                                Don’t use our platform for any illegal activity.
                                Do not try to gain unauthorized access to our
                                systems, or use automated tools to copy our
                                content or fare data, or make speculative,
                                false, or fraudulent bookings. We can blacklist
                                such users from using our website or services.
                            </p>
                        </Section>

                        {/* 10 - Intellectual Property */}
                        <Section
                            id="intellectual-property"
                            title="Intellectual Property"
                        >
                            <p className={paragraphClass}>
                                All material on our site such as text, images
                                and logos are owned by, or licensed to, Ticket O
                                Deal and/or are protected by intellectual
                                property legislation. You must not reproduce
                                or share this material without our written
                                consent.
                            </p>
                        </Section>

                        {/* 11 - Limitation of Liability */}
                        <Section
                            id="limitation-liability"
                            title="Limitation of liability"
                        >
                            <p className={paragraphClass}>
                                We will not be liable for any indirect or
                                consequential loss or damage suffered by you as
                                a result of your use of our services. This
                                might, for example, include lost income, missed
                                connections and/or an adversely affected
                                holiday experience.
                            </p>

                            <p className={paragraphClass}>
                                Our aggregate liability for any booking-related
                                claim shall never surpass the service charge
                                received for that booking.
                            </p>

                            <p className={paragraphClass}>
                                Nothing in these terms and conditions seeks to
                                exclude liability where this is not possible
                                under applicable legislation.
                            </p>
                        </Section>

                        {/* Indemnity - supplied content, not in the TOC */}
                        <Section
                            id="indemnity"
                            title="Indemnity"
                        >
                            <p className={paragraphClass}>
                                You agree to indemnify and keep Ticket O Deal
                                indemnified from all claims, losses and/or
                                damages which are incurred by reason of your
                                breach of these terms and conditions;
                                non-compliance with travel document
                                requirements; or infringement of any
                                legislation or the rights of a third party.
                            </p>
                        </Section>

                    

                        {/* 13 - Third-Party Links */}
                        <Section
                            id="third-party-links"
                            title="Third-Party Links"
                        >
                            <p className={paragraphClass}>
                                Third-party website links may also open when
                                you are on our platform. These websites could
                                be of the air carriers, payment gateways and
                                travel suppliers. We aren&apos;t responsible for
                                their content or practices.
                            </p>
                        </Section>

                        {/* 14 - Privacy and Cookies */}
                        <Section
                            id="privacy-cookies"
                            title="Privacy and cookies"
                        >
                            <p className={paragraphClass}>
                                Our Privacy Policy sets out how we gather, use
                                and keep your personal details protected. Our
                                Cookies Policy tells you more about cookies.
                            </p>
                        </Section>

                        {/* 15 - Force Majeure */}
                        <Section
                            id="force-majeure"
                            title="Force majeure"
                        >
                            <p className={paragraphClass}>
                                We are not liable if we are unable to supply
                                travelers with their booked services as a
                                consequence of factors outside of our, and/or
                                the relevant supplier&apos;s, control. These can
                                include severe weather, natural disasters,
                                governmental controls, public health issues,
                                industrial action, terrorism and other
                                exceptional events. Again, refunds will depend
                                upon the relevant supplier&apos;s refund conditions.
                                We will endeavor to support you through this.
                            </p>
                        </Section>

                        {/* 16 - Changes to These Terms */}
                        <Section
                            id="changes-terms"
                            title="Amendments"
                        >
                            <p className={paragraphClass}>
                                From time to time we may amend these terms and
                                conditions. The version shown on this page is
                                the current version. By continuing to use our
                                site, you are confirming your acceptance of any
                                amended terms and conditions.
                            </p>
                        </Section>

                        {/* 17 - Governing Law */}
                        <Section
                            id="governing-law"
                            title="Jurisdiction and Governing Law"
                        >
                            <p className={paragraphClass}>
                                These terms and conditions are governed by the
                                laws of the State of New York, United States,
                                excluding its conflict of laws provisions. Any
                                dispute concerning these terms and conditions
                                or our services will fall under the sole
                                jurisdiction of the state and federal courts
                                of the State of New York.
                            </p>
                        </Section>

                        {/* 18 - Contact Us */}
                        <Section
                            id="contact-us"
                            title="Contact us"
                        >
                            <p className={paragraphClass}>
                                For any queries regarding our terms and
                                conditions or to book, you can always contact
                                us and will always speak to a live person.
                            </p>

                            <div className="mt-5 space-y-3 rounded-xl border border-[#ead8ce] bg-[#fbf5f1] p-5 sm:p-6">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#c47755]">
                                        <Mail size={17} />
                                    </div>
                                    <p className="text-sm text-gray-600">
                                        Call us at +1 (855) 342-0301
                                    </p>
                                </div>

                             

                                <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#c47755]">
                                        <Mail size={17} />
                                    </div>
                                    <p className="text-sm text-gray-600">
                                        Our Office Address: 447 Broadway, 2nd Floor, 3514, New York, NY 10013, New York, US
                                    </p>
                                </div>
                            </div>
                        </Section>

                        {/* 19 - Advertising Services */}
                        <Section
                            id="advertising-services"
                            title="Advertising Services"
                        />

                        {/* 20 - Company, Service Fee and E-Ticket Delivery */}
                        <Section
                            id="company-fees"
                            title="Company, Service Charge and Electronic Ticketing"
                        >
                            <p className={paragraphClass}>
                                In addition to an airline’s fare and relevant
                                taxes, a $25 service charge is charged per
                                ticket. Full quotation information is provided
                                to you and must be confirmed by you prior to
                                payment. We only accept USD.
                            </p>

                            <p className={paragraphClass}>
                                Once payment has been made and a ticket
                                successfully issued, your electronic ticket is
                                then normally emailed to you within 3-6 hours
                                (depending on the airline&apos;s processing times).
                                Please note that a booking request does not
                                itself constitute a ticket.
                            </p>

                            <p className={paragraphClass}>
                                Alterations and cancellations are subject to
                                airline fare terms and also incur an agency
                                charge of $45 per alteration or cancellation.
                                Again, we clearly inform you of the total cost,
                                which must be confirmed by you.
                            </p>
                        </Section>

                        {/* Footer */}
                        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-[#ead8ce] pt-6 sm:flex-row sm:items-center">
                            <p className="text-xs text-gray-500">
                                Ticket O Deal - Terms &amp; Conditions
                            </p>

                            <Link
                                href="/"
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#c47755] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#ad6547]"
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
