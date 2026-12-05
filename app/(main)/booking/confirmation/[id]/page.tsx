
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Headset,
  Plane,
  Users,
  Mail,
  Phone,
  ArrowUpRight,
  PhoneCall,
  ArrowRight,
  Loader2,
  Download,
  Clock3,
  Luggage,
  Home,
  FileText,
  Check
} from "lucide-react";

type Segment = {
  marketing_carrier_code?: string;
  flight_number?: string;
  operating_carrier_name?: string | null;
  departure_airport?: string;
  arrival_airport?: string;
  departure_time_local?: string;
  arrival_time_local?: string;
  departure_time_utc?: string;
  arrival_time_utc?: string;
  duration_minutes?: number;
  aircraft?: string | null;
};

type Journey = {
  carrier?: string;
  duration_minutes?: number;
  segments?: Segment[];
};

type BookingData = {
  bookingIntentId: string;
  bookingReference: string;
  offer: {
    price?: {
      amount?: number | string;
      currency?: string;
    };
    outbound?: Journey;
    inbound?: Journey;
    cabin_class?: string;
    bags?: {
      carry_on?: number;
      checked?: number;
    };
  };
  searchData?: {
    tripType?: string;
    segments?: Array<{
      from?: string;
      to?: string;
      departure?: string;
    }>;
  };
  travelers: any[];
  contactPhone?: string;
  contactEmail?: string;
  addOns?: {
    protection?: boolean;
    assistance?: boolean;
  };
  total?: number;
  currency?: string;
};

const ORANGE = "#E87536";

function formatPrice(amount: number | string | undefined, currency = "USD") {
  const value = Number(amount);

  if (!Number.isFinite(value)) return "—";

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

// Ignav returns local airport times without a timezone offset.
// Format the provided clock time directly to avoid browser timezone conversion.
function formatTime(value?: string) {
  if (!value) return "—";

  const match = value.match(/T(\d{2}):(\d{2})/);

  if (!match) return value;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  const date = new Date(Date.UTC(2020, 0, 1, hours, minutes));

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  });
}

