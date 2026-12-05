
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
    Plane,
    ArrowRight,
    ArrowLeft,
    Luggage,
    BriefcaseBusiness,
    UserRound,
    ChevronDown,
    ChevronUp,
    Check,
    LockKeyhole,
    Headphones,
    Pencil,
    CircleCheck,
    Info,
} from "lucide-react";

type PassengerInfo = {
    id: number;
    title: string;
    firstName: string;
    middleName: string;
    lastName: string;
    email: string;
    dob: string;
    gender: string;
};

type SearchData = {
    tripType?: "oneway" | "roundtrip" | "multicity";
    adults: number;
    children: number;
    infants: number;
    travelClass: string;
};

type AnyRecord = Record<string, any>;

type IgnavItinerary = {
    ignav_id?: string;
    price?: {
        amount?: number | string;
        currency?: string;
    };
    outbound?: AnyRecord;
    inbound?: AnyRecord | null;
    legs?: AnyRecord[];
    [key: string]: any;
};

const ORANGE = "#E87536";

function asRecord(value: unknown): AnyRecord {
    return value && typeof value === "object" && !Array.isArray(value)
        ? (value as AnyRecord)
        : {};
}

function getAirportCode(value: unknown): string {
    if (typeof value === "string") return value;

    const airport = asRecord(value);

    return (
        airport.iata_code ||
        airport.code ||
        airport.iata ||
        airport.airport_code ||
        ""
    );
}

function getAirportName(value: unknown): string {
    if (typeof value === "string") return value;

    const airport = asRecord(value);

    return (
        airport.name ||
        airport.city ||
        airport.iata_code ||
        airport.code ||
        "Airport"
    );
}

function getSegmentDeparture(segment: AnyRecord): string {
    return (
        segment.departure_time_local ||
        segment.departing_at ||
        segment.departure_time ||
        segment.departure ||
        ""
    );
}

function getSegmentArrival(segment: AnyRecord): string {
    return (
        segment.arrival_time_local ||
        segment.arriving_at ||
        segment.arrival_time ||
        segment.arrival ||
        ""
    );
}

function getSegmentOrigin(segment: AnyRecord): unknown {
    return (
        segment.departure_airport ||
        segment.origin ||
        segment.from ||
        ""
    );
}

function getSegmentDestination(segment: AnyRecord): unknown {
    return (
        segment.arrival_airport ||
        segment.destination ||
        segment.to ||
        ""
    );
}

function getSegmentCarrier(segment: AnyRecord): AnyRecord {
    return asRecord(
        segment.carrier ||
        segment.operating_carrier ||
        segment.airline
    );
}

function getCarrierName(segment: AnyRecord, journey?: AnyRecord): string {
    const carrier = getSegmentCarrier(segment);

    const value =
        (typeof segment.carrier === "string" ? segment.carrier : "") ||
        segment.carrier_name ||
        carrier.name ||
        carrier.display_name ||
        (typeof journey?.carrier === "string" ? journey.carrier : "") ||
        asRecord(journey?.carrier).name ||
        "Airline";

    return String(value);
}

function getCarrierCode(segment: AnyRecord): string {
    const carrier = getSegmentCarrier(segment);

    return (
        segment.carrier_code ||
        segment.airline_code ||
        carrier.iata_code ||
        carrier.code ||
        ""
    );
}

function getCarrierLogo(segment: AnyRecord): string {
    const carrier = getSegmentCarrier(segment);

    return (
        segment.logo_url ||
        carrier.logo_symbol_url ||
        carrier.logo_url ||
        ""
    );
}

function getJourneySegments(journey: AnyRecord): AnyRecord[] {
    return Array.isArray(journey.segments)
        ? journey.segments.map(asRecord)
        : [];
}

function getJourneys(offer: IgnavItinerary): AnyRecord[] {
    if (Array.isArray(offer.legs) && offer.legs.length > 0) {
        return offer.legs.map(asRecord);
    }

    return [offer.outbound, offer.inbound]
        .filter(Boolean)
        .map(asRecord);
}

function getJourneyOrigin(journey: AnyRecord): unknown {
    const segments = getJourneySegments(journey);

    return (
        journey.departure_airport ||
        journey.origin ||
        (segments.length ? getSegmentOrigin(segments[0]) : "")
    );
}

