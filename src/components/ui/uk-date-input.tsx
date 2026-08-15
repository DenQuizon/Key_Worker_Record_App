import * as React from "react";

import { formatDateUK, parseUKDateToISO } from "@/lib/date";

import { Input } from "./input";

type UKDateInputProps = {
  id?: string;
  value: string | null;
  onChange: (isoValue: string | null) => void;
  onBlurCommit?: (isoValue: string | null) => void;
  "aria-label"?: string;
  className?: string;
  disabled?: boolean;
};

function formatDateText(value: string, keepTrailingSeparator: boolean) {
  const digits = value.replace(/[^\d]/g, "").slice(0, 8);
  const day = digits.slice(0, 2);
  const month = digits.slice(2, 4);
  const year = digits.slice(4, 8);

  if (digits.length <= 2) {
    return day && (digits.length === 2 && keepTrailingSeparator) ? `${day}/` : day;
  }

  if (digits.length <= 4) {
    return `${day}/${month}${digits.length === 4 && keepTrailingSeparator ? "/" : ""}`;
  }

  return `${day}/${month}/${year}`;
}

export function UKDateInput({
  id,
  value,
  onChange,
  onBlurCommit,
  "aria-label": ariaLabel,
  className,
  disabled,
}: UKDateInputProps) {
  const formattedValue = formatDateUK(value);
  const [text, setText] = React.useState(formattedValue);
  const [prevFormattedValue, setPrevFormattedValue] = React.useState(formattedValue);
  const [hasValidationError, setHasValidationError] = React.useState(false);
  const errorId = React.useId();

  if (formattedValue !== prevFormattedValue) {
    setPrevFormattedValue(formattedValue);
    setText(formattedValue);
    setHasValidationError(false);
  }

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const isDeleting = (event.nativeEvent as InputEvent).inputType?.startsWith("delete") ?? false;
    const nextText = formatDateText(event.target.value, !isDeleting);
    const isoValue = parseUKDateToISO(nextText);

    setText(nextText);

    if (!nextText) {
      setHasValidationError(false);
      onChange(null);
    } else if (isoValue) {
      setHasValidationError(false);
      onChange(isoValue);
    }
  }

  function handleBlur() {
    if (!text) {
      setHasValidationError(false);
      onChange(null);
      onBlurCommit?.(null);
      return;
    }

    const isoValue = parseUKDateToISO(text);
    if (!isoValue) {
      setHasValidationError(true);
      return;
    }

    setHasValidationError(false);
    onChange(isoValue);
    onBlurCommit?.(isoValue);
  }

  return (
    <div className="space-y-1">
      <Input
        aria-describedby={hasValidationError ? errorId : undefined}
        aria-invalid={hasValidationError || undefined}
        aria-label={ariaLabel}
        className={className}
        disabled={disabled}
        id={id}
        inputMode="numeric"
        maxLength={10}
        onBlur={handleBlur}
        onChange={handleChange}
        placeholder="dd/mm/yyyy"
        type="text"
        value={text}
      />
      {hasValidationError && (
        <p className="text-xs text-destructive" id={errorId} role="alert">
          Enter a valid date as dd/mm/yyyy
        </p>
      )}
    </div>
  );
}
