
import Link from "next/link";
import Image from "next/image";
import {
    ShieldCheck,
    UserRound,
    Plane,
    CreditCard,
    Database,
    Mail,
    ChevronRight,
    Globe,
} from "lucide-react";

const sections = [
    { id: "s1", label: "Booking and Refunds" },
    { id: "s2", label: "Information Collected" },
    { id: "s3", label: "Use of Information" },
    { id: "s4", label: "Sharing of Information" },
    { id: "s5", label: "Transfer of Information to Overseas Locations" },
    { id: "s6", label: "Marketing" },
    { id: "s7", label: "Customer Rights and Options" },
    { id: "s8", label: "Security" },
    { id: "s9", label: "Duration of Information Retention" },
    { id: "s10", label: "Travel-Related Information" },
    { id: "s11", label: "Cookies and Tracking" },
    { id: "s12", label: "Children’s Privacy" },
    { id: "s13", label: "Amendments" },
    { id: "s14", label: "Contact" },
];

const informationCards = [
    {
        icon: UserRound,
        title: "Personal Information",
        description:
            "Name, email address, phone number, date of birth, identification and address information.",
    },
    {
        icon: Plane,
        title: "Travel Information",
        description:
            "Travel requirements, specific assistance, travel preferences, country of origin and visa information.",
    },
    {
        icon: CreditCard,
        title: "Payment Information",
        description:
            "Payment and financial details where necessary for the travel-related services you request.",
    },
    {
        icon: Globe,
        title: "Technical Information",
        description:
            "IP address, device details, browser information, geographical location, cookies and website activity.",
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

export default function PrivacyPolicyPage() {
    return (
        <main className="min-h-screen bg-[#fff5ef] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
            <div className="mx-auto max-w-[1440px]">

                {/* Page Header */}
                <div className="mb-8 text-center md:mb-18">
                    <div className="flex flex-col items-center justify-between px-4 md:flex-row md:px-10">
                        <div className="flex flex-col items-start justify-start">
                            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#c47755]">
                                Your Privacy Matters
                            </p>

                            <h1 className="text-3xl font-bold tracking-tight text-[#252525] sm:text-4xl lg:text-5xl">
                                Privacy Policy
                            </h1>

                            <p className="mx-auto mt-4 max-w-2xl text-start text-sm leading-7 text-gray-600 sm:text-base">
                                Learn how we collect, use, protect, and manage your
                                personal information when you use our travel services.
                            </p>

                            <p className="mt-4 text-xs font-medium text-gray-500">
                                Last Updated: November 30, 2026
                            </p>
                        </div>

                        <div>
                            <Image
                                src="/images/privacy-policy.png"
                                alt="Privacy protection illustration"
                                width={180}
                                height={140}
                                priority
                                className="h-auto w-36 object-contain sm:w-44"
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

                            <nav aria-label="Privacy policy sections">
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

                        {/* Privacy Introduction */}
                        <div className="mb-9 rounded-xl border border-[#f5dfd2] bg-[#fff8f4] p-5 sm:p-6">
                            <div className="flex gap-3">
                                <ShieldCheck
                                    size={22}
                                    className="mt-0.5 shrink-0 text-[#c96b42]"
                                />

                                <div>
                                    <h2 className="font-bold text-gray-900">
                                        Your Privacy Is Important to Us
                                    </h2>

                                    <p className="mt-2 text-sm leading-7 text-gray-600">
                                        We collect information relating to you and your travel,
                                        such as name, email address, phone number, and date of
                                        birth. We do not collect payment card or security details.
                                        Provide just the information needed in relation to your
                                        query and/or booking.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Introduction */}
                        <div className="mb-8 space-y-3 text-sm leading-7 text-gray-600">
                            <p>
                                As part of contacting us and/or booking with us, you will
                                provide personal and travel information. We then use this
                                to respond to your query and to process and manage your
                                booking. This statement gives simple guidance on the type
                                of information we collect, the reasons for this collection,
                                how it is kept safe and your options. Throughout this
                                document, ‘we’, ‘our’ and ‘us’ refer to Ticket O Deal.
                                ‘you’, ‘your’ and ‘traveler’ refer to our customers and
                                website users.
                            </p>
                        </div>

                        {/* 1. Booking and Refunds */}
                        <PolicySection
                            id="s1"
                            number="1"
                            title="Booking and Refunds"
                        >
                            <p>
                                Alongside the air carrier’s charge for your travel, the
                                cost of your booking includes a US$25 charge for our
                                service. Full pricing is shown and must be confirmed
                                prior to paying for your booking.
                            </p>

                            <p>
                                Alterations and cancellations incur a US$45 charge for
                                our service. In addition to this, there may also be a
                                charge imposed by the airline. For further information,
                                please see our{" "}
                                <Link
                                    href="/refund-cancellation-policy"
                                    className="font-semibold text-[#bd653e] hover:underline"
                                >
                                    Refund and Cancellation Policy
                                </Link>.
                            </p>
                        </PolicySection>

                        {/* 2. Information Collected */}
                        <PolicySection
                            id="s2"
                            number="2"
                            title="Information Collected"
                        >
                            <SubHeading>From Users</SubHeading>

                            <p>
                                Users can submit personal information to us when they
                                set up an account, contact us, pay for something, book,
                                subscribe to email and/or promotional information, ask
                                us a question, or provide feedback. They can also submit
                                information when they complete a contact form and/or
                                participate in a survey and/or register for a loyalty
                                or reward.
                            </p>

                            <p>
                                The information we may collect relates to your name,
                                email address, phone number, date of birth, identification
                                (such as passport) information and/or home and postal
                                address. Further information may include gender (where
                                appropriate), travel requirements (including specific
                                assistance), payment and financial details, country of
                                origin and visa information. Alongside this, additional
                                personal information may also be provided regarding
                                your travel preferences and requirements.
                            </p>

                            <p>
                                We will only collect the information that is necessary
                                in order to deliver the travel-related services that
                                you seek.
                            </p>

                            <SubHeading>Sensitive Information</SubHeading>

                            <p>
                                Sensitive information is collected from you only with
                                your permission and/or when you actively choose to share
                                it with us. Again, this will only happen where it is
                                necessary for us to provide travel-related services.
                                Such information may relate, for example, to health
                                and/or medical information, physical disabilities
                                and/or accessibility requirements and/or specific
                                dietary requirements that are associated with religion
                                and/or culture. Additional personal information is
                                also kept under enhanced security arrangements.
                            </p>

                            <SubHeading>Automatically Collected Information</SubHeading>

                            <p>
                                Whilst accessing our website, apps and/or online
                                services, we may automatically gather your IP address,
                                details of the type of equipment, operating system and
                                web browser you are using along with your geographical
                                location (assuming this facility has been enabled) and
                                behavior such as web pages viewed, links clicked and
                                length of time spent on our website. Further information
                                is also gathered relating to the cookies, pixels, and/or
                                analysis tools that are used.
                            </p>

                            <p>
                                Such information is analyzed so that we can optimize
                                our services, customize them for you, avoid fraudulent
                                activity, and ensure our services are secure. Cookies
                                and other tools can generally be managed and/or
                                disabled within your browser. No cookie pop-up appears
                                on this website.
                            </p>

                            <SubHeading>Third Party Sources</SubHeading>

                            <p>
                                We can also obtain information about you from a variety
                                of third parties. For example, this may be information
                                provided by air carriers and/or other travel-related
                                service providers, marketing and/or analysis companies,
                                financial institutions, banks and/or public sources
                                such as social media. Further information can also be
                                obtained from friends, family, agents and/or employers
                                who query and/or book on your behalf.
                            </p>

                            <p>
                                If you suspect that your information has been shared
                                or accessed without your knowledge or permission,
                                please notify us immediately.
                            </p>

                            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {informationCards.map((item) => {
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
                        </PolicySection>

                        {/* 3. Use of Information */}
                        <PolicySection
                            id="s3"
                            number="3"
                            title="Use of Information"
                        >
                            <p>
                                Information is used by us to process and manage
                                bookings, reservations, and payments, together with
                                issuing travel documents. It is also utilized to
                                customize and enhance our services. In addition,
                                we use information to support you and provide you
                                with updates, such as travel schedule modifications.
                            </p>

                            <p>
                                Further to this, we analyze information to continue
                                to develop our business. We also use it to avoid
                                fraudulent behavior and to ensure our services remain
                                secure. With your permission, we can also market our
                                services to you. At any time, you can opt out of
                                receiving marketing information.
                            </p>
                        </PolicySection>

                        {/* 4. Sharing of Information */}
                        <PolicySection
                            id="s4"
                            number="4"
                            title="Sharing of Information"
                        >
                            <p>
                                We do not sell personal information. We will, however,
                                share it where necessary to enable us to provide you
                                with requested services, comply with our legal duties,
                                and/or to safeguard individuals and ensure security
                                is maintained.
                            </p>

                            <SubHeading>Service Delivery Partners</SubHeading>

                            <p>
                                We may share your information with organizations that
                                support us in delivering our services. These third
                                parties may include air carriers, financial institutions,
                                and technology service providers. Each partner applies
                                its own information handling policies.
                            </p>

                            <SubHeading>Legal and Security Considerations</SubHeading>

                            <p>
                                We may share your information if we are requested to
                                by government bodies and/or regulatory authorities,
                                in an emergency situation and/or to ensure an
                                individual’s life, health and/or safety is not
                                compromised.
                            </p>

                            <SubHeading>Suppliers</SubHeading>

                            <p>
                                We engage with selected third-party suppliers to
                                provide our payment, technology hosting, cloud and
                                storage, customer service, marketing and communications,
                                analysis and anti-fraud services. Our agreements with
                                these suppliers require them to maintain the
                                confidentiality, security and compliance of your
                                information in accordance with relevant U.S. data
                                protection legislation.
                            </p>
                        </PolicySection>

                        {/* 5. Overseas Transfers */}
                        <PolicySection
                            id="s5"
                            number="5"
                            title="Transfer of Information to Overseas Locations"
                        >
                            <p>
                                As we work with global partners to deliver travel
                                services, it may be necessary to transfer personal
                                information internationally. We apply legally
                                required protections for such transfers. These
                                include appropriate contractual provisions and
                                security procedures.
                            </p>

                            <SubHeading>European Union and Economic Area</SubHeading>

                            <p>
                                For those living in the European Union or Economic
                                Area, we handle personal information in accordance
                                with the General Data Protection Regulation (GDPR).
                                You can:
                            </p>

                            <BulletList
                                items={[
                                    "Request confirmation of what personal information we hold relating to you and obtain a copy of this",
                                    "Update incorrect or partial information.",
                                    "Request erasure of your personal information (considering any legal requirements for retention)",
                                    "Require restriction of processing of your personal information.",
                                    "Object to processing of your information",
                                    "Obtain your personal information in a transferable format.",
                                    "Revoke your consent for us to process your information.",
                                    "Raise a complaint with your local data protection body.",
                                ]}
                            />

                            <p>
                                Where personal information is transferred from the
                                EEA, we apply suitable protection mechanisms such
                                as Standard Contractual Clauses and/or European
                                Commission adequacy rulings.
                            </p>
                        </PolicySection>

                        {/* 6. Marketing */}
                        <PolicySection
                            id="s6"
                            number="6"
                            title="Marketing"
                        >
                            <p>
                                Provided you have given us permission or, where
                                permitted by law, by means of a ‘soft opt-in’ for
                                existing customers, we may market to you by email,
                                via travel-related offers and/or text messaging.
                                You can at any time opt out of our marketing material
                                by clicking on the relevant link within our emails,
                                by amending your account details or by contacting us.
                                We do not sell personal information.
                            </p>
                        </PolicySection>

                        {/* 7. Customer Rights */}
                        <PolicySection
                            id="s7"
                            number="7"
                            title="Customer Rights and Options"
                        >
                            <p>
                                In accordance with current data protection legislation,
                                including the California Consumer Privacy Act (CCPA)
                                as amended by the CPRA and other U.S. state privacy
                                legislation (for example in Colorado, Virginia,
                                Connecticut and Utah), you can:
                            </p>

                            <BulletList
                                items={[
                                    "Confirm what personal information we hold about you and obtain a copy of it.",
                                    "Update incorrect or partial information.",
                                    "Request erasure of your personal information (considering any legal requirements for retention)",
                                    "Prevent the ‘sale’ or ‘sharing’ of your personal information (although we do not ‘sell’ your information, you can still make this request)",
                                    "Restrict processing of your sensitive personal information.",
                                    "Revoke your marketing consent at any time.",
                                    "Designate an authorized representative to act on your behalf.",
                                ]}
                            />

                            <p>
                                Contact us via email or call (given number) to
                                exercise any of the above rights. We will respond
                                within a reasonable timescale. Further information
                                on your rights is available in our California
                                Consumer Privacy Notice, if you reside in California.
                            </p>
                        </PolicySection>

                        {/* 8. Security */}
                        <PolicySection
                            id="s8"
                            number="8"
                            title="Security"
                        >
                            <p>
                                We implement suitable security processes and
                                procedures to ensure personal information is
                                adequately protected. These include encryption,
                                firewalls, surveillance, user access control and
                                staff data protection awareness training. Regular
                                security reviews are also undertaken.
                            </p>

                            <p>
                                Although the internet is not wholly secure, we
                                recognize the importance of securing personal
                                information and endeavor to do so effectively.
                            </p>
                        </PolicySection>

                        {/* 9. Retention */}
                        <PolicySection
                            id="s9"
                            number="9"
                            title="Duration of Information Retention"
                        >
                            <p>
                                Personal information is retained only if it is
                                needed to manage your bookings. Typically, this
                                will amount to the period of your booking plus
                                a further three to five years. This then enables
                                us to manage refunds and resolve any issues.
                                It also helps us to comply with taxation and
                                accounting legislation and to fulfil further
                                legal responsibilities. Thereafter, in accordance
                                with relevant legislation and good industry
                                practice, personal information is securely
                                erased or anonymized.
                            </p>
                        </PolicySection>

                        {/* 10. Travel-Related Information */}
                        <PolicySection
                            id="s10"
                            number="10"
                            title="Travel-Related Information"
                        >
                            <BulletList
                                items={[
                                    "Transparency: We endeavor to be transparent in relation to pricing, refund and booking information.",
                                    "Payment: Payment card, security, and billing card information is not collected via our booking form. Payment for your booking is made after we have first confirmed and accepted the full quoted price. We may retain documentation for accounting, customer service, and legal purposes.",
                                    "Travel-related service providers: Third-party travel-related service providers may also use your information in accordance with their own privacy policies.",
                                ]}
                            />
                        </PolicySection>

                        {/* 11. Cookies */}
                        <PolicySection
                            id="s11"
                            number="11"
                            title="Cookies and Tracking"
                        >
                            <p>
                                Cookies, pixels, and other tools are used to enable,
                                optimize, and analyze our site, as well as to allow
                                us to customize both our website and our marketing.
                                Non-essential cookies for analysis and/or marketing
                                are not automatically downloaded onto your
                                computer/device. Again, cookies and other tools
                                can typically be controlled and/or disabled within
                                your browser. Please see our Cookies Policy for
                                further information.
                            </p>
                        </PolicySection>

                        {/* 12. Children's Privacy */}
                        <PolicySection
                            id="s12"
                            number="12"
                            title="Children’s Privacy"
                        >
                            <p>
                                Our services are not directed at, nor supplied to,
                                individuals who are under the age of majority for
                                data processing in their country or state of
                                residence. This age varies between 13 and 16.
                                We do not intentionally collect personal information
                                from children. Where legally required, we first
                                obtain parental and/or legal guardian approval
                                for the processing of a child’s information.
                                If you believe that we have received information
                                from a child, please contact us. We will then
                                swiftly erase this information.
                            </p>
                        </PolicySection>

                        {/* 13. Amendments */}
                        <PolicySection
                            id="s13"
                            number="13"
                            title="Amendments"
                        >
                            <p>
                                We update our privacy statement frequently.
                                The changes will apply from the date of publication
                                of the updated version on this page. We’ll notify
                                you of major revisions both on our website
                                and/or by email.
                            </p>
                        </PolicySection>

                        {/* 14. Contact */}
                        <PolicySection
                            id="s14"
                            number="14"
                            title="Contact"
                        >
                            <p>
                                Our team is available to discuss any queries,
                                requests, and/or complaints that you may have
                                in relation to our privacy practices.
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
                                            <strong>Office Address:</strong>{" "}
                                            447 Broadway, 2nd Floor, 3514, New York, NY 10013, New York, US
                                        </p>

                                      

                                        <p className="mt-2 text-sm leading-6 text-gray-600">
                                            <strong>Contact Number:</strong>{" "}
                                           +1 (855) 342-0301
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </PolicySection>

                        {/* Bottom Navigation */}
                        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-gray-100 pt-6 sm:flex-row sm:items-center">
                            <p className="text-xs text-gray-500">
                                Thank you for trusting us with your information.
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
