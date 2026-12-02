import React, { useId } from "react";

/** Groupe d’options (radio) en pastilles OsteoZen. */
const ChoiceGroup = ({ label, name, value, onChange, options = [], required = false }) => {
  const auto = useId();
  const base = name || auto;

  return (
    <div className="oz-choice">
      {label && <p className="oz-choice__label">{label}</p>}
      <div className="oz-choice__group" role="radiogroup" aria-label={label || name}>
        {options.map((opt) => {
          const id = `${base}-${String(opt.value).replace(/\s+/g, "-")}`;
          return (
            <React.Fragment key={id}>
              <input
                className="oz-choice__input"
                type="radio"
                name={base}
                id={id}
                value={opt.value}
                required={required}
                checked={value === opt.value}
                onChange={() => onChange(opt.value)}
              />
              <label className="oz-choice__opt" htmlFor={id}>
                {opt.label}
              </label>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default ChoiceGroup;