function formatDate(value?: string) {
  if (!value) return "—";

  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (!match) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  const date = new Date(
    Date.UTC(
      Number(match[1]),
      Number(match[2]) - 1,
      Number(match[3])
    )
  );

  return date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatDuration(value?: number | string) {
  if (value === undefined || value === null || value === "") {
    return "—";
  }

  const minutes = Number(value);

  if (!Number.isFinite(minutes)) return "—";

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return `${hours}h ${remainingMinutes}m`;
}

function getPassengerName(traveler: any) {
  return [
    traveler.title,
    traveler.firstName,
    traveler.middleName,
    traveler.lastName,
  ]
    .filter(Boolean)
    .join(" ");
}

function getJourneys(offer: BookingData["offer"]) {
  const journeys: Array<{
    label: string;
    journey: Journey;
  }> = [];

  if (offer?.outbound) {
    journeys.push({
      label: "Outbound flight",
      journey: offer.outbound,
    });
  }

  if (offer?.inbound) {
    journeys.push({
      label: "Return flight",
      journey: offer.inbound,
    });
  }

  return journeys;
}

function getJourneyPrice(booking: BookingData) {
  return (
    booking.offer?.price?.amount ??
    booking.total ??
    0
  );
}

function getJourneyCurrency(booking: BookingData) {
  return (
    booking.offer?.price?.currency ||
    booking.currency ||
    "USD"
  );
}

function getJourneyOrigin(
  journey: Journey,
  booking: BookingData,
  index: number
) {
  const firstSegment = journey.segments?.[0];

  return (
    firstSegment?.departure_airport ||
    booking.searchData?.segments?.[index]?.from ||
    "—"
  );
}

function getJourneyDestination(
  journey: Journey,
  booking: BookingData,
  index: number
) {
  const segments = journey.segments || [];
  const lastSegment = segments[segments.length - 1];

  return (
    lastSegment?.arrival_airport ||
    booking.searchData?.segments?.[index]?.to ||
    "—"
  );
}

function getSegmentAirline(segment: Segment, journey: Journey) {
  return (
    segment.operating_carrier_name ||
    journey.carrier ||
    segment.marketing_carrier_code ||
    "Airline"
  );
}

function getSegmentFlightNumber(segment: Segment) {
  return [
    segment.marketing_carrier_code,
    segment.flight_number,
  ]
    .filter(Boolean)
    .join(" ");
}

function getSegmentDuration(segment: Segment) {
  return formatDuration(segment.duration_minutes);
}

function BookingConfirmationContent() {
  const params = useParams();
  const router = useRouter();

  const [booking, setBooking] = useState<BookingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    try {
      const storedData = sessionStorage.getItem(
        "bookingConfirmationData"
      );

      if (!storedData) {
        setBooking(null);
        return;
      }

      const parsedData = JSON.parse(storedData);

      const routeId = Array.isArray(params.id)
        ? params.id[0]
        : params.id;

      // Support either the direct booking object or an API response
      // containing the booking object inside a "booking" property.
      const bookingData = (
        parsedData.booking || parsedData
      ) as BookingData;

      if (bookingData.bookingIntentId !== routeId) {
        setBooking(null);
        return;
      }

      setBooking(bookingData);
    } catch (error) {
      console.error("CONFIRMATION ERROR:", error);
      setBooking(null);
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  const handleDownloadPDF = async () => {
    if (!booking || downloading) return;

    try {
      setDownloading(true);

      const { jsPDF } = await import("jspdf");

      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 16;
      const contentWidth = pageWidth - margin * 2;
      const rightEdge = pageWidth - margin;

      let y = 18;

      const colors = {
        navy: [24, 39, 61] as [number, number, number],
        orange: [232, 117, 54] as [number, number, number],
        lightOrange: [255, 245, 237] as [number, number, number],
        lightGray: [247, 248, 250] as [number, number, number],
        border: [226, 230, 235] as [number, number, number],
        text: [45, 55, 72] as [number, number, number],
        muted: [115, 125, 140] as [number, number, number],
        white: [255, 255, 255] as [number, number, number],
        green: [35, 135, 90] as [number, number, number],
      };

      const bookingReference = booking.bookingReference || "—";
      const currency = getJourneyCurrency(booking);
      const journeys = getJourneys(booking.offer);

      const addPageIfNeeded = (requiredHeight = 10) => {
        if (y + requiredHeight > pageHeight - 22) {
          doc.addPage();
          y = 20;
        }
      };

      const addSection = (title: string) => {
        addPageIfNeeded(17);

        doc.setFillColor(...colors.lightGray);
        doc.roundedRect(
          margin,
          y,
          contentWidth,
          10,
          2,
          2,
          "F"
        );

        doc.setFillColor(...colors.orange);
        doc.roundedRect(
          margin,
          y,
          1.5,
          10,
          0.5,
          0.5,
          "F"
        );

        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(...colors.navy);
        doc.text(title.toUpperCase(), margin + 5, y + 6.5);

        y += 16;
      };

      const addText = (
        label: string,
        value: string | number,
        options?: {
          bold?: boolean;
          valueColor?: [number, number, number];
        }
      ) => {
        const labelWidth = 47;
        const valueWidth = contentWidth - labelWidth - 4;
        const displayValue = String(value || "—");

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);

        const lines = doc.splitTextToSize(
          displayValue,
          valueWidth
        );

        const lineHeight = 4.8;
        const requiredHeight = Math.max(
          7,
          lines.length * lineHeight + 2
        );

        addPageIfNeeded(requiredHeight);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(...colors.muted);
        doc.text(label, margin, y);

        doc.setFont(
          "helvetica",
          options?.bold ? "bold" : "normal"
        );

        doc.setFontSize(9);
        doc.setTextColor(
          ...(options?.valueColor || colors.text)
        );

        doc.text(lines, margin + labelWidth, y);

        y += requiredHeight;
      };

      const addDivider = () => {
        addPageIfNeeded(6);

        doc.setDrawColor(...colors.border);
        doc.setLineWidth(0.25);
        doc.line(margin, y, rightEdge, y);

        y += 7;
      };

      const addSmallHeading = (text: string) => {
        addPageIfNeeded(10);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(...colors.orange);
        doc.text(text.toUpperCase(), margin, y);

        y += 7;
      };

      // Header
      doc.setFillColor(...colors.navy);
      doc.roundedRect(
        margin,
        y,
        contentWidth,
        34,
        3,
        3,
        "F"
      );

      doc.setFillColor(...colors.orange);
      doc.roundedRect(
        margin,
        y,
        3,
        34,
        1,
        1,
        "F"
      );

      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.setTextColor(...colors.white);
      doc.text("FLIGHT BOOKING", margin + 8, y + 12);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(220, 226, 235);
      doc.text(
        "Booking confirmation and travel itinerary",
        margin + 8,
        y + 19
      );

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(255, 190, 145);
      doc.text(
        `REFERENCE: ${bookingReference}`,
        margin + 8,
        y + 27
      );

      y += 43;

      // Booking information
      addSection("Booking information");

      addText("Booking reference", bookingReference, {
        bold: true,
        valueColor: colors.orange,
      });

      addText("Booking status", "PROCESSING", {
        bold: true,
        valueColor: colors.green,
      });

      addText(
        "Generated on",
        new Date().toLocaleString("en-IN")
      );

      addDivider();

      // Flight itinerary
      addSection("Flight itinerary");

      journeys.forEach(({ label, journey }, index) => {
        const segments = journey.segments || [];
        const firstSegment = segments[0];
        const lastSegment = segments[segments.length - 1];

        addPageIfNeeded(38);
        addSmallHeading(label);

        const origin = getJourneyOrigin(
          journey,
          booking,
          index
        );

        const destination = getJourneyDestination(
          journey,
          booking,
          index
        );

        doc.setFillColor(...colors.lightOrange);
        doc.roundedRect(
          margin,
          y,
          contentWidth,
          27,
          2,
          2,
          "F"
        );

        const middleX = pageWidth / 2;

        doc.setFont("helvetica", "bold");
        doc.setFontSize(15);
        doc.setTextColor(...colors.navy);

        doc.text(origin, margin + 5, y + 10);
        doc.text(destination, rightEdge - 5, y + 10, {
          align: "right",
        });

        doc.setFont("helvetica", "bold");
        doc.setFontSize(8);
        doc.setTextColor(...colors.orange);
        doc.text("TO", middleX, y + 12, {
          align: "center",
        });

        y += 33;

        addText(
          "Departure",
          `${formatDate(firstSegment?.departure_time_local)} | ${formatTime(firstSegment?.departure_time_local)}`
        );

        addText(
          "Arrival",
          `${formatDate(lastSegment?.arrival_time_local)} | ${formatTime(lastSegment?.arrival_time_local)}`
        );

        addText(
          "Duration",
          formatDuration(journey.duration_minutes)
        );

        addText(
          "Stops",
          String(Math.max(segments.length - 1, 0))
        );

        if (segments.length > 0) {
          addSmallHeading("Airline details");

          segments.forEach((segment, segmentIndex) => {
            const route = [
              segment.departure_airport,
              segment.arrival_airport,
            ]
              .filter(Boolean)
              .join(" - ");

            const flightNumber = getSegmentFlightNumber(segment);

            addText(
              `Segment ${segmentIndex + 1}`,
              [
                getSegmentAirline(segment, journey),
                flightNumber,
                route,
                segment.aircraft || "",
              ]
                .filter(Boolean)
                .join(" | "),
              { bold: true }
            );
          });
        }

        y += 3;
        addDivider();
      });

      // Passenger information
      addSection("Passenger information");

      booking.travelers.forEach((traveler, index) => {
        addPageIfNeeded(30);

        addText(
          `Passenger ${index + 1}`,
          getPassengerName(traveler),
          { bold: true }
        );

        addText(
          "Passenger type",
          traveler.type || "Adult"
        );

        addText(
          "Date of birth",
          formatDate(traveler.dob)
        );

        addText(
          "Gender",
          traveler.gender || "—"
        );

        addText(
          "Email",
          traveler.email || "—"
        );

        if (index < booking.travelers.length - 1) {
          y += 2;
          addDivider();
        }
      });

      addDivider();

      // Contact information
      addSection("Contact information");

      addText("Email address", booking.contactEmail || "—");
      addText("Phone number", booking.contactPhone || "—");

      addDivider();

      // Additional services
      addSection("Additional services");

      addText(
        "Travel protection",
        booking.addOns?.protection ? "Selected" : "Not selected"
      );

      addText(
        "Travel assistance",
        booking.addOns?.assistance ? "Selected" : "Not selected"
      );

      addDivider();

      // Fare summary
      addSection("Fare summary");

      addText(
        "Total passengers",
        String(booking.travelers.length)
      );

      addText(
        "Flight fare",
        formatPrice(getJourneyPrice(booking), currency)
      );

      addPageIfNeeded(24);

      doc.setFillColor(...colors.navy);
      doc.roundedRect(
        margin,
        y,
        contentWidth,
        17,
        2,
        2,
        "F"
      );

      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(...colors.white);
      doc.text("TOTAL AMOUNT", margin + 5, y + 10);

      doc.setFontSize(13);
      doc.setTextColor(255, 190, 145);
      doc.text(
        formatPrice(getJourneyPrice(booking), currency),
        rightEdge - 5,
        y + 10,
        { align: "right" }
      );

      y += 24;

      // Booking status note
      addPageIfNeeded(28);

      doc.setFillColor(...colors.lightOrange);
      doc.roundedRect(
        margin,
        y,
        contentWidth,
        22,
        2,
        2,
        "F"
      );

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(...colors.navy);
      doc.text(
        "BOOKING STATUS: PROCESSING",
        margin + 5,
        y + 7
      );

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(...colors.muted);

      doc.text(
        "A travel expert will contact you to verify the final fare and applicable fare rules.",
        margin + 5,
        y + 13
      );

      doc.text(
        "This document is a booking details summary, not an airline ticket.",
        margin + 5,
        y + 18
      );

      // Footer on all pages
      const pageCount = doc.getNumberOfPages();

      for (let page = 1; page <= pageCount; page++) {
        doc.setPage(page);

        doc.setDrawColor(...colors.border);
        doc.setLineWidth(0.25);
        doc.line(
          margin,
          pageHeight - 16,
          rightEdge,
          pageHeight - 16
        );

        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(...colors.muted);

        doc.text(
          `Booking Reference: ${bookingReference}`,
          margin,
          pageHeight - 10
        );

        doc.text(
          `Page ${page} of ${pageCount}`,
          rightEdge,
          pageHeight - 10,
          { align: "right" }
        );
      }

      const safeReference = bookingReference.replace(
        /[^a-zA-Z0-9-_]/g,
        "-"
      );

      doc.save(`Flight-Booking-${safeReference}.pdf`);
    } catch (error) {
      console.error("PDF DOWNLOAD ERROR:", error);
      alert("Unable to generate PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  };



  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <Loader2 className="h-9 w-9 animate-spin text-orange-500" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 text-center">
        <div className="rounded-2xl bg-orange-50 p-5">
          <Plane className="h-9 w-9 text-orange-500" />
        </div>

        <h1 className="mt-5 text-2xl font-bold text-gray-900">
          Booking details not found
        </h1>

        <p className="mt-2 max-w-md text-sm leading-6 text-gray-500">
          Your booking information is not available in this browser
          session. Please return to the flight search page.
        </p>

        <button
          onClick={() => router.push("/flights")}
          className="mt-6 flex items-center gap-2 rounded-xl bg-[#ffa900] px-6 py-3 text-sm font-bold text-gray-950 transition hover:bg-[#ed9d00]"
        >
          Search flights
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  const offer = booking.offer;
  const journeys = getJourneys(offer);
  const currency = getJourneyCurrency(booking);
  const totalPrice = getJourneyPrice(booking);

  return (
    <main className="min-h-screen bg-[#f7f8fa] pb-16">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
        {/* Status card */}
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

           <div className="flex shrink-0 items-center gap-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E87536] text-white sm:h-8 sm:w-8">
                <Check size={14} strokeWidth={2.5} />
              </div>
              <span className="hidden whitespace-nowrap text-xs font-medium text-slate-700 sm:block">
                Review Details
              </span>
            </div>
            <div className="mx-1.5 h-px min-w-2 flex-1 bg-slate-200 sm:mx-3" />

            <div className="flex shrink-0 items-center gap-1.5 rounded-full bg-slate-900 px-1.5 py-1 sm:gap-2 sm:px-3">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E87536] text-[10px] font-bold text-white sm:h-7 sm:w-7">
                               <Check size={14} strokeWidth={2.5} />

              </div>
              <span className="hidden whitespace-nowrap text-[10px] font-semibold text-white sm:inline md:text-xs">
               Confirmed
              </span>
            </div>

          </div>
        </div>
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="h-1.5 bg-[#ffa900]" />

          <div className="p-5 sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-50">
                  <Clock3 className="h-7 w-7 text-amber-600" />
                </div>

                <div>
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
                      Booking received!
                    </h1>

                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />
                      Processing
                    </span>
                  </div>

                  <p className="text-sm leading-6 text-gray-500 md:text-base">
                    Thank you! A travel expert will contact you shortly
                    to verify the final fare and applicable fare rules
                    before any payment is charged. Once payment is
                    completed and your ticket is successfully issued,
                    your e-ticket will be sent to {booking.contactEmail},
                    typically within 3–6 hours, subject to airline
                    processing times. Please keep the request reference
                    below handy for future assistance.
                  </p>

                  <div className="mt-5 rounded-xl border border-orange-200 bg-orange-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-orange-700">
                      Booking Reference
                    </p>
                    <p className="mt-1 text-xl font-extrabold tracking-wide text-gray-900">
                      {booking.bookingReference}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 border-t border-gray-100 pt-6 sm:flex-row">
              <button
                onClick={handleDownloadPDF}
                disabled={downloading}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#E87536]/90 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#E87536] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {downloading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Download className="h-5 w-5" />
                )}
                {downloading ? "Generating PDF..." : "Download booking PDF"}
              </button>

              <button
                onClick={() => router.push("/")}
                className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-6 py-3.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                <Home className="h-4 w-4" />
                Back to home
              </button>
            </div>
          </div>
        </section>

        {/* Main layout */}
        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {/* Flight itinerary */}
            <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-5 sm:px-6">
                <div className="rounded-xl bg-orange-50 p-2.5">
                  <Plane className="h-5 w-5 text-orange-600" />
                </div>

                <div>
                  <h2 className="font-bold text-gray-900">
                    Flight itinerary
                  </h2>
                  <p className="mt-0.5 text-xs text-gray-500">
                    Your selected travel details
                  </p>
                </div>
              </div>

              <div className="p-5 sm:p-6">
                {journeys.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    Flight itinerary details are unavailable.
                  </p>
                ) : (
                  journeys.map(({ label, journey }, index) => {
                    const segments = journey.segments || [];
                    const firstSegment = segments[0];
                    const lastSegment = segments[segments.length - 1];

                    const origin = getJourneyOrigin(
                      journey,
                      booking,
                      index
                    );

                    const destination = getJourneyDestination(
                      journey,
                      booking,
                      index
                    );

                    return (
                      <div
                        key={label}
                        className={
                          index > 0
                            ? "mt-7 border-t border-gray-100 pt-7"
                            : ""
                        }
                      >
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-lg bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-700">
                            {label.toUpperCase()}
                          </span>

                          <span className="text-xs font-medium text-gray-500">
                            {segments.length <= 1
                              ? "Non-stop"
                              : `${segments.length - 1} stop(s)`}
                          </span>
                        </div>

                        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6">
                          {/* Departure */}
                          <div>
                            <p className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
                              {formatTime(
                                firstSegment?.departure_time_local
                              )}
                            </p>

                            <p className="mt-1 text-base font-bold text-gray-800">
                              {origin}
                            </p>

                            <p className="mt-2 text-xs text-gray-400">
                              {formatDate(
                                firstSegment?.departure_time_local
                              )}
                            </p>
                          </div>

                          {/* Duration */}
                          <div className="flex min-w-[90px] flex-col items-center">
                            <span className="mb-2 text-[11px] font-semibold text-gray-500">
                              {formatDuration(journey.duration_minutes)}
                            </span>

                            <div className="relative flex w-full items-center">
                              <div className="h-2 w-2 rounded-full border-2 border-orange-500 bg-white" />
                              <div className="h-px flex-1 bg-gray-300" />
                              <Plane className="h-4 w-4 rotate-90 text-[#E87536]" />
                              <div className="h-px flex-1 bg-gray-300" />
                              <div className="h-2 w-2 rounded-full bg-[#E87536]" />
                            </div>

                            <span className="mt-2 text-[10px] text-gray-400">
                              {segments.length > 1
                                ? `${segments.length - 1} stop(s)`
                                : "Direct flight"}
                            </span>
                          </div>

                          {/* Arrival */}
                          <div className="text-right">
                            <p className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
                              {formatTime(
                                lastSegment?.arrival_time_local
                              )}
                            </p>

                            <p className="mt-1 text-base font-bold text-gray-800">
                              {destination}
                            </p>

                            <p className="mt-2 text-xs text-gray-400">
                              {formatDate(
                                lastSegment?.arrival_time_local
                              )}
                            </p>
                          </div>
                        </div>

                        {/* Airline details */}
                        <div className="mt-6 rounded-xl bg-gray-50 p-4">
                          {segments.map((segment, segmentIndex) => (
                            <div
                              key={`${segment.marketing_carrier_code || "flight"}-${segment.flight_number || segmentIndex}`}
                              className={`flex flex-wrap items-center justify-between gap-3 text-xs ${segmentIndex > 0
                                  ? "mt-3 border-t border-gray-200 pt-3"
                                  : ""
                                }`}
                            >
                              <div>
                                <p className="font-bold text-gray-800">
                                  {getSegmentAirline(segment, journey)}
                                </p>

                                <p className="mt-1 text-gray-500">
                                  {getSegmentFlightNumber(segment)
                                    ? `Flight ${getSegmentFlightNumber(segment)}`
                                    : "Flight details"}
                                </p>

                                <p className="mt-1 text-gray-500">
                                  {segment.departure_airport || "—"} to{" "}
                                  {segment.arrival_airport || "—"}
                                  {segment.duration_minutes !== undefined
                                    ? ` · ${getSegmentDuration(segment)}`
                                    : ""}
                                </p>
                              </div>

                              {segment.aircraft && (
                                <span className="text-gray-500">
                                  {segment.aircraft}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>

            {/* Passenger information */}
            <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-5 sm:px-6">
                <div className="rounded-xl bg-orange-50 p-2.5">
                  <Users className="h-5 w-5 text-[#E87536]" />
                </div>

                <div>
                  <h2 className="font-bold text-gray-900">
                    Passenger information
                  </h2>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {booking.travelers.length} passenger(s)
                  </p>
                </div>
              </div>

              <div className="divide-y divide-gray-100 px-5 sm:px-6">
                {booking.travelers.map((traveler, index) => (
                  <div
                    key={traveler.id || index}
                    className="py-5 first:pt-5 last:pb-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                          Passenger {index + 1}
                        </p>

                        <h3 className="mt-1 font-bold text-gray-900">
                          {getPassengerName(traveler) || "Passenger"}
                        </h3>
                      </div>

                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold capitalize text-gray-600">
                        {traveler.type || "Adult"}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                      <div>
                        <p className="text-xs text-gray-400">
                          Date of birth
                        </p>
                        <p className="mt-1 text-sm font-semibold text-gray-800">
                          {formatDate(traveler.dob)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-400">Gender</p>
                        <p className="mt-1 text-sm font-semibold capitalize text-gray-800">
                          {traveler.gender || "—"}
                        </p>
                      </div>

                      <div className="col-span-2 sm:col-span-1">
                        <p className="text-xs text-gray-400">Email</p>
                        <p className="mt-1 break-all text-sm font-semibold text-gray-800">
                          {traveler.email || "—"}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Contact details */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-2.5">
                  <Mail className="h-5 w-5 text-[#E87536]" />
                </div>

                <div>
                  <h2 className="font-bold text-gray-900">
                    Contact information
                  </h2>
                  <p className="mt-0.5 text-xs text-gray-500">
                    Your booking contact details
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-gray-50 p-2.5">
                    <Mail className="h-4 w-4 text-gray-500" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-gray-400">Email address</p>
                    <p className="mt-1 break-all text-sm font-semibold text-gray-800">
                      {booking.contactEmail || "—"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-gray-50 p-2.5">
                    <Phone className="h-4 w-4 text-gray-500" />
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Phone number</p>
                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {booking.contactPhone || "—"}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Additional services */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-2.5">
                  <Luggage className="h-5 w-5 text-[#E87536]" />
                </div>

                <div>
                  <h2 className="font-bold text-gray-900">
                    Additional services
                  </h2>
                  <p className="mt-0.5 text-xs text-gray-500">
                    Selected travel add-ons
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-xl bg-gray-50 p-4">
                  <span className="text-sm font-medium text-gray-700">
                    Travel protection
                  </span>

                  <span
                    className={`text-xs font-bold ${booking.addOns?.protection
                        ? "text-green-600"
                        : "text-gray-400"
                      }`}
                  >
                    {booking.addOns?.protection
                      ? "Selected"
                      : "Not selected"}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-gray-50 p-4">
                  <span className="text-sm font-medium text-gray-700">
                    Travel assistance
                  </span>

                  <span
                    className={`text-xs font-bold ${booking.addOns?.assistance
                        ? "text-green-600"
                        : "text-gray-400"
                      }`}
                  >
                    {booking.addOns?.assistance
                      ? "Selected"
                      : "Not selected"}
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* Right sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-6">
            {/* Fare summary */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-extrabold text-gray-900">
                Fare summary
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Your selected flight fare
              </p>

              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Passengers</span>
                  <span className="font-semibold text-gray-900">
                    {booking.travelers.length}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-gray-500">Flight fare</span>
                  <span className="font-semibold text-gray-900">
                    {formatPrice(totalPrice, currency)}
                  </span>
                </div>

                <div className="border-t border-dashed border-gray-200 pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-bold text-gray-900">
                      Total amount
                    </span>

                    <span className="text-xl font-extrabold text-gray-900">
                      {formatPrice(totalPrice, currency)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-orange-50 p-3">
                <p className="text-xs leading-5 text-orange-800">
                  This amount is taken from your selected flight offer.
                  Final payable amount may change if the offer expires.
                </p>
              </div>

              <button
                onClick={handleDownloadPDF}
                disabled={downloading}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#E87536] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#ed9d00] disabled:opacity-60"
              >
                {downloading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <FileText className="h-5 w-5" />
                )}
                {downloading ? "Preparing PDF..." : "Download PDF"}
              </button>
            </section>

            {/* Help card */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E87536]/10">
                    <Headset className="h-5 w-5 text-[#E87536]" />
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-900">
                      Need assistance?
                    </h3>

                    <p className="mt-1 text-sm leading-5 text-gray-500">
                      Our support team is here to help you with your booking.
                      Keep your booking reference handy when calling.
                    </p>
                  </div>
                </div>

                <a
                  href="tel:+18553420301"
                  className="group flex h-14 w-full items-center justify-between gap-3 rounded-full bg-gradient-to-r from-[#E87536] to-[#F59A45] px-2 text-white shadow-md shadow-[#E87536]/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#E87536]/30"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20 transition-colors group-hover:bg-white/30">
                    <PhoneCall className="h-4 w-4" />
                  </span>

                  <span className="flex flex-1 flex-col">
                    <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-white/80">
                      Need help? Call us
                    </span>
                    <span className="text-sm font-bold tracking-wide md:text-base">
                      +1 (855) 342-0301
                    </span>
                  </span>

                  <ArrowUpRight className="mr-2 h-5 w-5 shrink-0 text-white/80 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </div>
            </section>
          </aside>
        </div>

        {/* Bottom */}
        <div className="mt-8 border-t border-gray-200 pt-6 text-center">
          <p className="text-xs text-gray-400">
            Thank you for choosing us for your travel plans.
          </p>

          <button
            onClick={() => router.push("/")}
            className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-gray-800 transition hover:text-orange-600"
          >
            Return to homepage
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </main>
  );
}

export default function BookingConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f7f8fa]">
          <div className="text-center">
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#E87536]" />
            <p className="mt-3 text-sm font-medium text-gray-500">
              Loading booking details...
            </p>
          </div>
        </div>
      }
    >
      <BookingConfirmationContent />
    </Suspense>
  );
}
