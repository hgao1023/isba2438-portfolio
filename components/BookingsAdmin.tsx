"use client";

import { useEffect, useState } from "react";
import { formatScheduleParts } from "@/lib/schedule-format";
import { getApiError } from "@/lib/api-errors";
import type { BookingWithRelations } from "@/lib/booking-store";
import type { Language } from "@/lib/content";

type BookingsAdminLabels = {
  loading: string;
  error: string;
  empty: string;
  cancel: string;
  confirmCancel: string;
  successCancel: string;
  serverError: string;
};

type StatusMessage = { type: "success" | "error"; text: string };

export default function BookingsAdmin({
  lang,
  labels,
}: {
  lang: Language;
  labels: BookingsAdminLabels;
}) {
  const [bookings, setBookings] = useState<BookingWithRelations[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [status, setStatus] = useState<StatusMessage | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    fetch("/api/bookings")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Request failed");
        }
        return response.json();
      })
      .then((data) => {
        if (active) {
          setBookings(data);
          setFailed(false);
        }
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

  async function handleCancel(id: string) {
    if (!window.confirm(labels.confirmCancel)) {
      return;
    }
    try {
      const response = await fetch(`/api/bookings/${id}`, { method: "DELETE" });
      const data: unknown = await response.json().catch(() => null);
      setStatus({
        type: response.ok ? "success" : "error",
        text: response.ok
          ? labels.successCancel
          : (getApiError(data) ?? labels.serverError),
      });
      if (response.ok) {
        setRefreshKey((key) => key + 1);
      }
    } catch {
      setStatus({ type: "error", text: labels.serverError });
    }
  }

  if (failed) {
    return <p className="mt-6 text-sm text-red-600">{labels.error}</p>;
  }

  if (bookings === null) {
    return (
      <p className="mt-6 text-sm text-zinc-500 dark:text-[#86868b]">
        {labels.loading}
      </p>
    );
  }

  if (bookings.length === 0) {
    return (
      <p className="mt-6 text-sm text-zinc-500 dark:text-[#86868b]">
        {labels.empty}
      </p>
    );
  }

  return (
    <div className="mt-6 flex flex-col gap-4">
      {status && (
        <p
          className={
            status.type === "success"
              ? "rounded-lg border border-green-600 bg-green-50 px-4 py-3 text-sm text-green-800"
              : "rounded-lg border border-red-600 bg-red-50 px-4 py-3 text-sm text-red-800"
          }
        >
          {status.text}
        </p>
      )}
      <ul className="flex flex-col gap-3">
        {bookings.map((booking) => {
          const { dateDisplay, timeDisplay } = formatScheduleParts(
            booking.slot,
            lang,
          );
          return (
            <li
              key={booking.id}
              className="rounded-lg border border-zinc-200 px-4 py-3 dark:border-[#38383a]"
            >
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-sm font-medium">{booking.visitor.name}</p>
                <p className="text-sm text-zinc-600 dark:text-[#a1a1a6]">
                  {dateDisplay}, {timeDisplay}
                </p>
              </div>
              <p className="mt-1 text-xs text-zinc-500 dark:text-[#86868b]">
                {booking.visitor.email}
              </p>
              <p className="mt-2 text-sm">
                <span className="font-medium">{booking.slot.title}</span>{" "}
                <span className="text-zinc-600 dark:text-[#a1a1a6]">
                  — {booking.topic}
                </span>
              </p>
              <div className="mt-2">
                <button
                  type="button"
                  onClick={() => handleCancel(booking.id)}
                  className="text-sm text-red-600 hover:underline"
                >
                  {labels.cancel}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
