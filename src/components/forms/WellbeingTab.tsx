"use client";

import { PersonStanding, Pill, ShowerHead, UtensilsCrossed } from "lucide-react";

import type { MonthlyFormTabProps } from "@/components/forms/types";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const fields = [
  "feeling_response",
  "feeling_icon_selected",
  "happy_response",
  "care_icon_selected",
  "other_notes",
] as const;

const feelingOptions = [
  { icon: "🙂", label: "Happy", response: "I am happy here." },
  { icon: "😞", label: "Sad", response: "I am not feeling great today." },
  { icon: "👍", label: "Thumbs up", response: "I am happy with how things are going." },
  { icon: "👎", label: "Thumbs down", response: "I am not happy with how things are going." },
] as const;

const careOptions = [
  { icon: "🙂", label: "Happy", response: "I am happy with my care and support." },
  { icon: "😞", label: "Sad", response: "I am not happy with my care and support at the moment." },
  { icon: "👍", label: "Thumbs up", response: "I am happy with my care and support." },
  { icon: "👎", label: "Thumbs down", response: "I am not happy with my care and support at the moment." },
] as const;

const careContexts = [
  { Icon: PersonStanding, label: "Mobility & Moving" },
  { Icon: Pill, label: "Medication" },
  { Icon: ShowerHead, label: "Bathing & Personal Care" },
  { Icon: Pill, label: "Tablets" },
  { Icon: UtensilsCrossed, label: "Meals" },
] as const;

type IconOption = {
  icon: string;
  label: string;
  response: string;
};

function MoodButtons({
  options,
  selected,
  onSelect,
}: {
  options: readonly IconOption[];
  selected: string;
  onSelect: (option: IconOption) => void;
}) {
  return (
    <div className="flex flex-wrap gap-3">
      {options.map((option) => (
        <Button
          aria-label={option.label}
          className={cn("size-14 p-0 text-3xl", selected === option.icon && "ring-2 ring-primary ring-offset-2")}
          key={option.icon}
          onClick={() => onSelect(option)}
          type="button"
          variant="outline"
        >
          <span aria-hidden="true">{option.icon}</span>
        </Button>
      ))}
    </div>
  );
}

export function WellbeingTab({ form, onChange, onSave, saving, message }: MonthlyFormTabProps) {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <div>
          <h2 className="font-medium">How are you feeling?</h2>
          <p className="text-sm text-muted-foreground">Choose an icon to add a starting response, then edit it in your own words if needed.</p>
        </div>
        <MoodButtons
          onSelect={(option) => {
            onChange("feeling_icon_selected", option.icon);
            onChange("feeling_response", option.response);
          }}
          options={feelingOptions}
          selected={form.feeling_icon_selected}
        />
        <div className="space-y-2">
          <Label htmlFor="feeling_response">Response</Label>
          <Textarea id="feeling_response" onChange={(event) => onChange("feeling_response", event.target.value)} value={form.feeling_response} />
        </div>
      </section>

      <section className="space-y-4 border-t pt-6">
        <div>
          <h2 className="font-medium">Are you happy with your care and support?</h2>
          <p className="text-sm text-muted-foreground">Think about the areas below when sharing your response.</p>
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Care and support areas">
          {careContexts.map(({ Icon, label }) => (
            <span className="inline-flex items-center gap-1.5 rounded-full border bg-muted/40 px-3 py-1.5 text-sm" key={label}>
              <Icon aria-hidden="true" className="size-4" />
              {label}
            </span>
          ))}
        </div>
        <MoodButtons
          onSelect={(option) => {
            onChange("care_icon_selected", option.icon);
            onChange("happy_response", option.response);
          }}
          options={careOptions}
          selected={form.care_icon_selected}
        />
        <div className="space-y-2">
          <Label htmlFor="happy_response">Response</Label>
          <Textarea id="happy_response" onChange={(event) => onChange("happy_response", event.target.value)} value={form.happy_response} />
        </div>
      </section>

      <section className="space-y-2 border-t pt-6">
        <Label htmlFor="other_notes">Any Other Actions / Notes</Label>
        <Textarea id="other_notes" onChange={(event) => onChange("other_notes", event.target.value)} value={form.other_notes} />
      </section>

      <div className="flex items-center gap-3">
        <Button disabled={saving} onClick={() => void onSave("Wellbeing", [...fields])}>{saving ? "Saving..." : "Save wellbeing"}</Button>
        {message && <span className="text-sm text-muted-foreground">{message}</span>}
      </div>
    </div>
  );
}
