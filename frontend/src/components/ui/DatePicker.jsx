import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { formatFrDate, parseFrDate, sameDay } from "../../utils/dateFormat";
import "./DatePicker.css";

const WEEKDAYS = ["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"];
const MONTHS = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

const startOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1);

const buildCells = (viewDate) => {
  const first = startOfMonth(viewDate);
  const startOffset = (first.getDay() + 6) % 7; // Monday-first
  const gridStart = new Date(first);
  gridStart.setDate(first.getDate() - startOffset);

  return Array.from({ length: 42 }, (_, i) => {
    const day = new Date(gridStart);
    day.setDate(gridStart.getDate() + i);
    return day;
  });
};

const CalendarIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="oz-datepicker__icon">
    <rect x="3.5" y="5" width="17" height="15.5" rx="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <path d="M3.5 9.5h17" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <path d="M8 3.5v3.5M16 3.5v3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="8.5" cy="13.5" r="1.1" fill="currentColor" />
    <circle cx="12" cy="13.5" r="1.1" fill="currentColor" />
    <circle cx="15.5" cy="13.5" r="1.1" fill="currentColor" />
  </svg>
);

/**
 * Calendrier OsteoZen. value / onChange = format API jj/mm/aaaa.
 */
const DatePicker = ({
  value = "",
  onChange,
  name,
  required = false,
  className = "form-control form-control-oz",
  id,
  disabled = false,
  readOnly = false,
}) => {
  const autoId = useId();
  const fieldId = id || autoId;
  const rootRef = useRef(null);
  const selected = useMemo(() => parseFrDate(value), [value]);
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => selected || new Date());
  const locked = disabled || readOnly;
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  useEffect(() => {
    if (selected) {
      setViewDate(selected);
    }
  }, [selected]);

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const cells = useMemo(() => buildCells(viewDate), [viewDate]);
  const label = value || "Choisir une date";

  const pick = (day) => {
    if (locked) return;
    onChange?.(formatFrDate(day));
    setOpen(false);
  };

  const shiftMonth = (delta) => {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  return (
    <div
      className={`oz-datepicker ${open ? "is-open" : ""} ${locked ? "is-locked" : ""}`}
      ref={rootRef}
    >
      <input
        type="text"
        name={name}
        id={fieldId}
        value={value}
        required={required}
        readOnly
        tabIndex={-1}
        aria-hidden="true"
        className="oz-datepicker__native"
        onChange={() => {}}
      />

      <button
        type="button"
        className={`oz-datepicker__trigger ${className}`.trim()}
        disabled={locked}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={`${fieldId}-panel`}
        onClick={() => {
          if (!locked) setOpen((v) => !v);
        }}
      >
        <span className={value ? "oz-datepicker__value" : "oz-datepicker__placeholder"}>
          {label}
        </span>
        <CalendarIcon />
      </button>

      {open && !locked && (
        <div
          className="oz-datepicker__panel"
          id={`${fieldId}-panel`}
          role="dialog"
          aria-label="Choisir une date"
        >
          <div className="oz-datepicker__header">
            <button
              type="button"
              className="oz-datepicker__nav"
              aria-label="Mois précédent"
              onClick={() => shiftMonth(-1)}
            >
              ‹
            </button>
            <p className="oz-datepicker__month">
              {MONTHS[viewDate.getMonth()]} {viewDate.getFullYear()}
            </p>
            <button
              type="button"
              className="oz-datepicker__nav"
              aria-label="Mois suivant"
              onClick={() => shiftMonth(1)}
            >
              ›
            </button>
          </div>

          <div className="oz-datepicker__weekdays">
            {WEEKDAYS.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>

          <div className="oz-datepicker__grid">
            {cells.map((day) => {
              const outside = day.getMonth() !== viewDate.getMonth();
              const isSelected = selected && sameDay(day, selected);
              const isToday = sameDay(day, today);
              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  className={[
                    "oz-datepicker__day",
                    outside ? "is-outside" : "",
                    isSelected ? "is-selected" : "",
                    isToday ? "is-today" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => pick(day)}
                >
                  {day.getDate()}
                </button>
              );
            })}
          </div>

          <div className="oz-datepicker__footer">
            <button
              type="button"
              className="oz-datepicker__today"
              onClick={() => pick(today)}
            >
              Aujourd&apos;hui
            </button>
            {value && (
              <button
                type="button"
                className="oz-datepicker__clear"
                onClick={() => {
                  onChange?.("");
                  setOpen(false);
                }}
              >
                Effacer
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DatePicker;
