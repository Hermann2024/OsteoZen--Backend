import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import NavBar from "../header/NavBar";
import api from "../../api/client";
import { getUserRole } from "../../utils/auth";
import Swal from "sweetalert2";
import BackNav from "../ui/BackNav";
import "./SaaS.css";

const statusLabel = (status) => {
  const map = {
    ACTIVE: "Actif",
    TRIALING: "Essai",
    PAST_DUE: "Impayé",
    CANCELED: "Résilié",
    NONE: "Aucun",
  };
  return map[status] || status || "—";
};

const Organisation = () => {
  const [org, setOrg] = useState(null);
  const [plans, setPlans] = useState([]);
  const [billingEnabled, setBillingEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [checkoutFlash, setCheckoutFlash] = useState(null);
  const [redirecting, setRedirecting] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  const load = async () => {
    setLoading(true);
    try {
      const [orgRes, plansRes, billingRes] = await Promise.all([
        api.get("/api/saas/organisation"),
        api.get("/api/saas/plans"),
        api.get("/api/saas/billing/config").catch(() => ({ data: { enabled: false } })),
      ]);
      setOrg(orgRes.data);
      setPlans(plansRes.data || []);
      setBillingEnabled(Boolean(billingRes.data?.enabled));
    } catch (e) {
      Swal.fire({
        title: "Erreur",
        text: "Impossible de charger l'organisation",
        icon: "error",
        customClass: { popup: "oz-swal", confirmButton: "btn btn-oz-primary" },
        buttonsStyling: false,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const checkout = searchParams.get("checkout");
    const sessionId = searchParams.get("session_id");
    if (checkout !== "success" || !sessionId) {
      if (checkout === "cancel") {
        setCheckoutFlash({
          type: "cancel",
          title: "Paiement annulé",
          text: "Aucun prélèvement n’a été effectué. Vous pouvez reprendre quand vous voulez.",
        });
        setSearchParams({}, { replace: true });
      }
      return;
    }
    (async () => {
      try {
        await api.get(`/api/saas/billing/session`, { params: { session_id: sessionId } });
        await load();
        setCheckoutFlash({
          type: "success",
          title: "Paiement confirmé",
          text: "Votre offre a été mise à jour. Merci — la facturation Stripe est active.",
        });
      } catch (e) {
        setCheckoutFlash({
          type: "error",
          title: "Confirmation impossible",
          text: "Le paiement Stripe n’a pas pu être synchronisé. Réessayez ou ouvrez le portail.",
        });
      } finally {
        setSearchParams({}, { replace: true });
      }
    })();
  }, [searchParams]);

  const billingErrorMessage = (e, fallback) =>
    e?.response?.headers?.["error-message"] ||
    e?.response?.data?.message ||
    e?.response?.data?.error ||
    fallback;

  const changePlan = async (planCode) => {
    const plan = plans.find((p) => p.code === planCode);
    if (!plan) return;

    if (plan.prixMensuelCentimes > 0 && billingEnabled) {
      setBusy(true);
      setRedirecting(true);
      try {
        const res = await api.post("/api/saas/billing/checkout", { planCode });
        const url = res.data?.checkoutUrl;
        if (!url) throw new Error("URL checkout manquante");
        window.location.href = url;
      } catch (e) {
        setRedirecting(false);
        Swal.fire({
          title: "Paiement",
          text: billingErrorMessage(e, "Impossible de démarrer le paiement Stripe"),
          icon: "error",
          customClass: { popup: "oz-swal", confirmButton: "btn btn-oz-primary" },
          buttonsStyling: false,
        });
        setBusy(false);
      }
      return;
    }

    try {
      setBusy(true);
      const res = await api.put(`/api/saas/organisation/plan/${planCode}`);
      setOrg(res.data);
      setCheckoutFlash({
        type: "success",
        title: "Offre mise à jour",
        text: `Vous êtes maintenant sur l’offre ${res.data?.planNom || planCode}.`,
      });
    } catch (e) {
      Swal.fire({
        title: "Erreur",
        text: billingErrorMessage(e, "Changement d'offre impossible"),
        icon: "error",
        customClass: { popup: "oz-swal", confirmButton: "btn btn-oz-primary" },
        buttonsStyling: false,
      });
    } finally {
      setBusy(false);
    }
  };

  const openPortal = async () => {
    setBusy(true);
    setRedirecting(true);
    try {
      const res = await api.post("/api/saas/billing/portal");
      const url = res.data?.portalUrl;
      if (!url) throw new Error("URL portail manquante");
      window.location.href = url;
    } catch (e) {
      setRedirecting(false);
      Swal.fire({
        title: "Facturation",
        text: billingErrorMessage(
          e,
          "Portail indisponible. Souscrivez d'abord une offre payante."
        ),
        icon: "error",
        customClass: { popup: "oz-swal", confirmButton: "btn btn-oz-primary" },
        buttonsStyling: false,
      });
      setBusy(false);
    }
  };

  if (loading) {
    return <div className="oz-loading">Chargement...</div>;
  }

  const hasStripeCustomer = Boolean(org?.stripeLinked || org?.stripeCustomerId);
  const status = org?.subscriptionStatus || "NONE";

  return (
    <div className="saas-org-page">
      <NavBar role={getUserRole()} />

      {redirecting && (
        <div className="billing-redirect" role="status" aria-live="polite">
          <div className="billing-redirect__card">
            <div className="billing-redirect__spinner" aria-hidden="true" />
            <p className="billing-redirect__brand">OsteoZen</p>
            <h2>Redirection vers Stripe</h2>
            <p>Paiement sécurisé — ne fermez pas cette fenêtre.</p>
          </div>
        </div>
      )}

      <div className="saas-org-panel">
        <header className="billing-hero">
          <div>
            <BackNav to="/dashboard" />
            <p className="billing-hero__eyebrow">Mon cabinet</p>
            <h1>{org?.nom}</h1>
            <p className="billing-hero__sub">
              Abonnement, quotas et facturation Stripe au même endroit.
            </p>
          </div>
          <div className={`billing-status billing-status--${String(status).toLowerCase()}`}>
            <span className="billing-status__dot" aria-hidden="true" />
            <div>
              <strong>{org?.planNom || org?.planCode || "—"}</strong>
              <small>{statusLabel(status)}</small>
            </div>
          </div>
        </header>

        {checkoutFlash && (
          <div
            className={`billing-flash billing-flash--${checkoutFlash.type}`}
            role="status"
          >
            <div>
              <strong>{checkoutFlash.title}</strong>
              <p>{checkoutFlash.text}</p>
            </div>
            <button
              type="button"
              className="billing-flash__close"
              onClick={() => setCheckoutFlash(null)}
              aria-label="Fermer"
            >
              ×
            </button>
          </div>
        )}

        <section className="billing-summary" aria-label="Résumé facturation">
          <div className="billing-summary__card">
            <span className="billing-summary__label">Patients</span>
            <p className="billing-summary__value">
              {org?.patientsCount}
              <small> / {org?.maxPatients}</small>
            </p>
          </div>
          <div className="billing-summary__card">
            <span className="billing-summary__label">Praticiens</span>
            <p className="billing-summary__value">
              {org?.praticiensCount}
              <small> / {org?.maxPraticiens}</small>
            </p>
          </div>
          <div className="billing-summary__card billing-summary__card--pay">
            <span className="billing-summary__label">Paiement</span>
            {billingEnabled ? (
              hasStripeCustomer ? (
                <>
                  <p className="billing-summary__value billing-summary__value--sm">
                    Stripe lié
                  </p>
                  <button
                    type="button"
                    className="btn btn-oz-primary billing-summary__cta"
                    disabled={busy}
                    onClick={openPortal}
                  >
                    Gérer la facturation
                  </button>
                </>
              ) : (
                <>
                  <p className="billing-summary__value billing-summary__value--sm">
                    Non liée
                  </p>
                  <p className="billing-summary__hint">
                    Choisissez une offre payante pour activer Stripe.
                  </p>
                  <button
                    type="button"
                    className="btn billing-btn-ghost"
                    disabled={busy}
                    onClick={openPortal}
                  >
                    Ouvrir le portail
                  </button>
                </>
              )
            ) : (
              <p className="billing-summary__hint">Stripe non configuré</p>
            )}
          </div>
        </section>

        <section className="billing-plans" aria-label="Changer d'offre">
          <div className="billing-plans__head">
            <h2>Changer d&apos;offre</h2>
            <p>
              {billingEnabled
                ? "Les offres payantes ouvrent un checkout Stripe sécurisé."
                : "Sélectionnez une offre pour votre cabinet."}
            </p>
          </div>

          <div className="saas-plans__grid billing-plans__grid">
            {plans.map((plan) => {
              const isCurrent = org?.planCode === plan.code;
              const isPaid = plan.prixMensuelCentimes > 0;
              const featured = plan.code === "PRO";
              return (
                <article
                  key={plan.code}
                  className={[
                    "saas-plan-card",
                    "billing-plan",
                    featured ? "is-featured" : "",
                    isCurrent ? "is-current" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <div className="billing-plan__top">
                    <h3>{plan.nom}</h3>
                    {isCurrent && <span className="billing-badge">Offre actuelle</span>}
                    {!isCurrent && featured && (
                      <span className="billing-badge billing-badge--accent">Populaire</span>
                    )}
                  </div>
                  <p className="saas-plan-card__price">
                    {isPaid
                      ? `${plan.prixMensuelCentimes / 100} €`
                      : "Gratuit"}
                    {isPaid && <span className="saas-plan-card__period"> / mois</span>}
                  </p>
                  <p className="saas-plan-card__desc">{plan.description}</p>
                  <ul className="billing-plan__meta">
                    <li>Jusqu&apos;à {plan.maxPatients} patients</li>
                    <li>Jusqu&apos;à {plan.maxPraticiens} praticien{plan.maxPraticiens > 1 ? "s" : ""}</li>
                    {isPaid && billingEnabled && <li>Paiement Stripe mensuel</li>}
                  </ul>
                  <button
                    type="button"
                    className={`btn w-100 ${isCurrent ? "billing-btn-muted" : "btn-oz-primary"}`}
                    disabled={busy || isCurrent}
                    onClick={() => changePlan(plan.code)}
                  >
                    {isCurrent
                      ? "Offre actuelle"
                      : isPaid && billingEnabled
                        ? "Payer avec Stripe"
                        : "Sélectionner"}
                  </button>
                  {isPaid && billingEnabled && !isCurrent && (
                    <p className="billing-plan__secure">Paiement sécurisé · annulation possible</p>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Organisation;