function getJourneyDestination(journey: AnyRecord): unknown {
    const segments = getJourneySegments(journey);

    return (
        journey.arrival_airport ||
        journey.destination ||
        (segments.length
            ? getSegmentDestination(segments[segments.length - 1])
            : "")
    );
}

function getJourneyDeparture(journey: AnyRecord): string {
    const segments = getJourneySegments(journey);

    return (
        journey.departure_time_local ||
        journey.departure_time ||
        (segments.length ? getSegmentDeparture(segments[0]) : "")
    );
}

function getJourneyArrival(journey: AnyRecord): string {
    const segments = getJourneySegments(journey);

    return (
        journey.arrival_time_local ||
        journey.arrival_time ||
        (segments.length
            ? getSegmentArrival(segments[segments.length - 1])
            : "")
    );
}

function formatTime(value?: string) {
    if (!value) return "--";

    const match = value.match(/(?:T|\s)(\d{1,2}):(\d{2})/);

    if (match) {
        const hours = Number(match[1]);
        const minutes = match[2];
        const suffix = hours >= 12 ? "PM" : "AM";
        const formattedHours = hours % 12 || 12;

        return `${String(formattedHours).padStart(2, "0")}:${minutes} ${suffix}`;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });
}

function formatDate(value?: string) {
    if (!value) return "Date not available";

    const dateOnly = value.match(/^(\d{4})-(\d{2})-(\d{2})/);

    if (dateOnly) {
        return new Date(
            Number(dateOnly[1]),
            Number(dateOnly[2]) - 1,
            Number(dateOnly[3])
        ).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function formatDuration(value?: string | number) {
    if (value === undefined || value === null || value === "") {
        return "Duration unavailable";
    }

    if (typeof value === "number") {
        const hours = Math.floor(value / 60);
        const minutes = value % 60;

        return `${hours}h ${minutes}m`;
    }

    const isoMatch = value.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);

    if (isoMatch) {
        const hours = Number(isoMatch[1] || 0);
        const minutes = Number(isoMatch[2] || 0);

        return `${hours}h ${minutes}m`;
    }

    return value;
}

function getJourneyDuration(journey: AnyRecord): string {
    if (journey.duration) {
        return formatDuration(journey.duration);
    }

    const segments = getJourneySegments(journey);

    const totalMinutes = segments.reduce((total, segment) => {
        const duration = segment.duration;

        if (typeof duration === "number") return total + duration;

        if (typeof duration === "string") {
            const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);

            if (match) {
                return (
                    total +
                    Number(match[1] || 0) * 60 +
                    Number(match[2] || 0)
                );
            }
        }

        return total;
    }, 0);

    return totalMinutes > 0
        ? formatDuration(totalMinutes)
        : "Duration unavailable";
}

function getJourneyStops(journey: AnyRecord): number {
    const segments = getJourneySegments(journey);

    return Math.max(0, segments.length - 1);
}

function formatPrice(value: number, currency: string) {
    if (!Number.isFinite(value)) return "Price unavailable";

    try {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency,
            maximumFractionDigits: 2,
        }).format(value);
    } catch {
        return `${value.toLocaleString("en-IN")} ${currency}`;
    }
}

function getBaggageQuantity(): string {
    return "Not specified";
}

function getItineraryPrice(offer: IgnavItinerary): number {
    const amount = Number(offer.price?.amount);

    return Number.isFinite(amount) && amount >= 0 ? amount : 0;
}

function getItineraryCurrency(offer: IgnavItinerary): string {
    const currency = offer.price?.currency;

    return typeof currency === "string" && currency.trim()
        ? currency.trim().toUpperCase()
        : "";
}

