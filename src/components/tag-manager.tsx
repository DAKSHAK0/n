"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import type { Tag } from "@/lib/types";

export function TagManager({
  personId,
  tags,
  allTags,
}: {
  personId: string;
  tags: Tag[];
  allTags: Tag[];
}) {
  const router = useRouter();
  const [tagName, setTagName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [removingTagId, setRemovingTagId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const suggestionId = `tag-suggestions-${personId}`;
  const activeTags = new Set(tags.map((tag) => tag.name.toLowerCase()));
  const suggestions = allTags.filter(
    (tag) => !activeTags.has(tag.name.toLowerCase()),
  );

  async function handleAddTag(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await fetch(`/api/people/${personId}/tags`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ tagName }),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(payload.error ?? "Unable to add tag.");
        return;
      }

      setTagName("");
      setSuccessMessage("Tag added.");
      router.refresh();
    } catch {
      setError("Unable to add tag.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRemoveTag(tagId: string) {
    setRemovingTagId(tagId);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await fetch(`/api/people/${personId}/tags`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ tagId }),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(payload.error ?? "Unable to remove tag.");
        return;
      }

      setSuccessMessage("Tag removed.");
      router.refresh();
    } catch {
      setError("Unable to remove tag.");
    } finally {
      setRemovingTagId(null);
    }
  }

  return (
    <div className="glass-panel rounded-[20px] p-6" data-cursor="card">
      <div className="mb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-secondary-accent/85">
          Tags
        </p>
        <h2 className="font-display mt-3 text-xl font-semibold tracking-tight text-foreground">
          Keep the relationship organized
        </h2>
      </div>

      <div className="flex flex-wrap gap-2">
        {tags.length > 0 ? (
          tags.map((tag) => (
            <div
              key={tag.id}
              className="inline-flex items-center gap-2 rounded-full border border-[rgba(0,229,255,0.22)] bg-[rgba(0,229,255,0.08)] px-3 py-1.5 text-sm font-medium text-[#C7FAFF]"
            >
              <span>{tag.name}</span>
              <button
                type="button"
                onClick={() => handleRemoveTag(tag.id)}
                disabled={removingTagId === tag.id}
                data-cursor="interactive"
                className="text-secondary-accent transition hover:text-white disabled:opacity-50"
              >
                Remove
              </button>
            </div>
          ))
        ) : (
          <p className="text-sm text-muted">No tags yet for this person.</p>
        )}
      </div>

      <form onSubmit={handleAddTag} className="mt-6 space-y-3">
        <label className="block space-y-2 text-sm">
          <span className="font-medium text-foreground/88">Add a tag</span>
          <input
            list={suggestionId}
            value={tagName}
            onChange={(event) => setTagName(event.target.value)}
            data-cursor="interactive"
            className="input-shell w-full px-4 outline-none transition"
            placeholder="VIP, Investor, Design Partner"
            required
          />
          <datalist id={suggestionId}>
            {suggestions.map((tag) => (
              <option key={tag.id} value={tag.name} />
            ))}
          </datalist>
        </label>

        {error ? (
          <p className="rounded-2xl border border-[rgba(255,77,141,0.3)] bg-[rgba(255,77,141,0.12)] px-4 py-3 text-sm text-[#FFD2E2]">
            {error}
          </p>
        ) : null}

        {successMessage ? (
          <p className="rounded-2xl border border-[rgba(49,208,170,0.3)] bg-[rgba(49,208,170,0.12)] px-4 py-3 text-sm text-[#D9FFF3]">
            {successMessage}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          data-cursor="interactive"
          className="button-primary rounded-full px-5 py-3 text-sm font-semibold transition disabled:opacity-60"
        >
          {isSubmitting ? "Adding..." : "Add tag"}
        </button>
      </form>
    </div>
  );
}
