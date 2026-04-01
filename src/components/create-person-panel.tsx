"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState } from "react";

type FormState = {
  full_name: string;
  company: string;
  role: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  notes: string;
};

const initialState: FormState = {
  full_name: "",
  company: "",
  role: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  notes: "",
};

export function CreatePersonPanel({
  buttonLabel = "Add person",
}: {
  buttonLabel?: string;
}) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [formState, setFormState] = useState<FormState>(initialState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateField =
    (field: keyof FormState) =>
    (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
      setFormState((current) => ({
        ...current,
        [field]: event.target.value,
      }));
    };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/people", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formState),
      });

      const payload = (await response.json()) as {
        error?: string;
        person?: { id: string };
      };

      if (!response.ok || !payload.person) {
        setError(payload.error ?? "Unable to create person.");
        return;
      }

      setFormState(initialState);
      setIsOpen(false);
      router.push(`/people/${payload.person.id}`);
    } catch {
      setError("Unable to create person.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => {
          setIsOpen((current) => {
            const nextValue = !current;

            if (!nextValue) {
              setFormState(initialState);
            }

            return nextValue;
          });
          setError(null);
        }}
        data-cursor="interactive"
        className="button-primary rounded-full px-5 py-3 text-sm font-semibold transition"
      >
        {isOpen ? "Close form" : buttonLabel}
      </button>

      {isOpen ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="glass-panel rounded-[20px] p-6"
          data-cursor="card"
        >
          <div className="mb-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-secondary-accent/85">
              New contact
            </p>
            <h3 className="font-display mt-3 text-2xl font-semibold tracking-tight text-foreground">
              Add a person to your CRM
            </h3>
            <p className="mt-3 text-sm leading-6 text-muted">
              Capture the basics now so interactions and follow-ups have a home.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2 text-sm">
                <span className="font-medium text-foreground/88">Full name</span>
                <input
                  value={formState.full_name}
                  onChange={updateField("full_name")}
                  data-cursor="interactive"
                  className="input-shell w-full px-4 outline-none transition"
                  placeholder="Maya Brooks"
                  required
                />
              </label>

              <label className="space-y-2 text-sm">
                <span className="font-medium text-foreground/88">Company</span>
                <input
                  value={formState.company}
                  onChange={updateField("company")}
                  data-cursor="interactive"
                  className="input-shell w-full px-4 outline-none transition"
                  placeholder="Northline"
                />
              </label>

              <label className="space-y-2 text-sm">
                <span className="font-medium text-foreground/88">Role</span>
                <input
                  value={formState.role}
                  onChange={updateField("role")}
                  data-cursor="interactive"
                  className="input-shell w-full px-4 outline-none transition"
                  placeholder="Head of Product"
                />
              </label>

              <label className="space-y-2 text-sm">
                <span className="font-medium text-foreground/88">Location</span>
                <input
                  value={formState.location}
                  onChange={updateField("location")}
                  data-cursor="interactive"
                  className="input-shell w-full px-4 outline-none transition"
                  placeholder="Bangalore"
                />
              </label>

              <label className="space-y-2 text-sm">
                <span className="font-medium text-foreground/88">Email</span>
                <input
                  type="email"
                  value={formState.email}
                  onChange={updateField("email")}
                  data-cursor="interactive"
                  className="input-shell w-full px-4 outline-none transition"
                  placeholder="maya@northline.com"
                />
              </label>

              <label className="space-y-2 text-sm">
                <span className="font-medium text-foreground/88">Phone</span>
                <input
                  value={formState.phone}
                  onChange={updateField("phone")}
                  data-cursor="interactive"
                  className="input-shell w-full px-4 outline-none transition"
                  placeholder="+91 98xxxxxx"
                />
              </label>

              <label className="space-y-2 text-sm md:col-span-2">
                <span className="font-medium text-foreground/88">LinkedIn</span>
                <input
                  value={formState.linkedin}
                  onChange={updateField("linkedin")}
                  data-cursor="interactive"
                  className="input-shell w-full px-4 outline-none transition"
                  placeholder="https://linkedin.com/in/maya-brooks"
                />
              </label>
            </div>

            <label className="block space-y-2 text-sm">
              <span className="font-medium text-foreground/88">Relationship notes</span>
              <textarea
                value={formState.notes}
                onChange={updateField("notes")}
                rows={4}
                data-cursor="interactive"
                className="input-shell w-full px-4 py-3 outline-none transition"
                placeholder="Where you met, context worth remembering, or what matters to them."
              />
            </label>

            {error ? (
              <p className="rounded-2xl border border-[rgba(255,77,141,0.3)] bg-[rgba(255,77,141,0.12)] px-4 py-3 text-sm text-[#FFD2E2]">
                {error}
              </p>
            ) : null}

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={isSubmitting}
                data-cursor="interactive"
                className="button-primary rounded-full px-5 py-3 text-sm font-semibold transition disabled:opacity-60"
              >
                {isSubmitting ? "Creating..." : "Create person"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setFormState(initialState);
                  setError(null);
                }}
                data-cursor="interactive"
                className="button-secondary rounded-full px-5 py-3 text-sm font-medium transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      ) : null}
    </div>
  );
}