function JourneyCard({
    journey,
    title,
}: {
    journey: AnyRecord;
    title: string;
}) {
    const [expanded, setExpanded] = useState(false);

    const segments = getJourneySegments(journey);

    if (!segments.length) {
        return (
            <div className="border-b border-slate-200 py-5 last:border-0">
                <h3 className="text-sm font-bold text-slate-900">{title}</h3>
                <p className="mt-2 text-xs text-slate-500">
                    Flight segment details are not available.
                </p>
            </div>
        );
    }

    const first = segments[0];
    const last = segments[segments.length - 1];

    const origin = getSegmentOrigin(first);
    const destination = getSegmentDestination(last);

    const departure = getSegmentDeparture(first);
    const arrival = getSegmentArrival(last);

    const stops = getJourneyStops(journey);
    const duration = getJourneyDuration(journey);

    const departureDate = departure
        ? formatDate(departure)
        : "Date not available";

    const dateMatch = departure.match(/^(\d{4})-(\d{2})-(\d{2})/);

    const dateObject = dateMatch
        ? new Date(
            Number(dateMatch[1]),
            Number(dateMatch[2]) - 1,
            Number(dateMatch[3])
        )
        : departure
            ? new Date(departure)
            : null;

    const airlineName = getCarrierName(first, journey);
    const airlineCode = getCarrierCode(first);
    const logo = getCarrierLogo(first);

    return (
        <div className="border-b border-slate-200 py-5 last:border-0">
            <div className="grid grid-cols-[55px_minmax(0,1fr)] gap-3 sm:grid-cols-[65px_minmax(0,1fr)] sm:gap-4">
                <div className="flex flex-col items-center justify-center rounded-xl bg-orange-50 py-3 text-center">
                    <span className="text-xs font-bold uppercase text-orange-600">
                        {dateObject && !Number.isNaN(dateObject.getTime())
                            ? dateObject.toLocaleDateString("en-IN", {
                                month: "short",
                            })
                            : "--"}
                    </span>

                    <span className="text-2xl font-bold text-slate-900">
                        {dateObject && !Number.isNaN(dateObject.getTime())
                            ? dateObject.getDate()
                            : "--"}
                    </span>

                    <span className="text-xs text-slate-500">
                        {dateObject && !Number.isNaN(dateObject.getTime())
                            ? dateObject.toLocaleDateString("en-IN", {
                                weekday: "short",
                            })
                            : ""}
                    </span>
                </div>

                <div className="min-w-0">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                            {title}
                        </h3>

                        <span className="text-xs text-slate-500">
                            {departureDate}
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-slate-900">
                        <span className="break-words">
                            {getAirportName(origin)} ({getAirportCode(origin)})
                        </span>

                        <ArrowRight
                            size={16}
                            className="shrink-0 text-orange-500"
                        />

                        <span className="break-words">
                            {getAirportName(destination)} (
                            {getAirportCode(destination)})
                        </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        {logo ? (
                            <img
                                src={logo}
                                alt={airlineName}
                                className="h-5 w-5 object-contain"
                            />
                        ) : airlineCode ? (
                            <img
                                src={`https://images.kiwi.com/airlines/64/${airlineCode}.png`}
                                alt={airlineName}
                                className="h-5 w-5 object-contain"
                            />
                        ) : (
                            <Plane size={16} className="text-orange-500" />
                        )}

                        <span>{airlineName}</span>

                        {airlineCode && (
                            <>
                                <span>•</span>
                                <span>{airlineCode}</span>
                            </>
                        )}
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-center">
                        <div className="min-w-0">
                            <p className="text-base font-bold text-slate-900">
                                {formatTime(departure)}
                            </p>

                            <p className="break-words text-xs text-slate-500">
                                {getAirportCode(origin)} - {getAirportName(origin)}
                            </p>
                        </div>

                        <div className="min-w-0">
                            <p className="text-base font-bold text-slate-900">
                                {formatTime(arrival)}
                            </p>

                            <p className="break-words text-xs text-slate-500">
                                {getAirportCode(destination)} -{" "}
                                {getAirportName(destination)}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm font-bold text-slate-900">
                                {duration}
                            </p>

                            <p className="text-xs text-slate-500">
                                {stops === 0
                                    ? "Non-stop"
                                    : `${stops} ${stops === 1 ? "Stop" : "Stops"}`}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setExpanded(!expanded)}
                            className="flex items-center gap-1 text-xs font-semibold text-orange-600"
                        >
                            Flight details
                            {expanded ? (
                                <ChevronUp size={15} />
                            ) : (
                                <ChevronDown size={15} />
                            )}
                        </button>
                    </div>

                    {expanded && (
                        <div className="mt-4 space-y-3 rounded-xl bg-slate-50 p-4">
                            {segments.map((segment, index) => {
                                const segmentOrigin =
                                    getSegmentOrigin(segment);
                                const segmentDestination =
                                    getSegmentDestination(segment);

                                const carrierName = getCarrierName(
                                    segment,
                                    journey
                                );

                                const flightNumber =
                                    segment.flight_number ||
                                    segment.flightNumber ||
                                    "";

                                return (
                                    <div
                                        key={
                                            segment.ignav_id ||
                                            segment.id ||
                                            `${index}-${getAirportCode(segmentOrigin)}`
                                        }
                                        className="border-b border-slate-200 pb-3 last:border-0 last:pb-0"
                                    >
                                        <p className="text-xs font-bold text-slate-800">
                                            Flight {index + 1} · {carrierName}
                                            {flightNumber
                                                ? ` · ${flightNumber}`
                                                : ""}
                                        </p>

                                        <p className="mt-1 break-words text-xs text-slate-500">
                                            {getAirportName(segmentOrigin)} (
                                            {getAirportCode(segmentOrigin)}) →{" "}
                                            {getAirportName(segmentDestination)} (
                                            {getAirportCode(segmentDestination)})
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            {formatTime(
                                                getSegmentDeparture(segment)
                                            )}{" "}
                                            -{" "}
                                            {formatTime(
                                                getSegmentArrival(segment)
                                            )}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function ReviewBookingPage() {
    const router = useRouter();
    const [today, setToday] = useState("");
    const [contactPhone, setContactPhone] = useState("");
    const [offer, setOffer] = useState<IgnavItinerary | null>(null);
    const [searchData, setSearchData] = useState<SearchData | null>(null);
    const [loading, setLoading] = useState(true);

    const [protection] = useState(false);
    const [assistance] = useState(false);

    const [showFrequentFlyer, setShowFrequentFlyer] = useState(false);
    const [showTravelerForm, setShowTravelerForm] = useState(true);

    const [travelers, setTravelers] = useState<PassengerInfo[]>([]);
    const [error, setError] = useState("");

    useEffect(() => {
        try {
            const storedOffer = sessionStorage.getItem("selectedFlightOffer");
            const storedSearch = sessionStorage.getItem("flightSearchData");

            if (!storedOffer || !storedSearch) {
                setError(
                    "Booking information not found. Please select a flight again."
                );
                setLoading(false);
                return;
            }

            const parsedOffer = JSON.parse(storedOffer);
            const parsedSearch = JSON.parse(storedSearch);

            const journeys = getJourneys(parsedOffer);

            if (!journeys.length) {
                throw new Error("Invalid Ignav itinerary.");
            }

            setOffer(parsedOffer);
            setSearchData(parsedSearch);

            const count =
                Number(parsedSearch.adults || 1) +
                Number(parsedSearch.children || 0) +
                Number(parsedSearch.infants || 0);

            setTravelers(
                Array.from({ length: count }, (_, index) => ({
                    id: index + 1,
                    title: "Mr",
                    firstName: "",
                    middleName: "",
                    lastName: "",
                    email: "",
                    dob: "",
                    gender: "male",
                }))
            );
        } catch {
            setError("Unable to load booking information.");
        } finally {
            setLoading(false);
        }
    }, []);
useEffect(() => {
    setToday(new Date().toISOString().split("T")[0]);
}, []);
    const currency = offer ? getItineraryCurrency(offer) : "";
    const fare = offer ? getItineraryPrice(offer) : 0;

    const protectionPrice = 89;
    const assistancePrice = 29;

    const total = useMemo(() => {
        return (
            fare +
            (protection ? protectionPrice : 0) +
            (assistance ? assistancePrice : 0)
        );
    }, [fare, protection, assistance]);

    const journeys = offer ? getJourneys(offer) : [];

    const firstJourney = journeys[0];
    const firstSegment = firstJourney
        ? getJourneySegments(firstJourney)[0]
        : undefined;

    const updateTraveler = (
        id: number,
        field: keyof PassengerInfo,
        value: string
    ) => {
        setTravelers((previous) =>
            previous.map((traveler) =>
                traveler.id === id
                    ? { ...traveler, [field]: value }
                    : traveler
            )
        );
    };

    const handleContinue = () => {
        const invalidTraveler = travelers.some(
            (traveler) =>
                !traveler.firstName.trim() ||
                !traveler.lastName.trim() ||
                !traveler.dob ||
                !traveler.gender
        );

        if (invalidTraveler) {
            alert("Please complete all required passenger details.");
            return;
        }

        const email = travelers[0]?.email?.trim();

        if (!email) {
            alert("Please enter the contact email address.");
            return;
        }

        const phone = contactPhone.trim();

        if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
            alert(
                "Please enter a valid phone number with country code, e.g. +919876543210."
            );
            return;
        }

        const validName = (name: string) => {
            const value = name.trim();

            return (
                value.length >= 1 &&
                value.length <= 20 &&
                /^[A-Za-zÀ-ÖØ-öø-ÿĀ-ž]+(?:[ '-][A-Za-zÀ-ÖØ-öø-ÿĀ-ž]+)*$/u.test(
                    value
                )
            );
        };

        const invalidName = travelers.some(
            (traveler) =>
                !validName(traveler.firstName) ||
                !validName(traveler.lastName)
        );

        if (invalidName) {
            alert(
                "Please enter valid passenger names using the spelling shown on the travel document. Each first and last name must be 1–20 characters."
            );
            return;
        }

        if (!currency) {
            alert(
                "The flight currency is missing. Please search and select the flight again."
            );
            return;
        }

        sessionStorage.setItem(
            "bookingReviewData",
            JSON.stringify({
                provider: "ignav",
                offer,
                searchData,
                travelers,
                contactPhone: phone,
                addOns: {
                    protection,
                    assistance,
                },
                total,
                currency,
            })
        );

        router.push("/confirmation");
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50">
                <div className="text-center">
                    <div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />
                    <p className="text-sm text-slate-500">
                        Loading your booking...
                    </p>
                </div>
            </div>
        );
    }

    if (error || !offer) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
                <div className="w-full max-w-md rounded-2xl border bg-white p-8 text-center">
                    <Plane
                        size={35}
                        className="mx-auto mb-4 text-orange-500"
                    />

                    <h2 className="text-xl font-bold text-slate-900">
                        Booking not available
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">{error}</p>

                    <button
                        onClick={() => router.push("/")}
                        className="mt-6 rounded-xl bg-[#E87536] px-6 py-3 text-sm font-semibold text-white"
                    >
                        Search flights
                    </button>
                </div>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-[#f7f8fc] pb-12">
            <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
              {/* Progress Stepper */}
        <div className="mx-auto mb-6 w-full max-w-3xl px-3 sm:px-4">
          <div className="flex w-full items-center rounded-full border border-orange-100 bg-white px-2 py-2 shadow-sm sm:px-4 sm:py-2.5">

            <div className="flex shrink-0 items-center gap-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E87536] text-white sm:h-8 sm:w-8">
                <Check size={14} strokeWidth={2.5} />
              </div>
              <span className="hidden text-xs font-medium text-slate-700 sm:block">
                Search
              </span>
            </div>

            <div className="mx-1.5 h-px min-w-2 flex-1 bg-[#E87536]/40 sm:mx-3" />

            <div className="flex shrink-0 items-center gap-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E87536] text-white sm:h-8 sm:w-8">
                <Check size={14} strokeWidth={2.5} />
              </div>
              <span className="hidden text-xs font-medium text-slate-700 sm:block">
                Select
              </span>
            </div>

            <div className="mx-1.5 h-px min-w-2 flex-1 bg-[#E87536]/40 sm:mx-3" />

            <div className="flex shrink-0 items-center gap-1.5 rounded-full bg-slate-900 px-1.5 py-1 sm:gap-2 sm:px-3">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E87536] text-[10px] font-bold text-white sm:h-7 sm:w-7">
                3
              </div>
              <span className="hidden whitespace-nowrap text-[10px] font-semibold text-white sm:inline md:text-xs">
                Your Trip
              </span>
            </div>

            <div className="mx-1.5 h-px min-w-2 flex-1 bg-[#E87536]/40 sm:mx-3" />

            <div className="flex shrink-0 items-center gap-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E87536] text-white sm:h-8 sm:w-8">
                4
              </div>
              <span className="hidden whitespace-nowrap text-xs font-medium text-slate-700 sm:block">
                Review Details
              </span>
            </div>

            <div className="mx-1.5 h-px min-w-2 flex-1 bg-slate-200 sm:mx-3" />

           
            <div className="flex shrink-0 items-center gap-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E87536] text-white sm:h-8 sm:w-8">
               5
              </div>
              <span className="hidden text-xs font-medium text-slate-700 sm:block">
                Confirmation
              </span>
            </div>
          </div>
        </div>

                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_330px] xl:grid-cols-[minmax(0,1fr)_350px]">
                    {/* Left Content */}
                    <div className="min-w-0 space-y-4">
                        <div className="mb-5">
                            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                                Review your trip
                            </h1>

                            <p className="mt-2 text-sm text-slate-500">
                                Please review your flight and passenger details
                                before continuing.
                            </p>
                        </div>

                        {/* Flight Itinerary */}
                        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                            <div className="mb-1 flex items-center gap-3 border-b border-slate-200 pb-4">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                                    <Plane size={19} />
                                </div>

                                <h2 className="font-bold text-slate-900">
                                    Your Flight Itinerary
                                </h2>
                            </div>

                            <div className="divide-y divide-slate-100">
                                {journeys.map((journey, index) => (
                                    <JourneyCard
                                        key={
                                            journey.ignav_id ||
                                            journey.id ||
                                            `journey-${index}`
                                        }
                                        journey={journey}
                                        title={
                                            journeys.length === 1
                                                ? "Your Flight"
                                                : searchData?.tripType ===
                                                    "multicity"
                                                    ? `Flight ${index + 1}`
                                                    : index === 0
                                                        ? "Departure Flight"
                                                        : "Return Flight"
                                        }
                                    />
                                ))}
                            </div>

                            <div className="mt-3 flex items-start gap-2 rounded-xl bg-orange-50 p-3 text-xs text-slate-600">
                                <Info
                                    size={15}
                                    className="shrink-0 text-orange-500"
                                />
                                Flight timings are displayed in their
                                respective local airport times.
                            </div>
                        </section>

                        {/* Baggage */}
                        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                            <div className="mb-4 flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                                    <Luggage size={19} />
                                </div>

                                <h2 className="font-bold text-slate-900">
                                    Baggage Information
                                </h2>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <div className="flex items-start gap-3">
                                    <UserRound
                                        size={20}
                                        className="text-orange-500"
                                    />

                                    <div>
                                        <p className="text-sm font-semibold text-slate-800">
                                            Personal Item
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            Check airline policy
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <BriefcaseBusiness
                                        size={20}
                                        className="text-orange-500"
                                    />

                                    <div>
                                        <p className="text-sm font-semibold text-slate-800">
                                            Cabin Baggage
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            {getBaggageQuantity()}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <Luggage
                                        size={20}
                                        className="text-orange-500"
                                    />

                                    <div>
                                        <p className="text-sm font-semibold text-slate-800">
                                            Checked Baggage
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            {getBaggageQuantity()}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                                Baggage allowances depend on the selected fare
                                and airline. Please verify before booking.
                            </p>
                        </section>

                        {/* Traveler Information */}
                        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                            <div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                                        <UserRound size={20} />
                                    </div>

                                    <div>
                                        <h2 className="font-bold text-slate-900">
                                            Traveler Information
                                        </h2>

                                        <p className="text-xs text-slate-500">
                                            {travelers.length} traveler(s)
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowTravelerForm(!showTravelerForm)
                                    }
                                    className="flex items-center gap-1 text-xs font-semibold text-orange-600"
                                >
                                    <Pencil size={14} />
                                    {showTravelerForm ? "Hide" : "Edit"}
                                </button>
                            </div>

                            {showTravelerForm && (
                                <div className="space-y-6">
                                    {travelers.map((traveler, index) => (
                                        <div
                                            key={traveler.id}
                                            className="space-y-4"
                                        >
                                            <h3 className="text-sm font-bold text-slate-800">
                                                Traveler {index + 1}
                                            </h3>

                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                                <div>
                                                    <label className="mb-1.5 block text-xs font-medium text-slate-600">
                                                        Title *
                                                    </label>

                                                    <select
                                                        value={traveler.title}
                                                        onChange={(e) =>
                                                            updateTraveler(
                                                                traveler.id,
                                                                "title",
                                                                e.target.value
                                                            )
                                                        }
                                                        className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-orange-400"
                                                    >
                                                        <option>Mr</option>
                                                        <option>Mrs</option>
                                                        <option>Ms</option>
                                                        <option>Miss</option>
                                                    </select>
                                                </div>

                                                <div className="sm:col-span-2">
                                                    <label className="mb-1.5 block text-xs font-medium text-slate-600">
                                                        First Name *
                                                    </label>

                                                    <input
                                                        value={traveler.firstName}
                                                        onChange={(e) =>
                                                            updateTraveler(
                                                                traveler.id,
                                                                "firstName",
                                                                e.target.value
                                                            )
                                                        }
                                                        placeholder="First name as on passport"
                                                        className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-orange-400"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-1.5 block text-xs font-medium text-slate-600">
                                                        Middle Name
                                                    </label>

                                                    <input
                                                        value={traveler.middleName}
                                                        onChange={(e) =>
                                                            updateTraveler(
                                                                traveler.id,
                                                                "middleName",
                                                                e.target.value
                                                            )
                                                        }
                                                        placeholder="Middle name"
                                                        className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-orange-400"
                                                    />
                                                </div>

                                                <div className="sm:col-span-2">
                                                    <label className="mb-1.5 block text-xs font-medium text-slate-600">
                                                        Last Name *
                                                    </label>

                                                    <input
                                                        value={traveler.lastName}
                                                        onChange={(e) =>
                                                            updateTraveler(
                                                                traveler.id,
                                                                "lastName",
                                                                e.target.value
                                                            )
                                                        }
                                                        placeholder="Last name as on passport"
                                                        className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-orange-400"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-1.5 block text-xs font-medium text-slate-600">
                                                        Date of Birth *
                                                    </label>

                                                    <input
                                                        type="date"
                                                        max={today}
                                                        value={traveler.dob}
                                                        onChange={(e) =>
                                                            updateTraveler(
                                                                traveler.id,
                                                                "dob",
                                                                e.target.value
                                                            )
                                                        }
                                                        className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-orange-400"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-1.5 block text-xs font-medium text-slate-600">
                                                        Gender *
                                                    </label>

                                                    <select
                                                        value={traveler.gender}
                                                        onChange={(e) =>
                                                            updateTraveler(
                                                                traveler.id,
                                                                "gender",
                                                                e.target.value
                                                            )
                                                        }
                                                        className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-orange-400"
                                                    >
                                                        <option value="male">
                                                            Male
                                                        </option>
                                                        <option value="female">
                                                            Female
                                                        </option>
                                                    </select>
                                                </div>

                                                {index === 0 && (
                                                    <>
                                                        <div className="sm:col-span-2">
                                                            <label className="mb-1.5 block text-xs font-medium text-slate-600">
                                                                Contact Email *
                                                            </label>

                                                            <input
                                                                type="email"
                                                                value={traveler.email}
                                                                onChange={(e) =>
                                                                    updateTraveler(
                                                                        traveler.id,
                                                                        "email",
                                                                        e.target.value
                                                                    )
                                                                }
                                                                placeholder="you@example.com"
                                                                className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-orange-400"
                                                            />
                                                        </div>

                                                        <div className="sm:col-span-2">
                                                            <label className="mb-1.5 block text-xs font-medium text-slate-600">
                                                                Contact Phone *
                                                            </label>
                                                            <input
                                                                type="tel"
                                                                inputMode="numeric"
                                                                value={contactPhone}
                                                                onChange={(e) => {
                                                                    let value = e.target.value.replace(/[^\d+]/g, "");

                                                                    if (value.startsWith("+1")) {
                                                                        value = "+1" + value.slice(2).replace(/\D/g, "").slice(0, 10);
                                                                    } else {
                                                                        value = "+1" + value.replace(/\D/g, "").slice(0, 10);
                                                                    }

                                                                    setContactPhone(value);
                                                                }}
                                                                placeholder="+1 202 555 0123"
                                                                maxLength={12}
                                                                className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-orange-400"
                                                            />

                                                            <p className="mt-1 text-xs text-slate-500">
                                                                Enter a 10-digit US phone number with country code +1.
                                                            </p>
                                                        </div>
                                                    </>
                                                )}
                                            </div>

                                            {index !== travelers.length - 1 && (
                                                <div className="border-b border-slate-100" />
                                            )}
                                        </div>
                                    ))}

                                    <div className="rounded-xl bg-orange-50 p-3 text-xs text-slate-600">
                                        <Info
                                            size={15}
                                            className="mr-2 inline text-orange-500"
                                        />
                                        Enter passenger names exactly as they
                                        appear on the travel document.
                                    </div>
                                </div>
                            )}

                            {/* Frequent Flyer */}
                            <div className="mt-5">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowFrequentFlyer(!showFrequentFlyer)
                                    }
                                    className="flex w-full items-center justify-between rounded-xl bg-orange-50 px-4 py-3 text-xs font-bold text-slate-800"
                                >
                                    Frequent Flyer & Special Requests

                                    {showFrequentFlyer ? (
                                        <ChevronUp size={16} />
                                    ) : (
                                        <ChevronDown size={16} />
                                    )}
                                </button>

                                {showFrequentFlyer && (
                                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                                        <input
                                            placeholder="Frequent flyer number"
                                            className="h-11 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-orange-400"
                                        />

                                        <input
                                            placeholder="Special requests"
                                            className="h-11 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-orange-400"
                                        />
                                    </div>
                                )}
                            </div>
                        </section>
                    </div>

                    {/* Right Sidebar */}
                    <aside className="relative space-y-4 lg:top-24">
                        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                            <div className="bg-[#182f4d] px-5 py-5 text-white">
                                <h2 className="text-lg font-bold">
                                    Booking Summary
                                </h2>

                                <div className="mt-4 flex items-center gap-3">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
                                        <Plane size={26} />
                                    </div>

                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold">
                                            {getAirportCode(
                                                getJourneyOrigin(firstJourney || {})
                                            )}
                                            {" → "}
                                            {getAirportCode(
                                                getJourneyDestination(
                                                    journeys[journeys.length - 1] ||
                                                    {}
                                                )
                                            )}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-300">
                                            {firstSegment
                                                ? getCarrierName(
                                                    firstSegment,
                                                    firstJourney
                                                )
                                                : "Flight itinerary"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 p-5">
                                <div className="flex justify-between gap-3 text-sm">
                                    <span className="text-slate-600">
                                        Flight fare & fees
                                    </span>

                                    <span className="font-semibold text-slate-900">
                                        {currency
                                            ? formatPrice(fare, currency)
                                            : "Price unavailable"}
                                    </span>
                                </div>

                                <div className="border-t border-slate-200 pt-4">
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="font-bold text-slate-900">
                                            Total Price
                                        </span>

                                        <span className="text-xl font-extrabold text-slate-900">
                                            {currency
                                                ? formatPrice(total, currency)
                                                : "Price unavailable"}
                                        </span>
                                    </div>

                                    <p className="mt-1 text-right text-xs text-slate-500">
                                        For all travelers
                                    </p>
                                </div>

                                <div className="flex gap-3 rounded-xl bg-orange-50 p-3">
                                    <CircleCheck
                                        size={19}
                                        className="shrink-0 text-orange-500"
                                    />

                                    <p className="text-xs leading-5 text-slate-700">
                                        Review all passenger information before
                                        continuing.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleContinue}
                                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#E87536] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#e99b00]"
                                >
                                    Continue
                                    <ArrowRight size={17} />
                                </button>

                                <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                                    <LockKeyhole
                                        size={14}
                                        className="text-green-600"
                                    />
                                    Secure checkout
                                </div>
                            </div>
                        </section>

                        <div className="rounded-2xl border border-slate-200 bg-white p-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                                    <Headphones size={20} />
                                </div>

                                <div>
                                    <p className="text-sm font-bold text-slate-900">
                                        Need booking assistance?
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                        Contact our support team for help.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => router.back()}
                            className="flex w-full items-center justify-center gap-2 py-2 text-sm font-semibold text-slate-600 hover:text-orange-600"
                        >
                            <ArrowLeft size={16} />
                            Back to flight results
                        </button>
                    </aside>
                </div>
            </div>
        </main>
    );
}
