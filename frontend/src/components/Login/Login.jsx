import React, { useEffect, useState } from "react";
import "../../style/Login.css";
import logoMassage from "../../assets/logoMassage.png";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/client";
import { clearSession, isAuthenticated } from "../../utils/auth";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [displayErrorMessage, setDisplayErrorMessage] = useState(false);

  useEffect(() => {
    if (isAuthenticated()) {
      navigate("/dashboard");
      return;
    }
    clearSession();
  }, [navigate]);

  const connect = async (e) => {
    e.preventDefault();
    setDisplayErrorMessage(false);
    setLoading(true);
    try {
      const response = await api.post("/login", { email, password });
      localStorage.setItem("token", response.data.accessToken);
      navigate("/dashboard");
    } catch (error) {
      setDisplayErrorMessage(true);
      if (import.meta.env.DEV) {
        console.error(error);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <aside className="auth-page__visual">
        <p className="auth-page__brand">OsteoZen</p>
        <p className="auth-page__tagline">
          Votre cabinet d&apos;ostéopathie, centralisé et sécurisé.
        </p>
      </aside>

      <div className="auth-page__panel">
        <div className="auth-card">
          <img src={logoMassage} alt="OsteoZen" className="auth-card__logo" />
          <h1>Connexion</h1>
          <p className="auth-card__lead">Accédez à votre espace cabinet</p>

          <form onSubmit={connect}>
            <div className="auth-field">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                className="form-control-oz"
                placeholder="vous@cabinet.fr"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="auth-field">
              <label htmlFor="login-password">Mot de passe</label>
              <input
                id="login-password"
                type="password"
                className="form-control-oz"
                placeholder="••••••••"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="auth-card__row">
              <Link to="/forgot">Mot de passe oublié ?</Link>
            </div>
            <button
              type="submit"
              className="btn btn-oz-primary btn-lg w-100"
              disabled={loading}
            >
              {loading ? "Connexion..." : "Se connecter"}
            </button>
            {displayErrorMessage && (
              <p className="auth-card__error" role="alert">
                Email ou mot de passe incorrect
              </p>
            )}
            <p className="auth-card__footer">
              Pas encore de compte ? <Link to="/signup">Créer mon cabinet</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
