
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import FlightSearchBar from "../../components/FlightSearchBar";

import {
    ArrowRight,
    ArrowUpDown,
    BriefcaseBusiness,
    CalendarDays,
    Check,
    ChevronDown,
    ChevronUp,
    Luggage,
    Plane,
    PlaneTakeoff,
    RefreshCw,
    SlidersHorizontal,
    Users,
    X,
} from "lucide-react";

// ======================================
// TYPES
// ======================================

type TripType = "oneway" | "roundtrip" | "multicity";

type SearchSegment = {
    from: string;
    to: string;
    departure: Date | string | undefined;
};

type SearchData = {
    tripType: TripType;
    segments: SearchSegment[];
    returnDate?: Date | string;
    adults: number;
    children: number;
    infants: number;
    childAges?: number[];
    infantAges?: number[];
    travelClass: string;
};

type IgnavSegment = {
    marketing_carrier_code: string;
    flight_number: string;
    operating_carrier_name: string | null;
    departure_airport: string;
    departure_time_local: string;
    departure_timezone?: string;
    departure_time_utc?: string;
    arrival_airport: string;
    arrival_time_local: string;
    arrival_timezone?: string;
    arrival_time_utc?: string;
    duration_minutes: number;
    aircraft?: string | null;
};

type IgnavJourney = {
    carrier: string;
    duration_minutes: number;
    segments: IgnavSegment[];
};

type IgnavItinerary = {
    price: {
        amount: number;
        currency: string;
        status?: string;
    };
    outbound: IgnavJourney;
    inbound?: IgnavJourney | null;
    legs?: IgnavJourney[];
    cabin_class?: string;
    bags?: {
        carry_on?: number | null;
        checked?: number | null;
    };
    has_mixed_carriers?: boolean;
    ignav_id: string;
};

type TimeFilter = "any" | "morning" | "afternoon" | "evening";

type FilterSection =
    | "stops"
    | "airlines"
    | "departure"
    | "return"
    | "price"
    | "duration";

const TIME_OPTIONS: {
    label: string;
    value: TimeFilter;
    range: string;
}[] = [
        { label: "Any Time", value: "any", range: "" },
        { label: "Morning", value: "morning", range: "[6AM - 12PM]" },
        { label: "Afternoon", value: "afternoon", range: "[12PM - 6PM]" },
        { label: "Evening", value: "evening", range: "[6PM - 12AM]" },
    ];

const DURATION_OPTIONS = [
    { label: "< 3h", value: "under3" },
    { label: "3 - 6h", value: "3to6" },
    { label: "6 - 12h", value: "6to12" },
    { label: "> 12h", value: "over12" },
];

// ======================================
// DATE HELPERS
// ======================================

function formatDateForURL(date: Date | string | undefined) {
    if (!date) return "";

    if (date instanceof Date) {
        if (Number.isNaN(date.getTime())) return "";

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    return String(date).slice(0, 10);
}

function isValidDateString(date: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;

    const parsed = new Date(`${date}T00:00:00`);

    return (
        !Number.isNaN(parsed.getTime()) &&
        parsed.getFullYear() === Number(date.slice(0, 4)) &&
        parsed.getMonth() + 1 === Number(date.slice(5, 7)) &&
        parsed.getDate() === Number(date.slice(8, 10))
    );
}

// ======================================
// PARSE SEARCH PARAMETERS
// ======================================

function parseSearchParams(params: URLSearchParams): SearchData | null {
    try {
        const tripType = params.get("tripType");
        const segmentsParam = params.get("segments");

        if (
            !tripType ||
            !["oneway", "roundtrip", "multicity"].includes(tripType) ||
            !segmentsParam
        ) {
            return null;
        }

        const parsedSegments = JSON.parse(segmentsParam);

        if (!Array.isArray(parsedSegments) || !parsedSegments.length) {
            return null;
        }

        const segments: SearchSegment[] = parsedSegments.map(
            (segment: Record<string, unknown>) => ({
                from: String(segment.from || "").trim().toUpperCase(),
                to: String(segment.to || "").trim().toUpperCase(),
                departure: segment.departure
                    ? String(segment.departure).slice(0, 10)
                    : undefined,
            })
        );

        if (
            segments.some(
                (segment) =>
                    !segment.from ||
                    !segment.to ||
                    segment.from.length !== 3 ||
                    segment.to.length !== 3 ||
                    !segment.departure ||
                    !isValidDateString(String(segment.departure))
            )
        ) {
            return null;
        }

        if (
            (tripType === "oneway" || tripType === "roundtrip") &&
            segments.length !== 1
        ) {
            return null;
        }

        if (tripType === "multicity" && segments.length < 2) {
            return null;
        }

        const adults = Number(params.get("adults") || 1);
        const children = Number(params.get("children") || 0);
        const infants = Number(params.get("infants") || 0);

        if (
            !Number.isInteger(adults) ||
            !Number.isInteger(children) ||
            !Number.isInteger(infants) ||
            adults < 1 ||
            children < 0 ||
            infants < 0
        ) {
            return null;
        }

        const returnDate = params.get("returnDate") || undefined;

        if (
            tripType === "roundtrip" &&
            (!returnDate || !isValidDateString(returnDate))
        ) {
            return null;
        }

        let childAges: number[] = [];
        let infantAges: number[] = [];

        if (params.get("childAges")) {
            childAges = JSON.parse(params.get("childAges")!);

            if (
                !Array.isArray(childAges) ||
                childAges.length !== children ||
                childAges.some(
                    (age: number) =>
                        !Number.isInteger(age) || age < 2 || age > 17
                )
            ) {
                return null;
            }
        }

        if (params.get("infantAges")) {
            infantAges = JSON.parse(params.get("infantAges")!);

            if (
                !Array.isArray(infantAges) ||
                infantAges.length !== infants ||
                infantAges.some(
                    (age: number) =>
                        !Number.isInteger(age) || age < 0 || age > 1
                )
            ) {
                return null;
            }
        }

        return {
            tripType: tripType as TripType,
            segments,
            returnDate,
            adults,
            children,
            infants,
            childAges,
            infantAges,
            travelClass: params.get("travelClass") || "Economy",
        };
    } catch {
        return null;
    }
}

// ======================================
// BUILD SEARCH URL
// ======================================

function buildSearchURL(data: SearchData) {
    const params = new URLSearchParams();

    params.set("tripType", data.tripType);
    params.set("adults", String(data.adults));
    params.set("children", String(data.children));
    params.set("infants", String(data.infants));
    params.set("travelClass", data.travelClass || "Economy");

    params.set(
        "segments",
        JSON.stringify(
            data.segments.map((segment) => ({
                from: segment.from.toUpperCase(),
                to: segment.to.toUpperCase(),
                departure: formatDateForURL(segment.departure),
            }))
        )
    );

    if (data.tripType === "roundtrip" && data.returnDate) {
        params.set("returnDate", formatDateForURL(data.returnDate));
    }

    if (data.childAges?.length) {
        params.set("childAges", JSON.stringify(data.childAges));
    }

    if (data.infantAges?.length) {
        params.set("infantAges", JSON.stringify(data.infantAges));
    }

    return `/search-results?${params.toString()}`;
}

// ======================================
// FORMAT HELPERS
// ======================================

function formatTime(date: string) {
    const match = date.match(/T(\d{2}):(\d{2})/);

    if (!match) return "--";

    const hours = Number(match[1]);
    const minutes = match[2];
    const period = hours >= 12 ? "PM" : "AM";
    const formattedHours = hours % 12 || 12;

    return `${String(formattedHours).padStart(2, "0")}:${minutes} ${period}`;
}

function formatDate(date: string) {
    const datePart = date.slice(0, 10);

    const [year, month, day] = datePart.split("-").map(Number);

    if (!year || !month || !day) return "";

    return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function formatDuration(minutes: number) {
    if (!Number.isFinite(minutes) || minutes < 0) return "--";

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    return `${hours > 0 ? `${hours}h ` : ""}${remainingMinutes > 0 ? `${remainingMinutes}m` : ""}`.trim() ||
        "0m";
}

function getJourneyDuration(journey: IgnavJourney) {
    return Number(journey.duration_minutes) || 0;
}

function getJourneyStops(journey: IgnavJourney) {
    return Math.max(0, (journey.segments?.length || 0) - 1);
}

function getJourneys(offer: IgnavItinerary): IgnavJourney[] {
    if (offer.legs?.length) {
        return offer.legs;
    }

    return [offer.outbound, ...(offer.inbound ? [offer.inbound] : [])].filter(
        Boolean
    ) as IgnavJourney[];
}

function getOfferDuration(offer: IgnavItinerary) {
    return getJourneys(offer).reduce(
        (total, journey) => total + getJourneyDuration(journey),
        0
    );
}

function getOfferStops(offer: IgnavItinerary) {
    return Math.max(
        0,
        ...getJourneys(offer).map((journey) => getJourneyStops(journey))
    );
}

function getBaggageText(offer: IgnavItinerary, type: "checked" | "carry_on") {
    const quantity = offer.bags?.[type];

    if (quantity === null || quantity === undefined) {
        return "Not specified";
    }

    return `${quantity} ${quantity === 1 ? "piece" : "pieces"}`;
}

function formatPrice(amount: string | number, currency: string) {
    try {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency,
            maximumFractionDigits: 0,
        }).format(Number(amount));
    } catch {
        return `${currency} ${amount}`;
    }
}

