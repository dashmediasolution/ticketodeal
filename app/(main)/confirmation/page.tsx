
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Plane,
  LockKeyhole,
  ShieldCheck,
  CreditCard,
  Users,
  MapPin,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  Phone,
  Check,
} from "lucide-react";

type Traveler = {
  id: number;
  type?: string;
  title: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email?: string;
  dob: string;
  gender: string;
};

type BookingData = {
  bookingIntentId?: string;
  offer: Record<string, any>;
  searchData: Record<string, any>;
  travelers: Traveler[];
  contactPhone?: string;
  contactEmail?: string;
  addOns: {
    protection: boolean;
    assistance: boolean;
  };
  total: number;
  currency: string;
};

type Journey = {
  segments?: Record<string, any>[];
  carrier?: string | Record<string, any>;
  duration?: string | number;
  duration_minutes?: number;
  departure_airport?: string | Record<string, any>;
  arrival_airport?: string | Record<string, any>;
};

function getRecord(value: any): Record<string, any> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value
    : {};
}

function getAirportCode(airport: any): string {
  if (typeof airport === "string") return airport;

  const value = getRecord(airport);

  return (
    value.iata_code ||
    value.code ||
    value.iata ||
    value.airport_code ||
    "—"
  );
}

function getAirportName(airport: any): string {
  if (typeof airport === "string") return airport;

  const value = getRecord(airport);

  return (
    value.city_name ||
    value.name ||
    value.airport_name ||
    value.city ||
    getAirportCode(airport)
  );
}

function getSegmentDeparture(segment: Record<string, any>): string {
  return (
    segment.departure_time_local ||
    segment.departing_at ||
    segment.departure_time ||
    segment.departure_datetime ||
    ""
  );
}

function getSegmentArrival(segment: Record<string, any>): string {
  return (
    segment.arrival_time_local ||
    segment.arriving_at ||
    segment.arrival_time ||
    segment.arrival_datetime ||
    ""
  );
}

function getSegmentOrigin(segment: Record<string, any>): any {
  return (
    segment.departure_airport ||
    segment.origin ||
    segment.from ||
    null
  );
}

function getSegmentDestination(segment: Record<string, any>): any {
  return (
    segment.arrival_airport ||
    segment.destination ||
    segment.to ||
    null
  );
}

function getCarrierName(value: any): string {
  if (typeof value === "string") return value;

  const carrier = getRecord(value);

  return (
    carrier.name ||
    carrier.airline_name ||
    carrier.display_name ||
    ""
  );
}

function getSegmentCarrier(segment: Record<string, any>): string {
  return (
    segment.operating_carrier_name ||
    getCarrierName(segment.carrier) ||
    getCarrierName(segment.operating_carrier) ||
    getCarrierName(segment.marketing_carrier) ||
    getCarrierName(segment.airline) ||
    segment.marketing_carrier_code ||
    "Airline"
  );
}

function getFlightNumber(segment: Record<string, any>): string {
  return (
    segment.flight_number ||
    segment.carrier_flight_number ||
    segment.marketing_carrier_flight_number ||
    ""
  );
}

function getJourneys(offer: Record<string, any>): Journey[] {
  if (Array.isArray(offer.legs) && offer.legs.length > 0) {
    return offer.legs;
  }

  const journeys: Journey[] = [];

  if (offer.outbound) journeys.push(offer.outbound);
  if (offer.inbound) journeys.push(offer.inbound);

  return journeys;
}

function getJourneyRoute(journey: Journey) {
  const segments = Array.isArray(journey.segments)
    ? journey.segments
    : [];

  const first = segments[0] || {};
  const last = segments[segments.length - 1] || {};

  const origin =
    getSegmentOrigin(first) ||
    journey.departure_airport;

  const destination =
    getSegmentDestination(last) ||
    journey.arrival_airport;

  return {
    origin,
    destination,
    first,
    last,
    segments,
  };
}

