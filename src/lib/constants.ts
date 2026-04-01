export const APP_NAME = "People Ledger";

export const INTERACTION_TYPES = [
  { value: "meeting", label: "Meeting" },
  { value: "call", label: "Call" },
  { value: "email", label: "Email" },
  { value: "note", label: "Note" },
  { value: "coffee", label: "Coffee Chat" },
] as const;

export type InteractionTypeValue = (typeof INTERACTION_TYPES)[number]["value"];

export const INTERACTION_TYPE_VALUES = new Set<string>(
  INTERACTION_TYPES.map((type) => type.value),
);
