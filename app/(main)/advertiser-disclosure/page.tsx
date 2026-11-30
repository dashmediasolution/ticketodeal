
"use client";

import Link from "next/link";
import {
    ShieldCheck,
    Building2,
    Megaphone,
    CreditCard,
    Mail,
    Phone,
    MapPin,
    ChevronRight,
    Plane,
} from "lucide-react";

const companyDetails = {
    companyName: "Ticket O Deal",
    address: "447 Broadway, 2nd Floor, 3514, New York, NY 10013, New York, US",
     phone: "+1 (855) 342-0301",
};

const sections = [
    {
        id: "company-roles",
        number: "01",
        title: "Role of Company and Advertising Agency",
        description:
            "The role of the company and advertising agency.",
        icon: Building2,
    },
    {
        id: "pricing-booking",
        number: "02",
        title: "Pricing and Booking",
        description:
            "Information about ticket pricing, payments, changes, and cancellations.",
        icon: CreditCard,
    },
    {
        id: "contact",
        number: "03",
        title: "Contact Information",
        description:
            "Contact information for booking and payment-related queries.",
        icon: Mail,
    },
];

function PolicySection({
    id,
    number,
    title,
    icon: Icon,
    children,
}: {
    id: string;
    number: string;
    title: string;
    icon: React.ElementType;
    children: React.ReactNode;
}) {
    return (
        <section
            id={id}
            className="scroll-mt-28 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm sm:p-8"
        >
            <div className="mb-5 flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                    <Icon size={23} />
                </div>

                <div>
                    <p className="text-xs font-semibold tracking-widest text-orange-600">
                        SECTION {number}
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-slate-900">
                        {title}
                    </h2>
                </div>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-600 sm:text-base">
                {children}
            </div>
        </section>
    );
}

export default function AdvertiserDisclosurePage() {
    return (
        <main className="min-h-screen bg-[#fff5ef]">
            {/* Header */}
            <div className="border-b border-orange-100 bg-white">
                <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Link
                            href="/"
                            className="transition hover:text-orange-600"
                        >
                            Home
                        </Link>

                        <ChevronRight size={15} />

                        <span className="font-medium text-slate-900">
                            Advertiser Disclosure
                        </span>
                    </div>
                </div>
            </div>

            {/* Hero */}
            <section className="relative overflow-hidden bg-[#172033] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
                <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-orange-500/10 blur-3xl" />

                <div className="relative mx-auto max-w-7xl">
                    <div className="max-w-3xl">
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-400/10 px-4 py-2 text-sm font-medium text-orange-300">
                            <ShieldCheck size={16} />
                            Website Disclosure
                        </div>

                        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
                            Advertiser Disclosure
                        </h1>

                        <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
                            Information about the role of the company and
                            advertising agency, pricing and booking, and
                            contact information.
                        </p>
                    </div>
                </div>
            </section>

            {/* Content */}
            <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[280px_1fr] lg:px-8 lg:py-14">
                {/* Sidebar */}
                <aside className="h-fit lg:sticky lg:top-8">
                    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                        <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-900">
                            What You Can Find Here
                        </h3>

                        <nav className="space-y-2">
                            {sections.map((section) => (
                                <a
                                    key={section.id}
                                    href={`#${section.id}`}
                                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-600 transition hover:bg-orange-50 hover:text-orange-600"
                                >
                                    <section.icon
                                        size={17}
                                        className="shrink-0"
                                    />
                                    <span>{section.title}</span>
                                </a>
                            ))}
                        </nav>
                    </div>
                </aside>

                {/* Main Content */}
                <div className="space-y-6">
                    {/* Introduction */}
                    <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm sm:p-8">
                        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                            <Megaphone size={24} />
                        </div>

                        <h2 className="mb-4 text-2xl font-bold text-slate-900">
                            Advertiser Disclosure
                        </h2>

                        <div className="space-y-4 text-sm leading-7 text-slate-600 sm:text-base">
                            <p>
                                Ticket O Deal is an independent  compan
                                For handling all our online advertising, we
                                have appointed a digital marketing agency. It
                                takes care of everything from setting up and
                                paying for these ads for us.
                            </p>

                         
                        </div>
                    </section>

                    {/* Section 1 */}
                    <PolicySection
                        id="company-roles"
                        number="01"
                        title="Role of Company and Advertising Agency"
                        icon={Building2}
                    >
                        <p>
                            We carry out everything from
                            travel services to bookings, payments, and
                            customer service. The advertisements that you
                            see are all run through Ticket O Deal , but
                            they don’t have any involvement in the ticket
                            sales or customer assistance.
                        </p>
                    </PolicySection>

                    {/* Section 2 */}
                    <PolicySection
                        id="pricing-booking"
                        number="02"
                        title="Pricing and Booking"
                        icon={CreditCard}
                    >
                        <p>
                            The total price of an airline ticket includes
                            the airline ticket price, applicable government
                            fees, and service fee.
                        </p>

                        <p>
                            Customers pay for the airfare, taxes, and
                            service fee. Our agent notifies customers of
                            the total amount before they make the payment.
                        </p>

                        <p>
                            The fare is not locked until the ticket is
                            issued.
                        </p>

                        <p>
                            For changes or cancellations, customers must
                            follow the airline rules. (Company Name) also
                            charges a particular fee for updates or
                            cancellations.
                        </p>
                    </PolicySection>

                    {/* Section 3 */}
                    <PolicySection
                        id="contact"
                        number="03"
                        title="Contact Information"
                        icon={Mail}
                    >
                        <p>
                            For queries regarding your booking or bill
                            payment, please contact (Company Name).
                        </p>

                        <div className="mt-5 space-y-4 rounded-xl bg-orange-50 p-5">
                            <div className="flex items-start gap-3">
                                <MapPin
                                    size={19}
                                    className="mt-1 shrink-0 text-orange-600"
                                />
                                <div>
                                    <p className="font-semibold text-slate-900">
                                        Address
                                    </p>
                                    <p className="text-slate-600">
                                        {companyDetails.address}
                                    </p>
                                </div>
                            </div>

                        

                            <div className="flex items-start gap-3">
                                <Phone
                                    size={19}
                                    className="mt-1 shrink-0 text-orange-600"
                                />
                                <div>
                                    <p className="font-semibold text-slate-900">
                                        Phone
                                    </p>
                                    <p className="text-slate-600">
                                        {companyDetails.phone}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </PolicySection>

                    {/* Back Link */}
                    <div className="flex justify-center pt-3">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
                        >
                            <Plane size={17} />
                            Back to Home
                        </Link>
                    </div>
                </div>
            </div>
        </main>
    );
}
