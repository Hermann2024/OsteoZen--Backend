import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../../style/Login.css";
import logoMassage from "../../assets/logoMassage.png";
import axios from "axios";
import Swal from "sweetalert2";
import { API_BASE } from "../../api/client";

const Forgot = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const sendCode = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(
        `${API_BASE}/api/password/forgot`,
        new URLSearchParams({ email }),
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
      );
      if (response.status === 200) {
        await Swal.fire("Un email vous a été envoyé");
        navigate("/login");
      }
    } catch (error) {
      Swal.fire("Email invalide");
      if (import.meta.env.DEV) console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <aside className="auth-page__visual">
        <p className="auth-page__brand">OsteoZen</p>
        <p className="auth-page__tagline">
          Réinitialisez votre accès en toute sécurité.
        </p>
      </aside>
      <div className="auth-page__panel">
        <div className="auth-card">
          <img src={logoMassage} alt="OsteoZen" className="auth-card__logo" />
          <h1>Mot de passe oublié</h1>
          <p className="auth-card__lead">
            Indiquez votre email pour recevoir un lien de réinitialisation
          </p>
          <form onSubmit={sendCode}>
            <div className="auth-field">
              <label htmlFor="forgot-email">Email</label>
              <input
                id="forgot-email"
                type="email"
                className="form-control-oz"
                placeholder="vous@cabinet.fr"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="btn btn-oz-primary btn-lg w-100"
              disabled={loading}
            >
              {loading ? "Envoi..." : "Recevoir un lien"}
            </button>
            <p className="auth-card__footer">
              <Link to="/login">Retour à la connexion</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Forgot;
