import React from "react";
import { Link, useNavigate } from "react-router-dom";

/**
 * Bouton retour OsteoZen.
 * - `to` : navigation React Router
 * - `onClick` : retour local (ex. fermer un détail patient)
 * - sinon : historique navigateur
 */
const BackNav = ({
  to,
  onClick,
  label = "Retour",
  className = "",
  size = "sm",
  variant = "secondary",
}) => {
  const navigate = useNavigate();
  const tone = variant === "ghost" ? "btn-oz-ghost" : "btn-oz-secondary";
  const classes = `oz-back btn ${tone} ${size === "sm" ? "btn-sm" : ""} ${className}`.trim();

  if (typeof onClick === "function") {
    return (
      <button type="button" className={classes} onClick={onClick}>
        <span className="oz-back__chevron" aria-hidden="true">
          ←
        </span>
        <span>{label}</span>
      </button>
    );
  }

  if (to) {
    return (
      <Link to={to} className={classes}>
        <span className="oz-back__chevron" aria-hidden="true">
          ←
        </span>
        <span>{label}</span>
      </Link>
    );
  }

  return (
    <button type="button" className={classes} onClick={() => navigate(-1)}>
      <span className="oz-back__chevron" aria-hidden="true">
        ←
      </span>
      <span>{label}</span>
    </button>
  );
};

export default BackNav;
