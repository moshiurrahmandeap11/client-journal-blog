"use client";

import { Check, ChevronDown } from "lucide-react";
import { KeyboardEvent, useEffect, useId, useRef, useState } from "react";

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
}

export interface SharedSelectProps<T extends string = string> {
  label?: string;
  value: T;
  onChange: (value: T) => void;
  options: Array<SelectOption<T>>;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  containerClassName?: string;
}

export function SharedSelect<T extends string = string>({
  label,
  value,
  onChange,
  options,
  placeholder = "Select...",
  required = false,
  disabled = false,
  className = "",
  containerClassName = "",
}: SharedSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const listboxId = useId();

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [open]);

  const toggleOpen = () => {
    if (disabled) return;
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        const currentIdx = options.findIndex((opt) => opt.value === value);
        setHighlightedIndex(currentIdx >= 0 ? currentIdx : 0);
      }
      return next;
    });
  };

  const handleSelect = (optionValue: T) => {
    onChange(optionValue);
    setOpen(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    if (e.key === "Escape") {
      setOpen(false);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        const currentIdx = options.findIndex((opt) => opt.value === value);
        setHighlightedIndex(currentIdx >= 0 ? currentIdx : 0);
      } else {
        setHighlightedIndex((prev) => (prev + 1) % options.length);
      }
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        const currentIdx = options.findIndex((opt) => opt.value === value);
        setHighlightedIndex(currentIdx >= 0 ? currentIdx : options.length - 1);
      } else {
        setHighlightedIndex((prev) => (prev - 1 + options.length) % options.length);
      }
      return;
    }

    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!open) {
        toggleOpen();
      } else if (highlightedIndex >= 0 && options[highlightedIndex]) {
        handleSelect(options[highlightedIndex].value);
      }
    }
  };

  return (
    <div ref={rootRef} className={`relative flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <span className="font-mono text-xs text-muted">
          {label}
          {required && (
            <span className="ml-0.5 text-press" aria-hidden="true">
              *
            </span>
          )}
        </span>
      )}

      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={toggleOpen}
        onKeyDown={handleKeyDown}
        className={`flex h-10 w-full items-center justify-between gap-2 border px-3 text-left text-xs text-foreground outline-none transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${
          open
            ? "border-accent bg-background"
            : "border-border bg-background hover:border-accent/60 focus-visible:border-accent"
        } ${className}`}
      >
        <span className={selectedOption ? "truncate text-foreground" : "truncate text-muted"}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-muted transition-transform duration-150 ${
            open ? "rotate-180 text-accent" : ""
          }`}
          strokeWidth={1.6}
        />
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute top-full right-0 left-0 z-30 mt-1 max-h-60 overflow-y-auto rounded-xl border border-border bg-surface p-1 shadow-md"
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isHighlighted = index === highlightedIndex;
            return (
              <li key={option.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onClick={() => handleSelect(option.value)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-accent text-accent-foreground"
                      : isHighlighted
                        ? "bg-background text-foreground"
                        : "text-foreground hover:bg-background"
                  }`}
                >
                  <span className="flex flex-col">
                    <span>{option.label}</span>
                    {option.description && (
                      <span
                        className={`font-mono text-[10px] ${
                          isSelected ? "text-accent-foreground/80" : "text-muted"
                        }`}
                      >
                        {option.description}
                      </span>
                    )}
                  </span>
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
