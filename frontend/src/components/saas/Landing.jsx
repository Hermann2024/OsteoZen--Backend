import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import logoMassage from "../../assets/logoMassage.png";
import api from "../../api/client";
import "./SaaS.css";

const Landing = () => {
  const [plans, setPlans] = useState([]);

  useEffect(() => {
    api
      .get("/api/saas/plans")
      .then((res) => setPlans(res.data || []))
      .catch(() => setPlans([]));
  }, []);

  const formatPrice = (cents) => {
    if (!cents) return "Sur devis";
    return `${(cents / 100).toFixed(0)} €`;
  };

  const parseFeatures = (featuresJson) => {
    try {
      const parsed = JSON.parse(featuresJson || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  return (
    <div className="saas-landing">
      <section className="saas-hero-plane">
        <header className="saas-nav">
          <img src={logoMassage} alt="OsteoZen" className="saas-nav__logo" />
          <div className="saas-nav__actions">
            <Link to="/login" className="saas-nav__link">
              Connexion
            </Link>
            <Link to="/signup" className="btn btn-oz-primary">
              Démarrer
            </Link>
          </div>
        </header>

        <div className="saas-hero">
          <p className="saas-hero__brand">OsteoZen</p>
          <h1>Le dossier patient pensé pour l&apos;ostéopathie</h1>
          <p className="saas-hero__lead">
            Patients, consultations et schéma corporel — dans un espace sécurisé
            pour votre cabinet.
          </p>
          <div className="saas-hero__cta">
            <Link to="/signup" className="btn btn-oz-primary btn-lg">
              Créer mon cabinet
            </Link>
            <a href="#offres" className="btn btn-oz-ghost btn-lg">
              Voir les tarifs
            </a>
          </div>
        </div>
      </section>

      <section className="saas-practice">
        <div className="saas-practice__copy">
          <h2>Une journée de cabinet, sans friction</h2>
          <p>
            Retrouvez l&apos;historique, notez la séance et localisez les zones
            douloureuses en quelques gestes — sans quitter le fil de la consultation.
          </p>
        </div>
        <div className="saas-practice__visual" aria-hidden="true" />
      </section>

      <section id="offres" className="saas-plans">
        <h2>Tarifs</h2>
        <p>Un abonnement simple, adapté à la taille de votre activité</p>
        <p className="billing-landing-note">
          Paiement sécurisé Stripe · sans engagement affiché à l&apos;inscription
        </p>
        <div className="saas-plans__grid">
          {plans.map((plan) => (
            <article
              key={plan.code}
              className={`saas-plan-card billing-plan ${plan.code === "PRO" ? "is-featured" : ""}`}
            >
              <div className="billing-plan__top">
                <h3>{plan.nom}</h3>
                {plan.code === "PRO" && (
                  <span className="billing-badge billing-badge--accent">Populaire</span>
                )}
              </div>
              <p className="saas-plan-card__price">
                {formatPrice(plan.prixMensuelCentimes)}
                {plan.prixMensuelCentimes > 0 && (
                  <span className="saas-plan-card__period"> / mois</span>
                )}
              </p>
              <p className="saas-plan-card__desc">{plan.description}</p>
              <ul>
                {parseFeatures(plan.featuresJson).map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
              <Link
                to={`/signup?plan=${plan.code}`}
                className="btn btn-oz-primary w-100"
              >
                {plan.prixMensuelCentimes > 0
                  ? `Commencer — ${plan.nom}`
                  : `Choisir ${plan.nom}`}
              </Link>
              {plan.prixMensuelCentimes > 0 && (
                <p className="billing-plan__secure">Checkout Stripe après création du compte</p>
              )}
            </article>
          ))}
        </div>
      </section>

      <footer className="saas-footer">
        <img src={logoMassage} alt="" className="saas-footer__logo" />
        <span>OsteoZen</span>
      </footer>
    </div>
  );
};

export default Landing;
