import { deleteBooking, getBooking } from "@/lib/booking-store";
import { logApiResponse } from "@/lib/api-log";

type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Context) {
  const { id } = await params;

  const booking = await getBooking(id);
  if (!booking) {
    return logApiResponse(
      request,
      Response.json({ error: "Not found." }, { status: 404 }),
    );
  }

  return logApiResponse(request, Response.json(booking));
}

export async function DELETE(request: Request, { params }: Context) {
  const { id } = await params;

  const deleted = await deleteBooking(id);
  if (!deleted) {
    return logApiResponse(
      request,
      Response.json({ error: "Not found." }, { status: 404 }),
    );
  }

  return logApiResponse(request, Response.json({ status: "success" }));
}
