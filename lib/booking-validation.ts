import { content, type Language } from "@/lib/content";
import { isUuid } from "@/lib/uuid";
import { isValidEmail } from "@/lib/contact-validation";

export type BookingInput = {
  slotId: string;
  name: string;
  email: string;
  topic: string;
};

export type BookingField = "slotId" | "name" | "email" | "topic";

export type BookingErrors = Partial<Record<BookingField, string>>;

export const MAX_NAME_LENGTH = 80;
export const MAX_EMAIL_LENGTH = 254;
export const MAX_TOPIC_LENGTH = 200;

export function parseBookingInput(
  obj: Record<string, unknown>,
  lang: Language,
): { ok: true; data: BookingInput } | { ok: false; errors: BookingErrors } {
  const messages = content[lang].booking.errors;
  const errors: BookingErrors = {};

  const rawSlotId = obj.slotId;
  const rawName = obj.name;
  const rawEmail = obj.email;
  const rawTopic = obj.topic;

  if (typeof rawSlotId !== "string") {
    errors.slotId = messages.slotString;
  }
  if (typeof rawName !== "string") {
    errors.name = messages.nameString;
  }
  if (typeof rawEmail !== "string") {
    errors.email = messages.emailString;
  }
  if (typeof rawTopic !== "string") {
    errors.topic = messages.topicString;
  }
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  const data = {
    slotId: (rawSlotId as string).trim(),
    name: (rawName as string).trim(),
    email: (rawEmail as string).trim().toLowerCase(),
    topic: (rawTopic as string).trim(),
  };

  if (data.slotId === "" || !isUuid(data.slotId)) {
    errors.slotId = messages.slotInvalid;
  }

  if (data.name === "") {
    errors.name = messages.nameEmpty;
  } else if (data.name.length > MAX_NAME_LENGTH) {
    errors.name = messages.nameLength;
  }

  if (data.email === "") {
    errors.email = messages.emailEmpty;
  } else if (data.email.length > MAX_EMAIL_LENGTH) {
    errors.email = messages.emailLength;
  } else if (!isValidEmail(data.email)) {
    errors.email = messages.emailFormat;
  }

  if (data.topic === "") {
    errors.topic = messages.topicEmpty;
  } else if (data.topic.length > MAX_TOPIC_LENGTH) {
    errors.topic = messages.topicLength;
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return { ok: true, data };
}
