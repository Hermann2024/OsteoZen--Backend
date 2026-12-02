import React, { useId } from "react";

/** Sélecteur Oui / Non stylé (valeur boolean ou null). */
const BoolChoice = ({ label, name, value, onChange, idPrefix }) => {
  const auto = useId();
  const base = idPrefix || name || auto;
  const yesId = `${base}-oui`;
  const noId = `${base}-non`;

  return (
    <div className="acc-bool">
      <span className="acc-bool__label">{label}</span>
      <div className="acc-bool__group" role="group" aria-label={label}>
        <input
          className="acc-bool__input"
          type="radio"
          name={name}
          id={yesId}
          checked={value === true}
          onChange={() => onChange(true)}
        />
        <label className="acc-bool__opt" htmlFor={yesId}>
          Oui
        </label>
        <input
          className="acc-bool__input"
          type="radio"
          name={name}
          id={noId}
          checked={value === false}
          onChange={() => onChange(false)}
        />
        <label className="acc-bool__opt" htmlFor={noId}>
          Non
        </label>
      </div>
    </div>
  );
};

export default BoolChoice;
