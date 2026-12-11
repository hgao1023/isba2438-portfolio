import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function daysFromNow(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const slots = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    dayOffset: 1,
    startTime: "09:00",
    endTime: "10:00",
    title: "Portfolio review",
    visitor: { email: "alice@example.com", name: "Alice Example" },
    topic: "First portfolio walkthrough",
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    dayOffset: 2,
    startTime: "10:00",
    endTime: "11:00",
    title: "Career chat",
  },
  {
    id: "00000000-0000-4000-8000-000000000003",
    dayOffset: 3,
    startTime: "13:00",
    endTime: "14:00",
    title: "Mock interview",
    visitor: { email: "bob@example.com", name: "Bob Example" },
    topic: "Backend interview practice",
  },
  {
    id: "00000000-0000-4000-8000-000000000004",
    dayOffset: 4,
    startTime: "15:00",
    endTime: "15:30",
    title: "Quick question",
  },
  {
    id: "00000000-0000-4000-8000-000000000005",
    dayOffset: 5,
    startTime: "11:00",
    endTime: "12:00",
    title: "Project advice",
  },
];

async function main() {
  for (const { visitor, topic, dayOffset, ...slot } of slots) {
    const record = await prisma.scheduleSlot.upsert({
      where: { id: slot.id },
      update: { date: daysFromNow(dayOffset) },
      create: { ...slot, date: daysFromNow(dayOffset) },
    });

    if (!visitor) {
      continue;
    }

    const visitorRecord = await prisma.visitor.upsert({
      where: { email: visitor.email },
      update: {},
      create: { email: visitor.email, name: visitor.name },
    });
    await prisma.booking.upsert({
      where: { slotId: record.id },
      update: {},
      create: {
        slotId: record.id,
        visitorId: visitorRecord.id,
        topic,
      },
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
