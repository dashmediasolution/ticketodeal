
import { NextRequest, NextResponse } from "next/server";

const IGNAV_BASE_URL = "https://ignav.com/api";
const PRICING_MARKET = "US";
const REQUEST_TIMEOUT = 45000;

type TripType = "oneway" | "roundtrip" | "multicity";

type CabinClass =
    | "economy"
    | "premium_economy"
    | "business"
    | "first";

type SearchLeg = {
    origin: string;
    destination: string;
    departure_date: string;
};

type SearchBody = {
    tripType: TripType;
    origin?: string;
    destination?: string;
    departureDate?: string;
    returnDate?: string;
    legs?: SearchLeg[];
    adults?: number;
    children?: number;
    infantsInSeat?: number;
    infantsOnLap?: number;
    cabinClass?: CabinClass;
    maxStops?: number;
};

type IgnavError = {
    type?: string;
    code?: string;
    message?: string;
};

function getAirportCode(value: unknown, fieldName: string): string {
    if (typeof value !== "string") {
        throw new Error(`${fieldName} must be a string.`);
    }

    const code = value.trim().toUpperCase();

    if (!/^[A-Z]{3}$/.test(code)) {
        throw new Error(`Invalid ${fieldName}: ${value}. Use a 3-letter IATA code.`);
    }

    return code;
}

function validateDate(value: unknown, fieldName: string): string {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        throw new Error(`Invalid ${fieldName}. Use YYYY-MM-DD format.`);
    }

    const [year, month, day] = value.split("-").map(Number);

    const date = new Date(Date.UTC(year, month - 1, day));

    if (
        date.getUTCFullYear() !== year ||
        date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day
    ) {
        throw new Error(`Invalid ${fieldName}.`);
    }

    const today = new Date();
    const todayUTC = new Date(
        Date.UTC(
            today.getUTCFullYear(),
            today.getUTCMonth(),
            today.getUTCDate()
        )
    );

    if (date < todayUTC) {
        throw new Error(`${fieldName} cannot be in the past.`);
    }

    return value;
}

function validatePassengerCount(
    value: unknown,
    fieldName: string,
    minimum = 0
): number {
    if (
        typeof value !== "number" ||
        !Number.isInteger(value) ||
        value < minimum
    ) {
        throw new Error(`Invalid ${fieldName}.`);
    }

    return value;
}

function getCabinClass(value: unknown): CabinClass {
    const allowedClasses: CabinClass[] = [
        "economy",
        "premium_economy",
        "business",
        "first",
    ];

    if (
        typeof value !== "string" ||
        !allowedClasses.includes(value as CabinClass)
    ) {
        throw new Error("Invalid cabin class.");
    }

    return value as CabinClass;
}

function validateStops(value: unknown): number | undefined {
    if (value === undefined || value === null) {
        return undefined;
    }

    if (
        typeof value !== "number" ||
        !Number.isInteger(value) ||
        value < 0 ||
        value > 2
    ) {
        throw new Error("Maximum stops must be 0, 1, or 2.");
    }

    return value;
}

function getPriceCurrency(data: any): string | null {
    const itineraries = Array.isArray(data?.itineraries)
        ? data.itineraries
        : [];

    const currencies = Array.from(
        new Set<string>(
            itineraries
                .map((item: any) => item?.price?.currency)
                .filter(
                    (currency: unknown): currency is string =>
                        typeof currency === "string"
                )
        )
    );

    if (currencies.length === 1) {
        return currencies[0];
    }

    if (typeof data?.currency === "string") {
        return data.currency;
    }

    return null;
}

function getErrorMessage(data: any): string {
    if (typeof data?.error?.message === "string") {
        return data.error.message;
    }

    if (typeof data?.message === "string") {
        return data.message;
    }

    if (typeof data?.error === "string") {
        return data.error;
    }

    if (typeof data?.detail === "string") {
        return data.detail;
    }

    return "Unable to search flights. Please try again.";
}

function getIgnavErrorCode(data: any): string | null {
    if (typeof data?.error?.code === "string") {
        return data.error.code;
    }

    return null;
}

function validateTripType(value: unknown): TripType {
    if (
        value !== "oneway" &&
        value !== "roundtrip" &&
        value !== "multicity"
    ) {
        throw new Error("Invalid trip type.");
    }

    return value;
}