function getOfferPrice(offer: Record<string, any>): number {
  const amount = offer.price?.amount;

  const value = Number(amount);

  return Number.isFinite(value) ? value : 0;
}

function getOfferCurrency(
  offer: Record<string, any>,
  bookingCurrency?: string
): string {
  return (
    offer.price?.currency ||
    offer.currency ||
    bookingCurrency ||
    ""
  );
}

function formatPrice(
  amount: number | string,
  currency?: string
): string {
  const value = Number(amount);

  if (!Number.isFinite(value)) return "—";

  if (!currency) {
    return new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 2,
    }).format(value);
  }

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

function getDateObject(value?: string): Date | null {
  if (!value) return null;

  // Ignav local airport time: 2026-12-05T15:50:00
  const localMatch = value.match(
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/
  );

  if (localMatch) {
    return new Date(
      Number(localMatch[1]),
      Number(localMatch[2]) - 1,
      Number(localMatch[3]),
      Number(localMatch[4]),
      Number(localMatch[5]),
      Number(localMatch[6] || 0)
    );
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(value?: string): string {
  const date = getDateObject(value);

  if (!date) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value?: string): string {
  const date = getDateObject(value);

  if (!date) return "—";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatDuration(value?: string | number): string {
  if (value === undefined || value === null || value === "") {
    return "";
  }

  if (typeof value === "number" || !Number.isNaN(Number(value))) {
    const minutes = Number(value);

    if (!Number.isFinite(minutes)) return "";

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    return `${hours}h ${remainingMinutes}m`;
  }

  const match = String(value).match(/PT(?:(\d+)H)?(?:(\d+)M)?/i);

  if (match) {
    return `${Number(match[1] || 0)}h ${Number(match[2] || 0)}m`;
  }

  return String(value);
}

function getDuration(start?: string, end?: string): string {
  if (!start || !end) return "";

  const startDate = getDateObject(start);
  const endDate = getDateObject(end);

  if (!startDate || !endDate) return "";

  const difference =
    endDate.getTime() - startDate.getTime();

  if (difference <= 0) return "";

  const hours = Math.floor(difference / 3600000);
  const minutes = Math.floor(
    (difference % 3600000) / 60000
  );

  return `${hours}h ${minutes}m`;
}

function getJourneyDuration(journey: Journey): string {
  const durationMinutes = (journey as Record<string, any>).duration_minutes;

  if (durationMinutes !== undefined) {
    return formatDuration(durationMinutes);
  }

  if (journey.duration) {
    return formatDuration(journey.duration);
  }

  const { first, last } = getJourneyRoute(journey);

  return getDuration(
    getSegmentDeparture(first),
    getSegmentArrival(last)
  );
}

function normalizePhone(phone: string): string {
  return phone.trim().replace(/[\s()-]/g, "");
}

function isValidPhone(phone: string): boolean {
  return /^\+[1-9]\d{7,14}$/.test(phone);
}

function getSearchResultsUrl(): string {
  return "/";
}

export default function PaymentPage() {
  const router = useRouter();

  const [booking, setBooking] = useState<BookingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const storedData = sessionStorage.getItem(
        "bookingReviewData"
      );

      if (!storedData) {
        router.replace(getSearchResultsUrl());
        return;
      }

      const parsedData = JSON.parse(
        storedData
      ) as BookingData;

      const offer = getRecord(parsedData.offer);

      const hasOfferId =
        Boolean(offer.ignav_id) ||
        Boolean(offer.id);

      if (
        !hasOfferId ||
        !Array.isArray(parsedData.travelers) ||
        parsedData.travelers.length === 0
      ) {
        router.replace(getSearchResultsUrl());
        return;
      }

      if (
        typeof parsedData.bookingIntentId !== "string" ||
        !parsedData.bookingIntentId.trim()
      ) {
        parsedData.bookingIntentId =
          typeof crypto !== "undefined" &&
            typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `booking-${Date.now()}`;
      }

      const savedPhone =
        parsedData.contactPhone ||
        parsedData.searchData?.contactPhone ||
        "";

      parsedData.contactPhone =
        typeof savedPhone === "string"
          ? savedPhone
          : "";

      sessionStorage.setItem(
        "bookingReviewData",
        JSON.stringify(parsedData)
      );

      setBooking(parsedData);
    } catch (initializationError) {
      console.error(
        "BOOKING INITIALIZATION ERROR:",
        initializationError
      );

      setError("Unable to load booking details.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  const offer = booking?.offer;
  const journeys = offer ? getJourneys(offer) : [];

  const contactEmail =
    booking?.contactEmail ||
    booking?.searchData?.contactEmail ||
    booking?.travelers?.find(
      (traveler) => traveler.email
    )?.email ||
    "";

  const contactPhone = booking?.contactPhone || "";

  const fare = offer ? getOfferPrice(offer) : 0;

  const currency = offer
    ? getOfferCurrency(offer, booking?.currency)
    : booking?.currency || "";

  const total = Number.isFinite(Number(booking?.total))
    ? Number(booking?.total)
    : fare;

  const handleProceedToPay = async () => {
    if (!booking || processing) return;

    setError("");

    if (!booking.bookingIntentId) {
      setError(
        "Booking session is invalid. Please return to flight review."
      );
      return;
    }

    if (!contactEmail.trim()) {
      setError("Please provide a contact email address.");
      return;
    }

    const normalizedPhone = normalizePhone(contactPhone);

    if (!isValidPhone(normalizedPhone)) {
      setError(
        "A valid contact phone number with country code is required. Example: +919876543210."
      );
      return;
    }

    const incompleteTraveler = booking.travelers.some(
      (traveler) =>
        !traveler.firstName?.trim() ||
        !traveler.lastName?.trim() ||
        !traveler.dob ||
        !traveler.gender?.trim()
    );

    if (incompleteTraveler) {
      setError("Please complete all passenger information.");
      return;
    }

    try {
      setProcessing(true);

      const updatedBooking: BookingData = {
        ...booking,
        contactPhone: normalizedPhone,
        contactEmail: contactEmail.trim(),
        currency,
      };

      sessionStorage.setItem(
        "bookingReviewData",
        JSON.stringify(updatedBooking)
      );

      const saveResponse = await fetch("/api/booking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bookingIntentId:
            updatedBooking.bookingIntentId,
          flightDetails: updatedBooking.offer,
          passengerDetails: updatedBooking.travelers,
          contactEmail: updatedBooking.contactEmail,
          contactPhone: updatedBooking.contactPhone,
          totalPrice: Number(updatedBooking.total),
          currency: updatedBooking.currency,
        }),
      });

      const saveResult = await saveResponse.json();

      if (!saveResponse.ok) {
        throw new Error(
          saveResult.message ||
          "Unable to save booking details."
        );
      }

      if (!saveResult.bookingReference) {
        throw new Error(
          "Booking was saved, but the booking reference was not returned."
        );
      }

      const emailResponse = await fetch(
        "/api/booking/send-confirmation-email",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            booking: updatedBooking,
          }),
        }
      );

      const emailResult = await emailResponse.json();

      if (!emailResponse.ok || !emailResult.success) {
        throw new Error(
          emailResult.message ||
          "Unable to send booking confirmation emails."
        );
      }

      const confirmationData = {
        ...updatedBooking,
        bookingId: saveResult.bookingId,
        bookingReference: saveResult.bookingReference,
      };

      sessionStorage.setItem(
        "bookingConfirmationData",
        JSON.stringify(confirmationData)
      );

      router.push(
        `/booking/confirmation/${updatedBooking.bookingIntentId}`
      );
    } catch (processingError) {
      console.error(
        "BOOKING CONFIRMATION ERROR:",
        processingError
      );

      setError(
        processingError instanceof Error
          ? processingError.message
          : "Unable to continue. Please try again."
      );

      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    );
  }

  if (!booking || !offer) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 px-4">
        <AlertCircle className="h-8 w-8 text-red-500" />

        <p className="text-center text-sm text-gray-600">
          {error || "Booking details could not be loaded."}
        </p>

        <button
          onClick={() => router.push("/")}
          className="rounded-lg bg-orange-500 px-5 py-2 text-sm font-semibold text-white"
        >
          Search flights
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="mb-5 flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-gray-950"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to review
          </button>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                Complete your booking
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Review your flight and passenger details before confirmation.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-4 py-2 text-sm font-medium text-green-700">
              <LockKeyhole className="h-4 w-4" />
              Secure booking
            </div>
          </div>
        </div>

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

            <div className="flex shrink-0 items-center gap-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E87536] text-white sm:h-8 sm:w-8">
                <Check size={14} strokeWidth={2.5} />
              </div>
              <span className="hidden whitespace-nowrap text-xs font-medium text-slate-700 sm:block">
                Your Trip
              </span>
            </div>

            <div className="mx-1.5 h-px min-w-2 flex-1 bg-[#E87536]/40 sm:mx-3" />

           <div className="flex shrink-0 items-center gap-1.5 rounded-full bg-slate-900 px-1.5 py-1 sm:gap-2 sm:px-3">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E87536] text-[10px] font-bold text-white sm:h-7 sm:w-7">
                4
              </div>
              <span className="hidden whitespace-nowrap text-[10px] font-semibold text-white sm:inline md:text-xs">
                Review Details
              </span>
            </div>
            <div className="mx-1.5 h-px min-w-2 flex-1 bg-slate-200 sm:mx-3" />

              <div className="flex shrink-0 items-center gap-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E87536] text-white sm:h-8 sm:w-8">
                5
              </div>
              <span className="hidden whitespace-nowrap text-xs font-medium text-slate-700 sm:block">
               Confirmation
              </span>
            </div>

          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">

          {/* Left column */}
          <div className="space-y-6 lg:col-span-2">

            {/* Flight details */}
            <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
              <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-4">
                <div className="rounded-lg bg-orange-50 p-2">
                  <Plane className="h-5 w-5 text-orange-600" />
                </div>

                <div>
                  <h2 className="font-semibold text-gray-900">
                    Flight details
                  </h2>

                  <p className="text-xs text-gray-500">
                    Your selected Ignav itinerary
                  </p>
                </div>
              </div>

              <div className="p-5">
                {journeys.length > 0 ? (
                  journeys.map((journey, index) => {
                    const {
                      origin,
                      destination,
                      first,
                      last,
                      segments,
                    } = getJourneyRoute(journey);

                    const airline =
                      getSegmentCarrier(first) !== "Airline"
                        ? getSegmentCarrier(first)
                        : getCarrierName(journey.carrier) || "Airline";

                    const flightNumber =
                      getFlightNumber(first);

                    const departure =
                      getSegmentDeparture(first);

                    const arrival =
                      getSegmentArrival(last);

                    return (
                      <div
                        key={
                          offer.ignav_id
                            ? `${offer.ignav_id}-${index}`
                            : index
                        }
                        className={
                          index > 0
                            ? "mt-6 border-t border-gray-100 pt-6"
                            : ""
                        }
                      >
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-md bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                            {journeys.length > 1
                              ? index === 0
                                ? "Outbound flight"
                                : index === 1
                                  ? "Return flight"
                                  : `Flight ${index + 1}`
                              : "Your flight"}
                          </span>

                          <span className="text-xs text-gray-500">
                            {segments.length} segment(s)
                          </span>
                        </div>

                        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

                          {/* Departure */}
                          <div className="flex-1">
                            <p className="text-2xl font-bold text-gray-900">
                              {formatTime(departure)}
                            </p>

                            <p className="mt-1 text-sm font-semibold text-gray-800">
                              {getAirportCode(origin)}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              {getAirportName(origin)}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                              {formatDate(departure)}
                            </p>
                          </div>

                          {/* Duration */}
                          <div className="flex flex-1 flex-col items-center">
                            <p className="mb-2 text-xs text-gray-500">
                              {getJourneyDuration(journey)}
                            </p>

                            <div className="flex w-full items-center gap-2">
                              <div className="h-2 w-2 rounded-full border-2 border-orange-500" />

                              <div className="relative h-px flex-1 bg-gray-300">
                                <Plane className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 bg-white text-orange-500" />
                              </div>

                              <div className="h-2 w-2 rounded-full bg-orange-500" />
                            </div>

                            <p className="mt-2 text-xs text-gray-500">
                              {segments.length > 1
                                ? `${segments.length - 1} stop(s)`
                                : "Non-stop"}
                            </p>
                          </div>

                          {/* Arrival */}
                          <div className="flex-1 sm:text-right">
                            <p className="text-2xl font-bold text-gray-900">
                              {formatTime(arrival)}
                            </p>

                            <p className="mt-1 text-sm font-semibold text-gray-800">
                              {getAirportCode(destination)}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              {getAirportName(destination)}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                              {formatDate(arrival)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-gray-100 pt-4 text-xs text-gray-500">
                          <span className="font-semibold text-gray-800">
                            {airline}
                          </span>

                          {flightNumber && (
                            <span>{flightNumber}</span>
                          )}

                          {first.aircraft && (
                            <span>
                              {typeof first.aircraft === "string"
                                ? first.aircraft
                                : first.aircraft.name || ""}
                            </span>
                          )}
                        </div>

                        {segments.length > 1 && (
                          <div className="mt-4 space-y-3 rounded-lg bg-gray-50 p-4">
                            {segments.map(
                              (segment, segmentIndex) => (
                                <div
                                  key={
                                    segment.id ||
                                    `${index}-${segmentIndex}`
                                  }
                                  className="flex flex-col gap-1 text-xs sm:flex-row sm:items-center sm:justify-between"
                                >
                                  <div>
                                    <p className="font-semibold text-gray-800">
                                      {getSegmentCarrier(segment)}
                                      {getFlightNumber(segment)
                                        ? ` · ${getFlightNumber(segment)}`
                                        : ""}
                                    </p>

                                    <p className="mt-1 text-gray-500">
                                      {getAirportCode(
                                        getSegmentOrigin(segment)
                                      )}
                                      {" → "}
                                      {getAirportCode(
                                        getSegmentDestination(segment)
                                      )}
                                    </p>
                                  </div>

                                  <p className="text-gray-500">
                                    {formatTime(
                                      getSegmentDeparture(segment)
                                    )}
                                    {" – "}
                                    {formatTime(
                                      getSegmentArrival(segment)
                                    )}
                                  </p>
                                </div>
                              )
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
                    Flight segment details are not available in this itinerary.
                  </div>
                )}

                <div className="mt-5 rounded-lg bg-orange-50 p-3 text-xs leading-5 text-gray-600">
                  Flight timings are displayed in their respective local airport times.
                </div>
              </div>
            </section>

            {/* Passenger details */}
            <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
              <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-4">
                <div className="rounded-lg bg-orange-50 p-2">
                  <Users className="h-5 w-5 text-orange-600" />
                </div>

                <div>
                  <h2 className="font-semibold text-gray-900">
                    Passenger details
                  </h2>

                  <p className="text-xs text-gray-500">
                    Confirm the details entered for your travelers
                  </p>
                </div>
              </div>

              <div className="divide-y divide-gray-100">
                {booking.travelers.map((traveler, index) => (
                  <div
                    key={traveler.id || index}
                    className="p-5"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900">
                        Passenger {index + 1}
                      </h3>

                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium capitalize text-gray-600">
                        {traveler.type || "Adult"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-gray-500">
                          Full name
                        </p>

                        <p className="mt-1 text-sm font-medium text-gray-900">
                          {[
                            traveler.title,
                            traveler.firstName,
                            traveler.middleName,
                            traveler.lastName,
                          ]
                            .filter(Boolean)
                            .join(" ")}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">
                          Date of birth
                        </p>

                        <p className="mt-1 text-sm font-medium text-gray-900">
                          {formatDate(traveler.dob)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">
                          Gender
                        </p>

                        <p className="mt-1 text-sm font-medium capitalize text-gray-900">
                          {traveler.gender}
                        </p>
                      </div>

                      {traveler.email && (
                        <div>
                          <p className="text-xs text-gray-500">
                            Email
                          </p>

                          <p className="mt-1 break-all text-sm font-medium text-gray-900">
                            {traveler.email}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Contact information */}
            <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="mb-4 font-semibold text-gray-900">
                Contact information
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-gray-400" />

                  <div className="min-w-0">
                    <p className="text-xs text-gray-500">
                      Email address
                    </p>

                    <p className="break-all text-sm font-medium text-gray-900">
                      {contactEmail || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-gray-400" />

                  <div className="min-w-0">
                    <p className="text-xs text-gray-500">
                      Phone number
                    </p>

                    <p className="break-all text-sm font-medium text-gray-900">
                      {contactPhone || "Not provided"}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Booking confirmation */}
            <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <div className="rounded-lg bg-orange-50 p-2">
                  <CreditCard className="h-5 w-5 text-orange-600" />
                </div>

                <div>
                  <h2 className="font-semibold text-gray-900">
                    Booking confirmation
                  </h2>

                  <p className="text-xs text-gray-500">
                    Confirm your flight booking
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-orange-200 bg-orange-50 p-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-orange-600" />

                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      Flight booking
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Your booking details are ready for confirmation.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Right column */}
          <aside className="space-y-5 lg:sticky lg:top-6">

            {/* Fare summary */}
            <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="mb-5 text-lg font-bold text-gray-900">
                Fare summary
              </h2>

              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3 text-sm">
                  <div>
                    <p className="font-medium text-gray-700">
                      Flight fare
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {booking.travelers.length} passenger(s)
                    </p>
                  </div>

                  <p className="font-semibold text-gray-900">
                    {formatPrice(fare, currency)}
                  </p>
                </div>

                {booking.addOns?.protection && (
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-gray-600">
                      Trip protection
                    </span>

                    <span className="font-medium text-gray-900">
                      Included in total
                    </span>
                  </div>
                )}

                {booking.addOns?.assistance && (
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-gray-600">
                      Baggage assistance
                    </span>

                    <span className="font-medium text-gray-900">
                      Included in total
                    </span>
                  </div>
                )}

                <div className="border-t border-dashed border-gray-200 pt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">
                      Fare currency
                    </span>

                    <span className="font-medium text-gray-900">
                      {currency || "Not provided"}
                    </span>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-gray-900">
                      Total booking amount
                    </span>

                    <span className="rounded-md bg-gray-100 px-3 py-1 text-sm font-bold text-gray-800">
                      {formatPrice(total, currency)}
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-5 text-gray-500">
                    The displayed fare is based on the selected Ignav itinerary.
                  </p>
                </div>
              </div>

              {/* Confirm booking */}
              <button
                onClick={handleProceedToPay}
                disabled={processing}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-sm font-bold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
                style={{ backgroundColor: "#E87536" }}
              >
                {processing ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    Confirm booking
                    <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </button>

              {error && (
                <div className="mt-4 flex gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>{error}</p>
                </div>
              )}
            </section>

            {/* Security */}
            <section className="rounded-xl border border-green-100 bg-green-50 p-4">
              <div className="flex gap-3">
                <ShieldCheck className="h-6 w-6 shrink-0 text-green-600" />

                <div>
                  <h3 className="text-sm font-semibold text-green-900">
                    Booking information
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-green-800">
                    Your passenger and flight details will be transferred to the confirmation page.
                  </p>
                </div>
              </div>
            </section>

            {/* Help */}
            <section className="rounded-xl border border-gray-200 bg-white p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-gray-100 p-2">
                  <MapPin className="h-5 w-5 text-gray-600" />
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-gray-900">
                    Need help?
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Contact our support team if you need assistance with your booking.
                  </p>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
