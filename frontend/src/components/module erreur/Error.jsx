import React from "react";
import { Link } from "react-router-dom";
import logoMassage from "../../assets/logoMassage.png";

const Error = () => {
  return (
    <div
      className="oz-page"
      style={{
        minHeight: "70vh",
        display: "grid",
        placeItems: "center",
        textAlign: "center",
      }}
    >
      <div>
        <img src={logoMassage} alt="" style={{ width: 72, marginBottom: 12 }} />
        <p
          className="oz-display"
          style={{
            margin: 0,
            fontSize: "clamp(3rem, 8vw, 5rem)",
            fontWeight: 800,
            letterSpacing: "-0.05em",
            color: "var(--oz-ink)",
          }}
        >
          404
        </p>
        <h1 className="oz-page__title" style={{ marginTop: "0.4rem" }}>
          Page introuvable
        </h1>
        <p className="oz-page__sub">
          Cette adresse n&apos;existe pas dans OsteoZen.
        </p>
        <Link to="/" className="btn btn-oz-primary mt-3">
          Retour à l&apos;accueil
        </Link>
      </div>
    </div>
  );
};

export default Error;
