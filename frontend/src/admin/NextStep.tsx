"use client";
// DASH-024: the next step on a lead or project (what + when). Overview lists the ones that are late, due today or missing.
import { useState } from "react";
import { Err, Field, useAction } from "@/components/admin/ui";
import { date } from "@/lib/fmt";

export type NextStepValue = { next_action: string; next_action_on: string | null };

/** "late" before today, "today", or "" for a later date or no date. */
export function nextStepState(on: string | null, today: string) {
  if (!on) return "";
  return on < today ? "late" : on === today ? "today" : "";
}

export function localToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function NextStep({ value, save }: { value: NextStepValue; save: (v: NextStepValue) => Promise<unknown> }) {
  const [edit, setEdit] = useState<{ text: string; on: string } | null>(null);
  const act = useAction();
  const state = nextStepState(value.next_action_on, localToday());
  return (
    <div className="ad-sep">
      <h3>Next step</h3>
      {edit ? (
        <form
          className="ad-form"
          onSubmit={async (e) => {
            e.preventDefault();
            const r = await act.run(() => save({ next_action: edit.text.trim(), next_action_on: edit.on || null }));
            if (r) setEdit(null);
          }}
        >
          <div className="ad-grid2">
            <Field label="What">
              <input className="ad-input" maxLength={200} placeholder="Send the offer, ask for photos…" value={edit.text} onChange={(e) => setEdit({ ...edit, text: e.target.value })} />
            </Field>
            <Field label="When">
              <input className="ad-input" type="date" value={edit.on} onChange={(e) => setEdit({ ...edit, on: e.target.value })} />
            </Field>
          </div>
          <Err>{act.err}</Err>
          <div className="ad-actions">
            <button type="submit" className="ad-btn sm" disabled={act.busy}>
              Save
            </button>
            <button type="button" className="ad-btn sm sec" onClick={() => setEdit(null)}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: value.next_action || value.next_action_on ? "#111318" : "#5B6270" }}>
            {value.next_action || value.next_action_on ? (
              <>
                {value.next_action || "Follow up"}
                {value.next_action_on && (
                  <span className={state === "late" ? "ad-err" : "ad-muted"} style={{ fontSize: 13 }}>
                    {" "}
                    · {state === "late" ? "late, was " : state === "today" ? "today, " : ""}
                    {date(value.next_action_on)}
                  </span>
                )}
              </>
            ) : (
              "No next step yet. Overview lists it after a day."
            )}
          </p>
          <button
            type="button"
            className="ad-btn sm sec"
            style={{ alignSelf: "flex-start" }}
            onClick={() => setEdit({ text: value.next_action, on: value.next_action_on ?? "" })}
          >
            {value.next_action || value.next_action_on ? "Change" : "Set next step"}
          </button>
        </>
      )}
    </div>
  );
}
