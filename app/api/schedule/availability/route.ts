import { getBookedSlotIds } from "@/lib/booking-store";
import { logApiResponse } from "@/lib/api-log";

export async function GET(request: Request) {
  const bookedSlotIds = await getBookedSlotIds();
  return logApiResponse(request, Response.json({ bookedSlotIds }));
}
