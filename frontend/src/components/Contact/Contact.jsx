import React from "react";
import NavBar from "../header/NavBar";
import BackNav from "../ui/BackNav";

const Contact = () => {
  return (
    <div className="oz-page">
      <NavBar role="PRATICIEN" />
      <div className="oz-panel oz-page-narrow">
        <div className="oz-panel__head">
          <div>
            <h1 className="oz-page__title">Contact</h1>
            <p className="oz-page__sub">
              Une question sur votre compte ou votre cabinet&nbsp;?
            </p>
          </div>
          <BackNav to="/dashboard" />
        </div>

        <div className="contact-card">
          <section className="oz-form__section">
            <h2 className="oz-form__section-title">Support</h2>
            <p className="oz-page__sub" style={{ margin: 0 }}>
              Pour toute demande particulière, écrivez à l&apos;équipe
              OsteoZen. Nous répondons généralement sous 48&nbsp;h ouvrées.
            </p>
            <a
              className="contact-card__mail"
              href="mailto:administrateur@patientmanager.com"
            >
              administrateur@patientmanager.com
            </a>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Contact;
