import {
  createBooking,
  getBookings,
  SlotNotFoundError,
  SlotInPastError,
} from "@/lib/booking-store";
import { SlotBookedError } from "@/lib/schedule-store";
import { parseBookingInput } from "@/lib/booking-validation";
import { logApiResponse } from "@/lib/api-log";
import { getLanguage } from "@/lib/language";
import { content } from "@/lib/content";

export async function GET(request: Request) {
  const bookings = await getBookings();
  return logApiResponse(request, Response.json(bookings));
}

export async function POST(request: Request) {
  const lang = await getLanguage();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return logApiResponse(
      request,
      Response.json({ error: "Request body must be valid JSON." }, { status: 400 }),
    );
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return logApiResponse(
      request,
      Response.json({ error: "Request body must be a JSON object." }, { status: 400 }),
    );
  }

  const parsed = parseBookingInput(body as Record<string, unknown>, lang);
  if (!parsed.ok) {
    return logApiResponse(
      request,
      Response.json(
        {
          error: content[lang].booking.errorBanner,
          errors: parsed.errors,
        },
        { status: 400 },
      ),
    );
  }

  try {
    const booking = await createBooking(parsed.data);
    return logApiResponse(request, Response.json(booking, { status: 201 }));
  } catch (error) {
    if (error instanceof SlotNotFoundError) {
      return logApiResponse(
        request,
        Response.json({ error: "Not found." }, { status: 404 }),
      );
    }
    if (error instanceof SlotInPastError) {
      return logApiResponse(
        request,
        Response.json(
          { error: content[lang].booking.errors.slotPast },
          { status: 400 },
        ),
      );
    }
    if (error instanceof SlotBookedError) {
      return logApiResponse(
        request,
        Response.json(
          { error: content[lang].booking.errors.slotBooked },
          { status: 409 },
        ),
      );
    }
    throw error;
  }
}