function getTimeFilter(date?: string): TimeFilter {
    if (!date) return "any";

    const match = date.match(/T(\d{2}):/);
    if (!match) return "any";

    const hour = Number(match[1]);

    if (hour >= 6 && hour < 12) return "morning";
    if (hour >= 12 && hour < 18) return "afternoon";
    if (hour >= 18 && hour < 24) return "evening";

    return "any";
}

function matchesTimeFilter(date: string | undefined, filter: TimeFilter) {
    if (filter === "any") return true;
    if (!date) return false;

    return getTimeFilter(date) === filter;
}

function getDurationFilter(minutes: number, filter: string) {
    if (filter === "under3") return minutes < 180;
    if (filter === "3to6") return minutes >= 180 && minutes < 360;
    if (filter === "6to12") return minutes >= 360 && minutes < 720;
    if (filter === "over12") return minutes >= 720;

    return true;
}

function getAirlineDetails(offer: IgnavItinerary) {
    const firstSegment = offer.outbound?.segments?.[0];

    return {
        name:
            offer.outbound?.carrier ||
            firstSegment?.operating_carrier_name ||
            "Unknown Airline",
        code: firstSegment?.marketing_carrier_code || "",
    };
}

function getOfferAirlines(offer: IgnavItinerary) {
    const airlines = new Set<string>();

    getJourneys(offer).forEach((journey) => {
        if (journey.carrier) airlines.add(journey.carrier);

        journey.segments.forEach((segment) => {
            if (segment.operating_carrier_name) {
                airlines.add(segment.operating_carrier_name);
            }
        });
    });

    return airlines;
}

function getCheapestPriceForStops(
    offers: IgnavItinerary[],
    stops: number
) {
    const matchingOffers = offers.filter(
        (offer) => getOfferStops(offer) === stops
    );

    if (!matchingOffers.length) return null;

    return Math.min(
        ...matchingOffers.map((offer) => Number(offer.price.amount))
    );
}

function getAirlineLogo(code: string) {
    if (!code) return "";

    return `https://images.kiwi.com/airlines/64/${code}.png`;
}

// ======================================
// FLIGHT JOURNEY
// ======================================


