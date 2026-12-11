"use client";

import { useState, type FormEvent } from "react";
import type { BookingErrors } from "@/lib/booking-validation";
import { getApiError } from "@/lib/api-errors";

const inputClasses =
  "rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:border-[#48484a] dark:bg-[#2c2c2e] dark:focus:ring-[#0a84ff]";

type BookingFormLabels = {
  name: string;
  email: string;
  topic: string;
  confirm: string;
  cancel: string;
  bookingFailed: string;
};

export default function BookingForm({
  slotId,
  labels,
  onBooked,
  onCancel,
}: {
  slotId: string;
  labels: BookingFormLabels;
  onBooked: (bookingId: string | null) => void;
  onCancel: () => void;
}) {
  const [values, setValues] = useState({ name: "", email: "", topic: "" });
  const [fieldErrors, setFieldErrors] = useState<BookingErrors>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slotId, ...values }),
      });
      const data: unknown = await response.json().catch(() => null);

      if (response.ok) {
        const created =
          data !== null && typeof data === "object" && "id" in data
            ? (data as { id: unknown })
            : null;
        onBooked(typeof created?.id === "string" ? created.id : null);
        return;
      }

      setBanner(getApiError(data) ?? labels.bookingFailed);
      setFieldErrors(
        data !== null &&
          typeof data === "object" &&
          "errors" in data &&
          data.errors !== null &&
          typeof data.errors === "object"
          ? (data.errors as BookingErrors)
          : {},
      );
    } catch {
      setBanner(labels.bookingFailed);
      setFieldErrors({});
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
      {banner && (
        <p className="rounded-lg border border-red-600 bg-red-50 px-4 py-3 text-sm text-red-800">
          {banner}
        </p>
      )}

      <div className="flex flex-col gap-1">
        <label
          htmlFor={`booking-name-${slotId}`}
          className="text-sm font-medium"
        >
          {labels.name}
        </label>
        <input
          id={`booking-name-${slotId}`}
          type="text"
          value={values.name}
          onChange={(event) =>
            setValues((prev) => ({ ...prev, name: event.target.value }))
          }
          className={inputClasses}
        />
        {fieldErrors.name && (
          <p className="text-sm text-red-600">{fieldErrors.name}</p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor={`booking-email-${slotId}`}
          className="text-sm font-medium"
        >
          {labels.email}
        </label>
        <input
          id={`booking-email-${slotId}`}
          type="email"
          value={values.email}
          onChange={(event) =>
            setValues((prev) => ({ ...prev, email: event.target.value }))
          }
          className={inputClasses}
        />
        {fieldErrors.email && (
          <p className="text-sm text-red-600">{fieldErrors.email}</p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor={`booking-topic-${slotId}`}
          className="text-sm font-medium"
        >
          {labels.topic}
        </label>
        <textarea
          id={`booking-topic-${slotId}`}
          value={values.topic}
          onChange={(event) =>
            setValues((prev) => ({ ...prev, topic: event.target.value }))
          }
          rows={3}
          className={inputClasses}
        />
        {fieldErrors.topic && (
          <p className="text-sm text-red-600">{fieldErrors.topic}</p>
        )}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-9 items-center justify-center rounded-full bg-zinc-900 px-5 text-sm text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-[#0a84ff] dark:hover:bg-[#409cff]"
        >
          {labels.confirm}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="text-sm text-zinc-600 hover:underline dark:text-[#a1a1a6]"
        >
          {labels.cancel}
        </button>
      </div>
    </form>
  );
}
