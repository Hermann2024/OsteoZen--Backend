import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "../../style/Login.css";
import logoMassage from "../../assets/logoMassage.png";
import axios from "axios";
import Swal from "sweetalert2";
import { API_BASE } from "../../api/client";

const ResetPassword = () => {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const token = new URLSearchParams(location.search).get("token");

  const validateNewPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(
        `${API_BASE}/api/password/reset`,
        new URLSearchParams({ token, password }),
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
      );
      await Swal.fire("Mot de passe réinitialisé");
      navigate("/login");
    } catch (error) {
      Swal.fire("Lien incorrect ou expiré");
      if (import.meta.env.DEV) console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <aside className="auth-page__visual">
        <p className="auth-page__brand">OsteoZen</p>
        <p className="auth-page__tagline">Choisissez un nouveau mot de passe.</p>
      </aside>
      <div className="auth-page__panel">
        <div className="auth-card">
          <img src={logoMassage} alt="OsteoZen" className="auth-card__logo" />
          <h1>Nouveau mot de passe</h1>
          <p className="auth-card__lead">Sécurisez à nouveau votre compte</p>
          <form onSubmit={validateNewPassword}>
            <div className="auth-field">
              <label htmlFor="reset-password">Mot de passe</label>
              <input
                id="reset-password"
                type="password"
                className="form-control-oz"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="btn btn-oz-primary btn-lg w-100"
              disabled={loading}
            >
              {loading ? "Enregistrement..." : "Enregistrer"}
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

export default ResetPassword;