function validateMulticityLegs(value: unknown): SearchLeg[] {
    if (
        !Array.isArray(value) ||
        value.length < 1 ||
        value.length > 2
    ) {
        throw new Error("Provide one or two flight legs.");
    }

    const validatedLegs = value.map((leg: any, index: number) => {
        const origin = getAirportCode(
            leg?.origin,
            `Origin for leg ${index + 1}`
        );

        const destination = getAirportCode(
            leg?.destination,
            `Destination for leg ${index + 1}`
        );

        const departure_date = validateDate(
            leg?.departure_date,
            `Departure date for leg ${index + 1}`
        );

        if (origin === destination) {
            throw new Error(
                `Origin and destination cannot be the same for leg ${index + 1}.`
            );
        }

        return {
            origin,
            destination,
            departure_date,
        };
    });

    for (let i = 1; i < validatedLegs.length; i++) {
        if (
            validatedLegs[i].departure_date <
            validatedLegs[i - 1].departure_date
        ) {
            throw new Error(
                "Multicity flight dates must be chronological."
            );
        }
    }

    return validatedLegs;
}

function getErrorStatus(responseStatus: number): number {
    if (responseStatus >= 400 && responseStatus < 600) {
        return responseStatus;
    }

    return 502;
}

export async function POST(request: NextRequest) {
    try {
        // 1. Check API configuration.

        const apiKey = process.env.IGNAV_API_KEY;

        if (!apiKey) {
            return NextResponse.json(
                {
                    success: false,
                    error: "Ignav API key is missing.",
                },
                { status: 500 }
            );
        }

        // 2. Read request body.

        let body: SearchBody;

        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                {
                    success: false,
                    error: "Invalid JSON request body.",
                },
                { status: 400 }
            );
        }

        if (!body || typeof body !== "object") {
            return NextResponse.json(
                {
                    success: false,
                    error: "Invalid search request.",
                },
                { status: 400 }
            );
        }

        // 3. Validate trip type.

        const tripType = validateTripType(body.tripType);

        // 4. Validate passenger counts.

        const adults = validatePassengerCount(
            body.adults ?? 1,
            "adult count",
            1
        );

        const children = validatePassengerCount(
            body.children ?? 0,
            "children count"
        );

        const infantsInSeat = validatePassengerCount(
            body.infantsInSeat ?? 0,
            "seated infant count"
        );

        const infantsOnLap = validatePassengerCount(
            body.infantsOnLap ?? 0,
            "lap infant count"
        );

        const totalPassengers =
            adults + children + infantsInSeat + infantsOnLap;

        if (totalPassengers > 9) {
            throw new Error("Maximum 9 passengers are allowed.");
        }

        if (infantsOnLap > adults) {
            throw new Error(
                "Each lap infant must be accompanied by an adult."
            );
        }

        // 5. Validate cabin class.

        const cabinClass = getCabinClass(
            body.cabinClass ?? "economy"
        );

        // 6. Validate stops.

        const maxStops = validateStops(body.maxStops);

        // 7. Prepare common Ignav parameters.

        const commonPayload = {
            adults,
            children,
            infants_in_seat: infantsInSeat,
            infants_on_lap: infantsOnLap,
            cabin_class: cabinClass,
            market: PRICING_MARKET,
        };

        let endpoint = "";
        let payload: Record<string, unknown> = {};

        // 8. One-way search.

        if (tripType === "oneway") {
            const validatedOrigin = getAirportCode(
                body.origin,
                "Origin"
            );

            const validatedDestination = getAirportCode(
                body.destination,
                "Destination"
            );

            const validatedDepartureDate = validateDate(
                body.departureDate,
                "Departure date"
            );

            if (validatedOrigin === validatedDestination) {
                throw new Error(
                    "Origin and destination cannot be the same."
                );
            }

            endpoint = "/fares/one-way";

            payload = {
                ...commonPayload,
                origin: validatedOrigin,
                destination: validatedDestination,
                departure_date: validatedDepartureDate,
                ...(maxStops !== undefined
                    ? { max_stops: maxStops }
                    : {}),
            };
        }

        // 9. Round-trip search.

        if (tripType === "roundtrip") {
            const validatedOrigin = getAirportCode(
                body.origin,
                "Origin"
            );

            const validatedDestination = getAirportCode(
                body.destination,
                "Destination"
            );

            const validatedDepartureDate = validateDate(
                body.departureDate,
                "Departure date"
            );

            const validatedReturnDate = validateDate(
                body.returnDate,
                "Return date"
            );

            if (validatedOrigin === validatedDestination) {
                throw new Error(
                    "Origin and destination cannot be the same."
                );
            }

            if (validatedReturnDate < validatedDepartureDate) {
                throw new Error(
                    "Return date cannot be before departure date."
                );
            }

            endpoint = "/fares/round-trip";

            payload = {
                ...commonPayload,
                origin: validatedOrigin,
                destination: validatedDestination,
                departure_date: validatedDepartureDate,
                return_date: validatedReturnDate,
                ...(maxStops !== undefined
                    ? { max_stops: maxStops }
                    : {}),
            };
        }

        // 10. Multicity search.

        if (tripType === "multicity") {
            const validatedLegs = validateMulticityLegs(
                body.legs
            );

            endpoint = "/fares/search";

            payload = {
                ...commonPayload,
                legs: validatedLegs,
                ...(maxStops !== undefined
                    ? { max_stops: maxStops }
                    : {}),
            };
        }

        // 11. Log outgoing request.

        const requestUrl = `${IGNAV_BASE_URL}${endpoint}`;

 

        // 12. Call Ignav.

        let response: Response;

        try {
            response = await fetch(requestUrl, {
                method: "POST",
                headers: {
                    "X-Api-Key": apiKey,
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify(payload),
                cache: "no-store",
                signal: AbortSignal.timeout(REQUEST_TIMEOUT),
            });
        } catch (error) {
            console.error("Ignav connection error:", error);

            const isTimeout =
                error instanceof Error &&
                error.name === "TimeoutError";

            return NextResponse.json(
                {
                    success: false,
                    error: isTimeout
                        ? "Ignav flight search timed out. Please try again."
                        : "Unable to connect to Ignav. Please try again.",
                },
                { status: isTimeout ? 504 : 502 }
            );
        }

        // 13. Parse response.

        const responseText = await response.text();

        let data: any;

        try {
            data = responseText
                ? JSON.parse(responseText)
                : {};
        } catch {
            console.error(
                "Ignav returned invalid JSON:",
                responseText.slice(0, 2000)
            );

            return NextResponse.json(
                {
                    success: false,
                    error: "Ignav returned an invalid response.",
                },
                { status: 502 }
            );
        }

 

        // 14. Handle Ignav errors.

        if (!response.ok) {
            const errorCode = getIgnavErrorCode(data);
            const errorMessage = getErrorMessage(data);

            let userMessage = errorMessage;

            if (errorCode === "unsupported_search") {
                userMessage =
                    "These travel dates are outside Ignav's supported search range. Please try different dates.";
            }

            if (errorCode === "unable_to_complete_request") {
                userMessage =
                    "Flights are not availabe with theses parameters. Please try again with different dates or route.";
            }

            if (response.status === 401 || response.status === 403) {
                userMessage =
                    "Ignav authentication failed. Please check your API key and account access.";
            }

            console.error("Ignav API error:", {
                status: response.status,
                code: errorCode,
                message: errorMessage,
                data,
            });

            return NextResponse.json(
                {
                    success: false,
                    error: userMessage,
                    code: errorCode,
                    details: data,
                },
                {
                    status: getErrorStatus(response.status),
                }
            );
        }

        // 15. Normalize itineraries.

        const itineraries = Array.isArray(data?.itineraries)
            ? data.itineraries
            : [];

        // 16. Get actual returned currency.

        const currency = getPriceCurrency(data);

 
        // 17. Return frontend response.

        return NextResponse.json({
            success: true,
            provider: "ignav",
            tripType,
            market: PRICING_MARKET,
            currency,
            itineraries,
            raw: data,
            observedAt: data?.observed_at ?? null,
            totalResults: itineraries.length,
            pagination: {
                limit: itineraries.length,
                nextCursor: null,
                hasMore: false,
            },
        });

    } catch (error) {
        console.error("Ignav flight search validation error:", error);

        const message =
            error instanceof Error
                ? error.message
                : "Something went wrong while searching flights.";

        return NextResponse.json(
            {
                success: false,
                error: message,
            },
            { status: 400 }
        );
    }
}