function FlightJourney({
    journey,
    title,
}: {
    journey: IgnavJourney;
    title: string;
}) {
    const firstSegment = journey.segments[0];
    const lastSegment = journey.segments[journey.segments.length - 1];

    if (!firstSegment || !lastSegment) return null;

    const stops = getJourneyStops(journey);

    return (
        <div className="py-5">
            {/* JOURNEY HEADER */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h4 className="text-sm font-bold text-slate-900 sm:text-base">
                        {title}
                    </h4>

                    <p className="mt-1 text-xs text-slate-500">
                        {formatDate(firstSegment.departure_time_local)}
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <span className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
                        {formatDuration(getJourneyDuration(journey))}
                    </span>

                    <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${stops === 0
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-orange-50 text-[#E87536]"
                            }`}
                    >
                        {stops === 0
                            ? "Non-stop"
                            : `${stops} ${stops === 1 ? "Stop" : "Stops"}`}
                    </span>
                </div>
            </div>

            {/* FLIGHT SEGMENT CARDS */}
            <div className="space-y-3">
                {journey.segments.map((segment, index) => {
                    const airline =
                        segment.operating_carrier_name ||
                        journey.carrier ||
                        "Airline";

                    return (
                        <div key={`${segment.flight_number}-${index}`}>
                            {/* CONNECTION INDICATOR */}
                            {index > 0 && (
                                <div className="flex items-center gap-3 py-2 pl-4">
                                    <div className="h-7 border-l-2 border-dashed border-orange-300" />

                                    <span className="rounded-full bg-orange-50 px-3 py-1 text-[11px] font-semibold text-[#E87536]">
                                        Connection at{" "}
                                        {segment.departure_airport}
                                    </span>
                                </div>
                            )}

                            {/* SEGMENT CARD */}
                            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-orange-200 hover:shadow-sm">
                                {/* AIRLINE HEADER */}
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-white px-4 py-3">
                                    <div className="flex items-center gap-2">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50">
                                            <PlaneTakeoff
                                                size={17}
                                                className="text-[#E87536]"
                                            />
                                        </div>

                                        <div>
                                            <p className="text-xs font-bold text-slate-800">
                                                {airline}
                                            </p>

                                            <p className="mt-0.5 text-[11px] text-slate-500">
                                                {segment.marketing_carrier_code}{" "}
                                                {segment.flight_number}
                                            </p>
                                        </div>
                                    </div>

                                    <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[10px] font-medium text-slate-600">
                                        Segment {index + 1}
                                    </span>
                                </div>

                                {/* ROUTE INFORMATION */}
                                <div className="grid grid-cols-[1fr_1fr_1fr] items-center gap-2 px-4 py-5 sm:px-5">
                                    {/* DEPARTURE */}
                                    <div className="min-w-0">
                                        <p className="text-xl font-bold text-slate-900 sm:text-2xl">
                                            {formatTime(
                                                segment.departure_time_local
                                            )}
                                        </p>

                                        <p className="mt-1 text-base font-bold text-slate-800">
                                            {segment.departure_airport}
                                        </p>

                                        <p className="mt-1 text-[10px] text-slate-500">
                                            Departure
                                        </p>
                                    </div>

                                    {/* DURATION */}
                                    <div className="flex w-full flex-col items-center px-1 gap-3 ">
                                        <span className="whitespace-nowrap text-[11px] font-medium text-slate-500">
                                            {formatDuration(
                                                segment.duration_minutes
                                            )}
                                        </span>

                                        <div className="relative my-2 flex   w-full items-center">
                                            <div className="h-px w-full bg-slate-300" />

                                            <div className="absolute left-1/2 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full border border-slate-200 bg-white">
                                                <Plane
                                                    size={18}
                                                    className="text-[#E87536]"
                                                />
                                            </div>
                                        </div>

                                        <span className="whitespace-nowrap text-[10px] text-slate-400">
                                            Direct segment
                                        </span>
                                    </div>

                                    {/* ARRIVAL */}
                                    <div className="min-w-0 text-right">
                                        <p className="text-xl font-bold text-slate-900 sm:text-2xl">
                                            {formatTime(
                                                segment.arrival_time_local
                                            )}
                                        </p>

                                        <p className="mt-1 text-base font-bold text-slate-800">
                                            {segment.arrival_airport}
                                        </p>

                                        <p className="mt-1 text-[10px] text-slate-500">
                                            Arrival
                                        </p>
                                    </div>
                                </div>

                                {/* AIRCRAFT INFORMATION */}
                                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 bg-slate-50 px-4 py-3 sm:px-5">
                                    <div className="flex items-center gap-2 text-[11px] text-slate-600">
                                        <Plane
                                            size={13}
                                            className="text-slate-400"
                                        />
                                        <span>
                                            Aircraft:{" "}
                                            <span className="font-medium text-slate-800">
                                                {segment.aircraft || "Not specified"}
                                            </span>
                                        </span>
                                    </div>

                                    <div className="text-[11px] text-slate-600">
                                        Flight:{" "}
                                        <span className="font-medium text-slate-800">
                                            {segment.marketing_carrier_code}{" "}
                                            {segment.flight_number}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* JOURNEY SUMMARY */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E87536] bg-white px-4 py-3">                <span className="text-xs text-slate-500">
                Total journey
            </span>

                <span className="text-xs font-bold text-slate-800">
                    {firstSegment.departure_airport}{" "}
                    → {lastSegment.arrival_airport}
                    <span className="mx-2 text-slate-300">|</span>
                    {formatDuration(getJourneyDuration(journey))}
                </span>
            </div>
        </div>
    );
}


// ======================================
// MAIN SEARCH RESULTS PAGE
// ======================================

export default function SearchResultsPage() {
    const router = useRouter();

    const [offers, setOffers] = useState<IgnavItinerary[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedOffer, setSelectedOffer] = useState<string | null>(null);
    const [expandedOffer, setExpandedOffer] = useState<string | null>(null);

    // FILTER STATES

    const [stopFilters, setStopFilters] = useState<string[]>([]);
    const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);
    const [departureTime, setDepartureTime] = useState<TimeFilter>("any");
    const [returnTime, setReturnTime] = useState<TimeFilter>("any");
    const [durationFilters, setDurationFilters] = useState<string[]>([]);
    const [priceRange, setPriceRange] = useState<[number, number]>([
        100,
        1000000,
    ]);

    const [showAllAirlines, setShowAllAirlines] = useState(false);
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

    const [openSections, setOpenSections] = useState<
        Record<FilterSection, boolean>
    >({
        stops: true,
        airlines: true,
        departure: true,
        return: true,
        price: true,
        duration: true,
    });

    const [sortBy, setSortBy] = useState("price");
    const [searchData, setSearchData] = useState<SearchData | null>(null);

    // ======================================
    // PRICE LIMITS
    // ======================================

    const priceLimits = useMemo(() => {
        if (!offers.length) {
            return { min: 100, max: 1000000 };
        }

        const prices = offers
            .map((offer) => Number(offer.price?.amount))
            .filter((price) => Number.isFinite(price) && price >= 0);

        if (!prices.length) {
            return { min: 100, max: 1000000 };
        }

        const min = Math.floor(Math.min(...prices));
        const max = Math.ceil(Math.max(...prices));

        return {
            min,
            max: Math.max(max, min + 1),
        };
    }, [offers]);

    const currency = offers[0]?.price?.currency || "USD";

    // ======================================
    // AIRLINE OPTIONS
    // ======================================

    const airlineOptions = useMemo(() => {
        const airlineMap = new Map<string, string>();

        offers.forEach((offer) => {
            getOfferAirlines(offer).forEach((name) => {
                airlineMap.set(name, name);
            });
        });

        return Array.from(airlineMap.values()).sort((a, b) =>
            a.localeCompare(b)
        );
    }, [offers]);

    // ======================================
    // FILTER HELPERS
    // ======================================

    const toggleSection = (section: FilterSection) => {
        setOpenSections((previous) => ({
            ...previous,
            [section]: !previous[section],
        }));
    };

    const toggleStopFilter = (value: string) => {
        setStopFilters((previous) =>
            previous.includes(value)
                ? previous.filter((item) => item !== value)
                : [...previous, value]
        );
    };

    const toggleAirline = (value: string) => {
        setSelectedAirlines((previous) =>
            previous.includes(value)
                ? previous.filter((item) => item !== value)
                : [...previous, value]
        );
    };

    const toggleDuration = (value: string) => {
        setDurationFilters((previous) =>
            previous.includes(value)
                ? previous.filter((item) => item !== value)
                : [...previous, value]
        );
    };

    // ======================================
    // RESET FILTERS
    // ======================================

    const resetFilters = () => {
        setStopFilters([]);
        setSelectedAirlines([]);
        setDepartureTime("any");
        setReturnTime("any");
        setDurationFilters([]);
        setPriceRange([priceLimits.min, priceLimits.max]);
        setSortBy("price");
    };

    // ======================================
    // ACTIVE FILTER COUNT
    // ======================================

    const activeFilterCount =
        stopFilters.length +
        selectedAirlines.length +
        (departureTime !== "any" ? 1 : 0) +
        (returnTime !== "any" ? 1 : 0) +
        durationFilters.length;

    // ======================================
    // FETCH FLIGHTS
    // ======================================

    const fetchFlights = useCallback(async (data: SearchData) => {
        setLoading(true);
        setError("");

        setOffers([]);
        setExpandedOffer(null);
        setSelectedOffer(null);

        setStopFilters([]);
        setSelectedAirlines([]);
        setDepartureTime("any");
        setReturnTime("any");
        setDurationFilters([]);
        setSortBy("price");
        setShowAllAirlines(false);
        setPriceRange([100, 1000000]);

        try {
            const requestBody = buildIgnavRequest(data);

            const response = await fetch("/api/flights/search", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(requestBody),
                cache: "no-store",
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.error || "Unable to find flights."
                );
            }

            const fetchedOffers: IgnavItinerary[] = Array.isArray(
                result.itineraries
            )
                ? result.itineraries.filter(
                    (item: IgnavItinerary) =>
                        item &&
                        item.ignav_id &&
                        item.outbound?.segments?.length &&
                        Number.isFinite(Number(item.price?.amount))
                )
                : [];

   
            setOffers(fetchedOffers);

            if (!fetchedOffers.length) {
                setError(
                    "No flights were found for your search. Try different dates or airports."
                );
                return false;
            }

            const prices = fetchedOffers
                .map((offer) => Number(offer.price.amount))
                .filter((price) => Number.isFinite(price) && price >= 0);

            if (prices.length) {
                const minPrice = Math.floor(Math.min(...prices));
                const maxPrice = Math.ceil(Math.max(...prices));

                setPriceRange([
                    minPrice,
                    Math.max(maxPrice, minPrice + 1),
                ]);
            }

            return true;
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong while searching flights."
            );

            return false;
        } finally {
            setLoading(false);
        }
    }, []);

    // ======================================
    // BUILD IGNAV REQUEST
    // ======================================

    function buildIgnavRequest(data: SearchData) {
        const cabinClassMap: Record<string, string> = {
            economy: "economy",
            "premium economy": "premium_economy",
            premium_economy: "premium_economy",
            business: "business",
            first: "first",
        };

        const commonPayload = {
            adults: Number(data.adults || 1),
            children: Number(data.children || 0),
            infantsInSeat: 0,
            infantsOnLap: Number(data.infants || 0),
            cabinClass:
                cabinClassMap[data.travelClass.trim().toLowerCase()] ||
                "economy",
        };

        if (data.tripType === "multicity") {
            return {
                tripType: "multicity",
                ...commonPayload,
                legs: data.segments.map((segment) => ({
                    origin: segment.from.trim().toUpperCase(),
                    destination: segment.to.trim().toUpperCase(),
                    departure_date: formatDateForURL(segment.departure),
                })),
            };
        }

        const segment = data.segments[0];

        return {
            tripType: data.tripType,
            ...commonPayload,
            origin: segment.from.trim().toUpperCase(),
            destination: segment.to.trim().toUpperCase(),
            departureDate: formatDateForURL(segment.departure),
            ...(data.tripType === "roundtrip"
                ? {
                    returnDate: formatDateForURL(data.returnDate),
                }
                : {}),
        };
    }

    // ======================================
    // INITIAL SEARCH
    // ======================================

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const parsedData = parseSearchParams(params);

        if (!parsedData) {
            setError(
                "Your search details were not found or are invalid. Please search again."
            );
            setLoading(false);
            return;
        }

        setSearchData(parsedData);

        sessionStorage.setItem(
            "flightSearchData",
            JSON.stringify(parsedData)
        );

        void fetchFlights(parsedData);
    }, [fetchFlights]);

    // ======================================
    // SEARCH BAR SUBMISSION
    // ======================================

    const handleSearch = useCallback(
        (data: SearchData) => {
            if (!data.segments?.length) {
                setError("Please select your departure and destination.");
                return;
            }

            const validSegments = data.segments.every(
                (segment) =>
                    segment.from &&
                    segment.to &&
                    segment.departure &&
                    formatDateForURL(segment.departure)
            );

            if (!validSegments) {
                setError("Please complete all flight segments and dates.");
                return;
            }

            if (data.tripType === "roundtrip" && !data.returnDate) {
                setError("Please select your return date.");
                return;
            }

            const normalizedData: SearchData = {
                ...data,
                adults: Number(data.adults || 1),
                children: Number(data.children || 0),
                infants: Number(data.infants || 0),
                childAges: data.childAges || [],
                infantAges: data.infantAges || [],
                travelClass: data.travelClass || "Economy",
            };

            const searchURL = buildSearchURL(normalizedData);

            setSearchData(normalizedData);

            sessionStorage.setItem(
                "flightSearchData",
                JSON.stringify(normalizedData)
            );

            router.replace(searchURL);
            void fetchFlights(normalizedData);
        },
        [fetchFlights, router]
    );

    // ======================================
    // SELECT FLIGHT
    // ======================================

    const handleSelectFlight = (offer: IgnavItinerary) => {
        if (!searchData) {
            setError("Search details are missing. Please search again.");
            return;
        }

        setSelectedOffer(offer.ignav_id);

        sessionStorage.setItem(
            "selectedFlightOffer",
            JSON.stringify(offer)
        );

        sessionStorage.setItem(
            "flightSearchData",
            JSON.stringify(searchData)
        );

        router.push("/review-booking");
    };

    // ======================================
    // FILTER AND SORT
    // ======================================

    const filteredOffers = useMemo(() => {
        let result = [...offers];

        if (stopFilters.length > 0) {
            result = result.filter((offer) => {
                const stops = getOfferStops(offer);

                return (
                    (stopFilters.includes("nonstop") && stops === 0) ||
                    (stopFilters.includes("1stop") && stops === 1) ||
                    (stopFilters.includes("2plus") && stops >= 2)
                );
            });
        }

        if (selectedAirlines.length > 0) {
            result = result.filter((offer) => {
                const offerAirlines = getOfferAirlines(offer);

                return selectedAirlines.some((airline) =>
                    offerAirlines.has(airline)
                );
            });
        }

        if (departureTime !== "any") {
            result = result.filter((offer) => {
                const departure =
                    offer.outbound?.segments?.[0]?.departure_time_local;

                return matchesTimeFilter(departure, departureTime);
            });
        }

        if (returnTime !== "any") {
            result = result.filter((offer) => {
                const departure =
                    offer.inbound?.segments?.[0]?.departure_time_local;

                return matchesTimeFilter(departure, returnTime);
            });
        }

        result = result.filter((offer) => {
            const price = Number(offer.price.amount);

            return price >= priceRange[0] && price <= priceRange[1];
        });

        if (durationFilters.length > 0) {
            result = result.filter((offer) => {
                const duration = getOfferDuration(offer);

                return durationFilters.some((filter) =>
                    getDurationFilter(duration, filter)
                );
            });
        }

        if (sortBy === "price") {
            result.sort(
                (a, b) =>
                    Number(a.price.amount) - Number(b.price.amount)
            );
        }

        if (sortBy === "duration") {
            result.sort(
                (a, b) => getOfferDuration(a) - getOfferDuration(b)
            );
        }

        return result;
    }, [
        offers,
        stopFilters,
        selectedAirlines,
        departureTime,
        returnTime,
        priceRange,
        durationFilters,
        sortBy,
    ]);

    // ======================================
    // PRICE SLIDER
    // ======================================

    const priceDifference = Math.max(
        priceLimits.max - priceLimits.min,
        1
    );

    const minimumPercent =
        ((priceRange[0] - priceLimits.min) / priceDifference) * 100;

    const maximumPercent =
        ((priceRange[1] - priceLimits.min) / priceDifference) * 100;

    const handleMinimumPrice = (value: number) => {
        setPriceRange(([_, max]) => [
            Math.min(Math.max(value, priceLimits.min), max),
            max,
        ]);
    };

    const handleMaximumPrice = (value: number) => {
        setPriceRange(([min]) => [
            min,
            Math.max(Math.min(value, priceLimits.max), min),
        ]);
    };

    // ======================================
    // FILTER HEADING
    // ======================================

    const FilterHeading = ({
        title,
        section,
    }: {
        title: string;
        section: FilterSection;
    }) => (
        <button
            type="button"
            onClick={() => toggleSection(section)}
            className="flex w-full items-center justify-between py-0.5 text-left"
        >
            <span className="text-[13px] font-semibold text-slate-800">
                {title}
            </span>

            {openSections[section] ? (
                <ChevronUp size={16} className="text-slate-700" />
            ) : (
                <ChevronDown size={16} className="text-slate-700" />
            )}
        </button>
    );

    // ======================================
    // RENDER
    // ======================================

    return (
        <main className="min-h-screen bg-[#f8fafc] pb-16">

            {/* PAGE HEADER */}

            <div className="bg-[#102B46] px-4 py-6 text-white sm:py-8">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-2 flex items-center gap-2 text-sm text-slate-300">
                        <Plane size={16} />
                        Flight Search Results
                    </div>

                    <h1 className="text-xl font-bold sm:text-3xl">
                        Find Your Perfect Flight
                    </h1>

                    {searchData && (
                        <div className="mt-4 flex flex-wrap gap-2 sm:mt-5 sm:gap-3">
                            <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs sm:px-4 sm:text-sm">
                                <Plane size={15} />
                                {searchData.segments[0]?.from}
                                {" → "}
                                {searchData.segments[0]?.to}
                            </div>

                            <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs sm:px-4 sm:text-sm">
                                <CalendarDays size={15} />
                                {searchData.segments[0]?.departure
                                    ? formatDate(
                                        formatDateForURL(
                                            searchData.segments[0].departure
                                        ) + "T00:00:00"
                                    )
                                    : "Departure"}
                            </div>

                            <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs sm:px-4 sm:text-sm">
                                <Users size={15} />
                                {searchData.adults +
                                    searchData.children +
                                    searchData.infants}
                                {" Passengers"}
                            </div>

                            {searchData.tripType === "roundtrip" && (
                                <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs sm:px-4 sm:text-sm">
                                    Return:{" "}
                                    {searchData.returnDate
                                        ? formatDate(
                                            formatDateForURL(
                                                searchData.returnDate
                                            ) + "T00:00:00"
                                        )
                                        : ""}
                                </div>
                            )}

                            {searchData.tripType === "multicity" && (
                                <div className="rounded-lg bg-white/10 px-3 py-2 text-xs sm:px-4 sm:text-sm">
                                    {searchData.segments.length} Flights
                                </div>
                            )}

                            <div className="rounded-lg bg-white/10 px-3 py-2 text-xs sm:px-4 sm:text-sm">
                                {searchData.travelClass}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* SEARCH BAR */}

            <div className="mx-auto -mt-1 hidden max-w-7xl px-3 pt-4 sm:px-4 sm:pt-5 md:flex">
                <FlightSearchBar
                    key={JSON.stringify(searchData)}
                    initialData={searchData || undefined}
                    onSearch={handleSearch}
                />
            </div>

            {/* MAIN CONTENT */}

            <div className="mx-auto grid w-full  max-w-7xl grid-cols-1 items-start gap-4 px-3 py-5 sm:gap-6 sm:px-4 sm:py-8 lg:grid-cols-[250px_minmax(0,1fr)]">

                {/* MOBILE BACKDROP */}

                {mobileFiltersOpen && (
                    <button
                        type="button"
                        aria-label="Close filters"
                        onClick={() => setMobileFiltersOpen(false)}
                        className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[2px] lg:hidden"
                    />
                )}

                {/* FILTER SIDEBAR */}

                <aside
                    className={`
        h-fit self-start border border-slate-200 bg-white px-4 py-4 shadow-sm
        lg:sticky lg:top-6 lg:block lg:w-full lg:rounded-2xl
        ${mobileFiltersOpen
                            ? "fixed inset-y-0 left-0 z-50 block h-dvh w-[min(88vw,360px)]   overflow-y-auto overscroll-contain rounded-none rounded-r-2xl border-y-0 border-l-0"
                            : "hidden"
                        }   
    `}
                >
                    <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 lg:hidden">
                        <div>
                            <h2 className="text-base font-bold text-slate-900">
                                Filters
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Refine your flight search
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setMobileFiltersOpen(false)}
                            aria-label="Close filters"
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    <div className="mb-3 hidden items-center justify-between lg:flex">
                        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                            <SlidersHorizontal size={16} />
                            Filters
                        </h2>

                        <button
                            type="button"
                            onClick={resetFilters}
                            className="text-xs font-semibold text-[#E87536] hover:text-[#d96529]"
                        >
                            Reset
                        </button>
                    </div>

                    {/* STOPS */}

                    <div className="border-b border-slate-200 py-3">
                        <FilterHeading title="Stops" section="stops" />

                        {openSections.stops && (
                            <div className="mt-2 space-y-2">
                                {[
                                    {
                                        label: "Non Stop",
                                        value: "nonstop",
                                        stops: 0,
                                    },
                                    {
                                        label: "1 Stop",
                                        value: "1stop",
                                        stops: 1,
                                    },
                                    {
                                        label: "2+ Stops",
                                        value: "2plus",
                                        stops: 2,
                                    },
                                ].map((option) => {
                                    const cheapest =
                                        option.stops === 2
                                            ? (() => {
                                                const matching = offers.filter(
                                                    (offer) =>
                                                        getOfferStops(offer) >= 2
                                                );

                                                return matching.length
                                                    ? Math.min(
                                                        ...matching.map(
                                                            (offer) =>
                                                                Number(
                                                                    offer.price.amount
                                                                )
                                                        )
                                                    )
                                                    : null;
                                            })()
                                            : getCheapestPriceForStops(
                                                offers,
                                                option.stops
                                            );

                                    return (
                                        <label
                                            key={option.value}
                                            className="flex cursor-pointer items-center gap-2 text-xs text-slate-600"
                                        >
                                            <input
                                                type="checkbox"
                                                checked={stopFilters.includes(
                                                    option.value
                                                )}
                                                onChange={() =>
                                                    toggleStopFilter(
                                                        option.value
                                                    )
                                                }
                                                className="h-3.5 w-3.5 shrink-0 accent-[#E87536]"
                                            />

                                            <span className="flex-1">
                                                {option.label}
                                            </span>

                                            <span className="text-[11px] text-slate-500">
                                                {cheapest !== null
                                                    ? formatPrice(
                                                        cheapest,
                                                        currency
                                                    )
                                                    : "—"}
                                            </span>
                                        </label>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* AIRLINES */}

                    <div className="border-b border-slate-200 py-3">
                        <FilterHeading
                            title="Airlines"
                            section="airlines"
                        />

                        {openSections.airlines && (
                            <>
                                <div className="mt-2 space-y-2">
                                    {airlineOptions
                                        .slice(
                                            0,
                                            showAllAirlines
                                                ? airlineOptions.length
                                                : 4
                                        )
                                        .map((airline) => (
                                            <label
                                                key={airline}
                                                className="flex cursor-pointer items-center gap-2 text-xs text-slate-600"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={selectedAirlines.includes(
                                                        airline
                                                    )}
                                                    onChange={() =>
                                                        toggleAirline(airline)
                                                    }
                                                    className="h-3.5 w-3.5 shrink-0 accent-[#E87536]"
                                                />

                                                <span className="truncate">
                                                    {airline}
                                                </span>
                                            </label>
                                        ))}
                                </div>

                                {airlineOptions.length > 4 && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowAllAirlines(!showAllAirlines)
                                        }
                                        className="mt-2 text-xs font-medium text-slate-600 hover:text-[#E87536]"
                                    >
                                        {showAllAirlines
                                            ? "− Show Less"
                                            : "+ Show More"}
                                    </button>
                                )}

                                {!airlineOptions.length && (
                                    <p className="mt-2 text-xs text-slate-400">
                                        Airlines will appear here.
                                    </p>
                                )}
                            </>
                        )}
                    </div>

                    {/* DEPARTURE TIME */}

                    <div className="border-b border-slate-200 py-3">
                        <FilterHeading
                            title="Departure Time"
                            section="departure"
                        />

                        {openSections.departure && (
                            <div className="mt-2 space-y-2">
                                {TIME_OPTIONS.map((option) => (
                                    <label
                                        key={option.value}
                                        className="flex cursor-pointer items-center gap-2 text-xs text-slate-600"
                                    >
                                        <input
                                            type="radio"
                                            name="departureTime"
                                            checked={
                                                departureTime === option.value
                                            }
                                            onChange={() =>
                                                setDepartureTime(option.value)
                                            }
                                            className="h-3.5 w-3.5 shrink-0 accent-[#E87536]"
                                        />

                                        <span>
                                            {option.label}
                                            {option.range && (
                                                <span className="ml-1 text-slate-400">
                                                    {option.range}
                                                </span>
                                            )}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* RETURN TIME */}

                    <div className="border-b border-slate-200 py-3">
                        <FilterHeading
                            title="Return Time"
                            section="return"
                        />

                        {openSections.return && (
                            <div className="mt-2 space-y-2">
                                {TIME_OPTIONS.map((option) => (
                                    <label
                                        key={option.value}
                                        className="flex cursor-pointer items-center gap-2 text-xs text-slate-600"
                                    >
                                        <input
                                            type="radio"
                                            name="returnTime"
                                            checked={
                                                returnTime === option.value
                                            }
                                            onChange={() =>
                                                setReturnTime(option.value)
                                            }
                                            className="h-3.5 w-3.5 shrink-0 accent-[#E87536]"
                                        />

                                        <span>
                                            {option.label}
                                            {option.range && (
                                                <span className="ml-1 text-slate-400">
                                                    {option.range}
                                                </span>
                                            )}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* PRICE RANGE */}

                    <div className="border-b border-slate-200   py-3">
                        <FilterHeading
                            title="Price Range"
                            section="price"
                        />

                        {openSections.price && (
                            <div className="mt-4">
                                <div className="relative h-6">
                                    <div className="absolute left-0 right-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-slate-200" />

                                    <div
                                        className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#E87536]"
                                        style={{
                                            left: `${Math.max(0, Math.min(100, minimumPercent))}%`,
                                            width: `${Math.max(
                                                0,
                                                Math.min(100, maximumPercent) -
                                                Math.max(0, Math.min(100, minimumPercent))
                                            )}%`,
                                        }}
                                    />

                                    <input
                                        type="range"
                                        min={priceLimits.min}
                                        max={priceLimits.max}
                                        value={Math.min(
                                            priceRange[0],
                                            priceLimits.max
                                        )}
                                        onChange={(e) =>
                                            handleMinimumPrice(
                                                Number(e.target.value)
                                            )
                                        }
                                        disabled={!offers.length}
                                        className="price-range-input z-30"
                                    />

                                    <input
                                        type="range"
                                        min={priceLimits.min}
                                        max={priceLimits.max}
                                        value={Math.max(
                                            priceRange[0],
                                            Math.min(
                                                priceRange[1],
                                                priceLimits.max
                                            )
                                        )}
                                        onChange={(e) =>
                                            handleMaximumPrice(
                                                Number(e.target.value)
                                            )
                                        }
                                        disabled={!offers.length}
                                        className="price-range-input z-20"
                                    />
                                </div>

                                <div className="mt-3 flex items-center justify-between gap-2 text-[11px] font-medium text-slate-600">
                                    <span className="truncate">
                                        {formatPrice(priceRange[0], currency)}
                                    </span>
                                    <span className="truncate">
                                        {formatPrice(priceRange[1], currency)}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* DURATION */}

                    <div className="py-3">
                        <FilterHeading
                            title="Duration"
                            section="duration"
                        />

                        {openSections.duration && (
                            <div className="mt-2 space-y-2">
                                {DURATION_OPTIONS.map((option) => (
                                    <label
                                        key={option.value}
                                        className="flex cursor-pointer items-center gap-2 text-xs text-slate-600"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={durationFilters.includes(
                                                option.value
                                            )}
                                            onChange={() =>
                                                toggleDuration(option.value)
                                            }
                                            className="h-3.5 w-3.5 shrink-0 accent-[#E87536]"
                                        />
                                        {option.label}
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* MOBILE FILTER ACTIONS */}

                    <div className="sticky bottom-0 -mx-4 mt-5 border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="flex-1 rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                            >
                                Reset
                            </button>

                            <button
                                type="button"
                                onClick={() => setMobileFiltersOpen(false)}
                                className="flex-[1.5] rounded-lg bg-[#E87536] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#d96529]"
                            >
                                Apply Filters
                            </button>
                        </div>
                    </div>
                </aside>

                {/* FLIGHT RESULTS */}

                <section className="min-w-0 w-full">

                    {/* RESULTS HEADER */}

                    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                                Available Flights
                            </h2>

                            <p className="mt-1 text-xs text-slate-500">
                                {loading
                                    ? "Searching available flights..."
                                    : `Showing ${filteredOffers.length} flights`}
                            </p>
                        </div>

                        <div className="flex w-full items-center gap-2 sm:w-auto">

                            {/* MOBILE FILTER BUTTON */}

                            <button
                                type="button"
                                onClick={() => setMobileFiltersOpen(true)}
                                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-[#E87536] hover:text-[#E87536] lg:hidden"
                            >
                                <SlidersHorizontal size={15} />
                                Filters

                                {activeFilterCount > 0 && (
                                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E87536] px-1 text-[10px] text-white">
                                        {activeFilterCount}
                                    </span>
                                )}
                            </button>

                            {/* SORTING */}

                            <div className="flex flex-1 items-center justify-center rounded-lg border border-slate-200 bg-white px-2 py-2.5 sm:flex-none sm:px-3">
                                <ArrowUpDown
                                    size={13}
                                    className="mr-2 shrink-0 text-slate-500"
                                />

                                <select
                                    value={sortBy}
                                    onChange={(event) =>
                                        setSortBy(event.target.value)
                                    }
                                    className="w-full cursor-pointer bg-transparent text-xs font-medium text-slate-700 outline-none sm:w-auto"
                                >
                                    <option value="price">
                                        Lowest Price
                                    </option>
                                    <option value="duration">
                                        Shortest Duration
                                    </option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* LOADING */}

                    {loading && (
                        <div className="space-y-3">
                            {[1, 2, 3, 4, 5].map((item) => (
                                <div
                                    key={item}
                                    className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white"
                                />
                            ))}
                        </div>
                    )}

                    {/* ERROR */}

                    {!loading && error && (
                        <div className="rounded-xl border border-red-100 bg-white p-6 text-center sm:p-8">
                            <Plane
                                className="mx-auto mb-3 text-red-400"
                                size={32}
                            />

                            <h3 className="font-semibold text-slate-900">
                                Unable to Display Flights
                            </h3>

                            <p className="mt-2 text-sm text-slate-500">
                                {error}
                            </p>

                            <button
                                type="button"
                                onClick={() =>
                                    searchData && fetchFlights(searchData)
                                }
                                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#E87536] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#d96529]"
                            >
                                <RefreshCw size={16} />
                                Try Again
                            </button>
                        </div>
                    )}

                    {/* EMPTY FILTER RESULTS */}

                    {!loading && !error && filteredOffers.length === 0 && (
                        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center sm:p-8">
                            <Plane
                                className="mx-auto mb-3 text-slate-400"
                                size={32}
                            />

                            <h3 className="font-semibold text-slate-900">
                                No Matching Flights
                            </h3>

                            <p className="mt-2 text-sm text-slate-500">
                                Try changing your filters or searching with
                                different dates.
                            </p>

                            <button
                                type="button"
                                onClick={resetFilters}
                                className="mt-4 rounded-lg bg-[#E87536] px-4 py-2 text-xs font-semibold text-white hover:bg-[#d96529]"
                            >
                                Reset Filters
                            </button>
                        </div>
                    )}

                    {/* FLIGHT CARDS */}

                    {!loading && !error && (
                        <div className="space-y-3">
                            {filteredOffers.map((offer) => {
                                const outbound = offer.outbound;
                                const firstSegment = outbound?.segments?.[0];

                                const lastSegment =
                                    outbound?.segments?.[
                                    outbound.segments.length - 1
                                    ];

                                const stops = outbound
                                    ? getJourneyStops(outbound)
                                    : 0;

                                const isExpanded =
                                    expandedOffer === offer.ignav_id;

                                const selected =
                                    selectedOffer === offer.ignav_id;

                                const airlineName =
                                    outbound?.carrier ||
                                    firstSegment?.operating_carrier_name ||
                                    "Unknown Airline";

                                const airlineCode =
                                    firstSegment?.marketing_carrier_code || "";

                                const airlineLogo =
                                    getAirlineLogo(airlineCode);

                                return (
                                    <article
                                        key={offer.ignav_id}
                                        className={`min-w-0 overflow-hidden rounded-xl border bg-white transition-all duration-200 ${isExpanded
                                            ? "border-[#E87536] shadow-sm"
                                            : "border-slate-200 hover:border-slate-300 hover:shadow-sm"
                                            }`}
                                    >

                                        {/* MAIN CARD */}

                                        <div className="grid sm:grid-cols-[minmax(20px,1.1fr)_minmax(85px,0.9fr)_minmax(90px,1fr)_minmax(85px,0.9fr)_minmax(100px,0.9fr)] items-center gap-x-2 gap-y-4 p-3 sm:grid-cols-3 sm:gap-x-4 sm:px-5 sm:py-4 lg:grid-cols-[minmax(100px,1.1fr)_minmax(85px,0.9fr)_minmax(90px,1fr)_minmax(85px,0.9fr)_minmax(100px,0.9fr)] lg:gap-3">

                                            {/* AIRLINE */}

                                            <div className="col-span-3 flex   items-center gap-2 border-b border-slate-100 pb-3 sm:col-span-1 sm:border-0 sm:pb-0">
                                                <img
                                                    src={airlineLogo}
                                                    alt={airlineName}
                                                    onError={(event) => {
                                                        event.currentTarget.style.display =
                                                            "none";
                                                    }}
                                                    className="h-8 w-14 shrink-0 object-contain object-left  "
                                                />

                                                <div className="min-w-0">
                                                    <p className="truncate text-xs font-semibold text-slate-800 sm:text-sm">
                                                        {airlineName}
                                                    </p>

                                                    <p className="text-[10px] text-slate-500">
                                                        {airlineCode}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* DEPARTURE */}

                                            <div className="min-w-0">
                                                <p className="text-[10px] font-medium text-slate-500">
                                                    {firstSegment?.departure_airport}
                                                </p>

                                                <p className="mt-1 text-sm font-bold text-slate-900 sm:text-base">
                                                    {firstSegment
                                                        ? formatTime(
                                                            firstSegment.departure_time_local
                                                        )
                                                        : "--"}
                                                </p>

                                                <p className="mt-0.5 truncate text-[10px] text-slate-500">
                                                    {firstSegment
                                                        ? formatDate(
                                                            firstSegment.departure_time_local
                                                        )
                                                        : ""}
                                                </p>
                                            </div>

                                            {/* DURATION */}

                                            <div className="flex min-w-[120px] flex-col gap-4 items-center">
                                                <span className="whitespace-nowrap text-[10px] font-medium text-slate-500">
                                                    {outbound
                                                        ? formatDuration(
                                                            outbound.duration_minutes
                                                        )
                                                        : "--"}
                                                </span>

                                                <div className="relative my-2 flex   w-full items-center">
                                                    <div className="h-px w-full bg-slate-300" />

                                                    <div className="absolute left-1/2 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full border border-slate-200 bg-white">
                                                        <Plane
                                                            size={18}
                                                            className="text-[#E87536]"
                                                        />
                                                    </div>
                                                </div>

                                                <span
                                                    className={`whitespace-nowrap text-[10px] font-medium sm:text-xs ${stops === 0
                                                        ? "text-emerald-600"
                                                        : "text-[#E87536]"
                                                        }`}
                                                >
                                                    {stops === 0
                                                        ? "Non Stop"
                                                        : `${stops} ${stops === 1
                                                            ? "Stop"
                                                            : "Stops"
                                                        }`}
                                                </span>
                                            </div>

                                            {/* ARRIVAL */}

                                            <div className="min-w-0 text-right">
                                                <p className="text-[10px] font-medium text-slate-500">
                                                    {lastSegment?.arrival_airport}
                                                </p>

                                                <p className="mt-1 text-sm font-bold text-slate-900 sm:text-base">
                                                    {lastSegment
                                                        ? formatTime(
                                                            lastSegment.arrival_time_local
                                                        )
                                                        : "--"}
                                                </p>

                                                <p className="mt-0.5 truncate text-[10px] text-slate-500">
                                                    {lastSegment
                                                        ? formatDate(
                                                            lastSegment.arrival_time_local
                                                        )
                                                        : ""}
                                                </p>
                                            </div>

                                            {/* PRICE AND ACTIONS */}

                                            <div className="col-span-3 flex min-w-0 items-center justify-between gap-2 border-t border-slate-100 pt-3 sm:col-span-1 sm:flex-col sm:items-stretch sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0 lg:pl-4">

                                                {/* PRICE */}

                                                <div className="min-w-0 sm:text-center">
                                                    <p className="text-base font-bold text-slate-900 sm:text-lg">
                                                        {formatPrice(
                                                            offer.price.amount,
                                                            offer.price.currency
                                                        )}
                                                    </p>

                                                    <p className="text-[10px] text-slate-500">
                                                        Total price
                                                        {offer.price.status ===
                                                            "verified" && (
                                                                <span className="ml-1 text-emerald-600">
                                                                    · Verified
                                                                </span>
                                                            )}
                                                    </p>
                                                </div>

                                                {/* BUTTONS */}

                                                <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-stretch">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleSelectFlight(
                                                                offer
                                                            )
                                                        }
                                                        className={`flex h-9 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-3 text-xs font-semibold text-white transition-colors ${selected
                                                            ? "bg-emerald-600"
                                                            : "bg-[#E87536] hover:bg-[#d96529]"
                                                            }`}
                                                    >
                                                        {selected ? (
                                                            <>
                                                                <Check size={14} />
                                                                Selected
                                                            </>
                                                        ) : (
                                                            <>
                                                                Book Now
                                                                <ArrowRight
                                                                    size={14}
                                                                />
                                                            </>
                                                        )}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setExpandedOffer(
                                                                isExpanded
                                                                    ? null
                                                                    : offer.ignav_id
                                                            )
                                                        }
                                                        className="flex items-center justify-center gap-1 whitespace-nowrap text-[11px] font-medium text-slate-600 transition-colors hover:text-[#E87536] sm:text-xs"
                                                    >
                                                        {isExpanded
                                                            ? "Hide Details"
                                                            : "View Details"}

                                                        <ChevronDown
                                                            size={14}
                                                            className={`transition-transform ${isExpanded
                                                                ? "rotate-180"
                                                                : ""
                                                                }`}
                                                        />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        {/* EXPANDED DETAILS */}

                                        {isExpanded && (
                                            <div className="border-t border-slate-100 bg-slate-50 px-3 py-2 sm:px-5">

                                                {/* AIRLINE INFORMATION */}

                                                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 py-3">
                                                    <div>
                                                        <p className="text-sm font-semibold text-slate-800">
                                                            {airlineName}
                                                        </p>

                                                        <p className="mt-1 text-xs text-slate-500">
                                                            Airline:{" "}
                                                            {airlineCode}
                                                        </p>

                                                        {offer.has_mixed_carriers && (
                                                            <p className="mt-1 text-xs text-amber-600">
                                                                Multiple operating
                                                                airlines
                                                            </p>
                                                        )}
                                                    </div>

                                                    <span className="rounded-full bg-white px-3 py-1 text-[10px] font-medium capitalize text-slate-600">
                                                        {offer.cabin_class ||
                                                            "Economy"}
                                                    </span>
                                                </div>

                                                {/* JOURNEYS */}

                                                <div className="divide-y divide-slate-200">
                                                    {getJourneys(offer).map(
                                                        (journey, index) => (
                                                            <FlightJourney
                                                                key={`${offer.ignav_id}-${index}`}
                                                                journey={journey}
                                                                title={
                                                                    getJourneys(
                                                                        offer
                                                                    ).length > 1
                                                                        ? index ===
                                                                            0
                                                                            ? "Outbound Flight"
                                                                            : index ===
                                                                                1
                                                                                ? "Return Flight"
                                                                                : `Flight ${index + 1}`
                                                                        : "Flight Details"
                                                                }
                                                            />
                                                        )
                                                    )}
                                                </div>

                                                {/* BAGGAGE */}

                                                <div className="grid grid-cols-1 gap-3 border-t border-slate-200 py-4 sm:grid-cols-2">
                                                    <div className="flex items-center gap-3 rounded-lg bg-white p-3">
                                                        <Luggage
                                                            size={18}
                                                            className="shrink-0 text-[#E87536]"
                                                        />

                                                        <div>
                                                            <p className="text-xs font-semibold text-slate-800">
                                                                Checked Baggage
                                                            </p>

                                                            <p className="mt-1 text-[11px] text-slate-500">
                                                                {getBaggageText(
                                                                    offer,
                                                                    "checked"
                                                                )}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-3 rounded-lg bg-white p-3">
                                                        <BriefcaseBusiness
                                                            size={18}
                                                            className="shrink-0 text-[#E87536]"
                                                        />

                                                        <div>
                                                            <p className="text-xs font-semibold text-slate-800">
                                                                Cabin Baggage
                                                            </p>

                                                            <p className="mt-1 text-[11px] text-slate-500">
                                                                {getBaggageText(
                                                                    offer,
                                                                    "carry_on"
                                                                )}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
