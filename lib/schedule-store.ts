import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { isUuid } from "@/lib/uuid";
import type { ScheduleSlot, ScheduleSlotInput } from "@/lib/schedule";

export class SlotBookedError extends Error {
  constructor() {
    super("Schedule slot already has a booking");
  }
}

function isRecordNotFound(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025"
  );
}

function isForeignKeyConflict(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003"
  );
}

export async function getScheduleSlots(): Promise<ScheduleSlot[]> {
  return prisma.scheduleSlot.findMany({
    orderBy: [{ date: "asc" }, { startTime: "asc" }],
  });
}

export async function getScheduleSlot(
  id: string,
): Promise<ScheduleSlot | undefined> {
  if (!isUuid(id)) {
    return undefined;
  }
  const slot = await prisma.scheduleSlot.findUnique({ where: { id } });
  return slot ?? undefined;
}

export async function addScheduleSlot(
  data: ScheduleSlotInput,
): Promise<ScheduleSlot> {
  return prisma.scheduleSlot.create({ data });
}

export async function updateScheduleSlot(
  id: string,
  data: ScheduleSlotInput,
): Promise<ScheduleSlot | null> {
  if (!isUuid(id)) {
    return null;
  }
  try {
    return await prisma.scheduleSlot.update({ where: { id }, data });
  } catch (error) {
    if (isRecordNotFound(error)) {
      return null;
    }
    throw error;
  }
}

export async function deleteScheduleSlot(id: string): Promise<boolean> {
  if (!isUuid(id)) {
    return false;
  }
  try {
    await prisma.scheduleSlot.delete({ where: { id } });
    return true;
  } catch (error) {
    if (isRecordNotFound(error)) {
      return false;
    }
    if (isForeignKeyConflict(error)) {
      throw new SlotBookedError();
    }
    throw error;
  }
}
