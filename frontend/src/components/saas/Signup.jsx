import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Swal from "sweetalert2";
import logoMassage from "../../assets/logoMassage.png";
import api from "../../api/client";
import "./SaaS.css";

const Signup = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [plans, setPlans] = useState([]);
  const [form, setForm] = useState({
    nomCabinet: "",
    nom: "",
    prenom: "",
    email: "",
    tel: "",
    password: "",
    nomVille: "",
    codePostal: "",
    numAdeli: "",
    planCode: params.get("plan") || "STARTER",
  });

  useEffect(() => {
    api.get("/api/saas/plans").then((res) => setPlans(res.data || []));
  }, []);

  const onChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/api/saas/signup", form);
      await Swal.fire("Cabinet créé", "Vous pouvez maintenant vous connecter", "success");
      navigate("/login");
    } catch (error) {
      const msg =
        error.response?.headers?.["error-message"] ||
        error.response?.data?.message ||
        "Impossible de créer le compte";
      Swal.fire("Erreur", String(msg), "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="saas-signup">
      <div className="saas-signup__card">
        <img src={logoMassage} alt="OsteoZen" className="saas-signup__logo" />
        <h1>Créer mon cabinet</h1>
        <p>Quelques infos pour ouvrir votre espace OsteoZen</p>

        <form onSubmit={onSubmit} className="saas-signup__form">
          <label className="form-label">Nom du cabinet</label>
          <input
            className="form-control form-control-oz"
            name="nomCabinet"
            value={form.nomCabinet}
            onChange={onChange}
            required
          />

          <div className="row g-2">
            <div className="col-md-6">
              <label className="form-label">Nom</label>
              <input
                className="form-control form-control-oz"
                name="nom"
                value={form.nom}
                onChange={onChange}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Prénom</label>
              <input
                className="form-control form-control-oz"
                name="prenom"
                value={form.prenom}
                onChange={onChange}
                required
              />
            </div>
          </div>

          <label className="form-label">Email</label>
          <input
            type="email"
            className="form-control form-control-oz"
            name="email"
            value={form.email}
            onChange={onChange}
            required
          />

          <label className="form-label">Mot de passe</label>
          <input
            type="password"
            className="form-control form-control-oz"
            name="password"
            minLength={8}
            value={form.password}
            onChange={onChange}
            required
          />

          <div className="row g-2">
            <div className="col-md-6">
              <label className="form-label">Ville</label>
              <input
                className="form-control form-control-oz"
                name="nomVille"
                value={form.nomVille}
                onChange={onChange}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Code postal</label>
              <input
                className="form-control form-control-oz"
                name="codePostal"
                value={form.codePostal}
                onChange={onChange}
              />
            </div>
          </div>

          <label className="form-label">Téléphone</label>
          <input
            className="form-control form-control-oz"
            name="tel"
            value={form.tel}
            onChange={onChange}
          />

          <label className="form-label">N° ADELI (optionnel)</label>
          <input
            className="form-control form-control-oz"
            name="numAdeli"
            value={form.numAdeli}
            onChange={onChange}
          />

          <fieldset className="billing-plan-picker">
            <legend className="form-label">Offre</legend>
            <div className="billing-plan-picker__grid">
              {plans.map((plan) => {
                const selected = form.planCode === plan.code;
                const paid = plan.prixMensuelCentimes > 0;
                return (
                  <label
                    key={plan.code}
                    className={`billing-plan-picker__option ${selected ? "is-selected" : ""}`}
                  >
                    <input
                      type="radio"
                      name="planCode"
                      value={plan.code}
                      checked={selected}
                      onChange={onChange}
                    />
                    <span className="billing-plan-picker__name">{plan.nom}</span>
                    <span className="billing-plan-picker__price">
                      {paid ? `${plan.prixMensuelCentimes / 100} €/mois` : "Gratuit"}
                    </span>
                    {paid && (
                      <span className="billing-plan-picker__pay">Puis paiement Stripe</span>
                    )}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <button type="submit" className="btn btn-oz-primary w-100 mt-3" disabled={loading}>
            {loading ? "Création..." : "Créer mon compte"}
          </button>
          <p className="billing-signup-note">
            Les offres payantes se règlent après inscription, depuis Mon cabinet.
          </p>
        </form>

        <p className="saas-signup__footer">
          Déjà inscrit ? <Link to="/login">Se connecter</Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
