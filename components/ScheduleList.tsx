"use client";

import { useEffect, useState } from "react";
import ScheduleItem from "@/components/ScheduleItem";
import BookingForm from "@/components/BookingForm";
import { sortScheduleSlots, type ScheduleSlot } from "@/lib/schedule";
import { formatScheduleParts } from "@/lib/schedule-format";
import type { BookingWithRelations } from "@/lib/booking-store";
import type { Language } from "@/lib/content";

export type ScheduleListLabels = {
  loading: string;
  error: string;
  empty: string;
  book: string;
  booked: string;
  success: string;
  name: string;
  email: string;
  topic: string;
  confirm: string;
  cancel: string;
  bookingFailed: string;
};

type StatusMessage = { type: "success" | "error"; text: string };

export default function ScheduleList({
  lang,
  labels,
}: {
  lang: Language;
  labels: ScheduleListLabels;
}) {
  const [slots, setSlots] = useState<ScheduleSlot[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [bookedSlotIds, setBookedSlotIds] = useState<Set<string>>(new Set());
  const [bookingSlotId, setBookingSlotId] = useState<string | null>(null);
  const [status, setStatus] = useState<StatusMessage | null>(null);
  const [confirmation, setConfirmation] =
    useState<BookingWithRelations | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/schedule").then((response) => {
        if (!response.ok) {
          throw new Error("Request failed");
        }
        return response.json();
      }),
      fetch("/api/schedule/availability").then((response) => {
        if (!response.ok) {
          throw new Error("Request failed");
        }
        return response.json();
      }),
    ])
      .then(([slotData, availabilityData]) => {
        if (!active) {
          return;
        }
        setSlots(slotData);
        setBookedSlotIds(
          new Set(
            Array.isArray(availabilityData?.bookedSlotIds)
              ? availabilityData.bookedSlotIds
              : [],
          ),
        );
        setFailed(false);
      })
      .catch(() => {
        if (active) {
          setFailed(true);
        }
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  async function handleBooked(bookingId: string | null) {
    setBookingSlotId(null);
    setRefreshKey((key) => key + 1);

    if (bookingId === null) {
      setStatus({ type: "success", text: labels.success });
      return;
    }

    try {
      const response = await fetch(`/api/bookings/${bookingId}`);
      if (!response.ok) {
        throw new Error("Request failed");
      }
      const booking = (await response.json()) as BookingWithRelations;
      setStatus(null);
      setConfirmation(booking);
    } catch {
      setStatus({ type: "success", text: labels.success });
    }
  }

  if (failed) {
    return <p className="mt-6 text-sm text-red-600">{labels.error}</p>;
  }

  if (slots === null) {
    return (
      <p className="mt-6 text-sm text-zinc-500 dark:text-[#86868b]">
        {labels.loading}
      </p>
    );
  }

  const sorted = sortScheduleSlots(slots);

  if (sorted.length === 0) {
    return (
      <p className="mt-6 text-sm text-zinc-500 dark:text-[#86868b]">
        {labels.empty}
      </p>
    );
  }

  return (
    <div className="mt-6 flex flex-col gap-4">
      {confirmation ? (
        <div className="rounded-lg border border-green-600 bg-green-50 px-4 py-3 text-sm text-green-800">
          <p className="font-medium">{labels.success}</p>
          <p className="mt-2 font-medium text-green-900 dark:text-green-100">
            {confirmation.slot.title}
          </p>
          <p>
            {formatScheduleParts(confirmation.slot, lang).dateDisplay},{" "}
            {formatScheduleParts(confirmation.slot, lang).timeDisplay}
          </p>
          <p>
            {labels.name}: {confirmation.visitor.name}
          </p>
          <p>
            {labels.email}: {confirmation.visitor.email}
          </p>
          <p>
            {labels.topic}: {confirmation.topic}
          </p>
        </div>
      ) : status ? (
        <p
          className={
            status.type === "success"
              ? "rounded-lg border border-green-600 bg-green-50 px-4 py-3 text-sm text-green-800"
              : "rounded-lg border border-red-600 bg-red-50 px-4 py-3 text-sm text-red-800"
          }
        >
          {status.text}
        </p>
      ) : null}
      <ul className="flex flex-col gap-3">
        {sorted.map((slot) => {
          const isBooked = bookedSlotIds.has(slot.id);
          return (
            <ScheduleItem key={slot.id} slot={slot} lang={lang}>
              <div className="mt-2">
                {isBooked ? (
                  <span className="inline-flex items-center rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-[#2c2c2e] dark:text-[#a1a1a6]">
                    {labels.booked}
                  </span>
                ) : bookingSlotId === slot.id ? (
                  <BookingForm
                    slotId={slot.id}
                    labels={{
                      name: labels.name,
                      email: labels.email,
                      topic: labels.topic,
                      confirm: labels.confirm,
                      cancel: labels.cancel,
                      bookingFailed: labels.bookingFailed,
                    }}
                    onBooked={handleBooked}
                    onCancel={() => setBookingSlotId(null)}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmation(null);
                      setStatus(null);
                      setBookingSlotId(slot.id);
                    }}
                    className="inline-flex h-9 items-center justify-center rounded-full bg-zinc-900 px-5 text-sm text-white hover:bg-zinc-700 dark:bg-[#0a84ff] dark:hover:bg-[#409cff]"
                  >
                    {labels.book}
                  </button>
                )}
              </div>
            </ScheduleItem>
          );
        })}
      </ul>
    </div>
  );
}
