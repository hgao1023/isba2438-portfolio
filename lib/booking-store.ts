import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { isUuid } from "@/lib/uuid";
import { SlotBookedError } from "@/lib/schedule-store";
import type { BookingInput } from "@/lib/booking-validation";

export class SlotNotFoundError extends Error {
  constructor() {
    super("Schedule slot does not exist");
  }
}

export class SlotInPastError extends Error {
  constructor() {
    super("Schedule slot already started");
  }
}

export type BookingWithRelations = Prisma.BookingGetPayload<{
  include: { slot: true; visitor: true };
}>;

function isRecordNotFound(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025"
  );
}

export async function getBooking(
  id: string,
): Promise<BookingWithRelations | null> {
  if (!isUuid(id)) {
    return null;
  }
  return prisma.booking.findUnique({
    where: { id },
    include: { slot: true, visitor: true },
  });
}

export async function getBookings(): Promise<BookingWithRelations[]> {
  return prisma.booking.findMany({
    include: { slot: true, visitor: true },
    orderBy: [
      { slot: { date: "asc" } },
      { slot: { startTime: "asc" } },
      { createdAt: "asc" },
    ],
  });
}

export async function getBookedSlotIds(): Promise<string[]> {
  const bookings = await prisma.booking.findMany({
    select: { slotId: true },
  });
  return bookings.map((booking) => booking.slotId);
}

export async function deleteBooking(id: string): Promise<boolean> {
  if (!isUuid(id)) {
    return false;
  }
  try {
    await prisma.booking.delete({ where: { id } });
    return true;
  } catch (error) {
    if (isRecordNotFound(error)) {
      return false;
    }
    throw error;
  }
}

export async function createBooking(
  data: BookingInput,
): Promise<BookingWithRelations> {
  try {
    return await prisma.$transaction(async (tx) => {
      const slot = await tx.scheduleSlot.findUnique({
        where: { id: data.slotId },
      });
      if (!slot) {
        throw new SlotNotFoundError();
      }

      const slotStart = new Date(`${slot.date}T${slot.startTime}:00`);
      if (
        Number.isNaN(slotStart.getTime()) ||
        slotStart.getTime() <= Date.now()
      ) {
        throw new SlotInPastError();
      }

      const visitor = await tx.visitor.upsert({
        where: { email: data.email },
        update: {},
        create: { email: data.email, name: data.name },
      });

      return tx.booking.create({
        data: {
          slotId: data.slotId,
          visitorId: visitor.id,
          topic: data.topic,
        },
        include: { slot: true, visitor: true },
      });
    });
  } catch (error) {
    if (error instanceof SlotNotFoundError) {
      throw error;
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        throw new SlotBookedError();
      }
      if (error.code === "P2003") {
        throw new SlotNotFoundError();
      }
    }
    throw error;
  }
}
