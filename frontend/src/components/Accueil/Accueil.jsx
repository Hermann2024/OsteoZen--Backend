import React, { useEffect, useState } from "react";
import NavBar from "../header/NavBar";
import { Link, useNavigate } from "react-router-dom";
import "../../style/Accueil.css";
import api from "../../api/client";
import { clearSession } from "../../utils/auth";

const formatEuro = (centimes) =>
  ((centimes || 0) / 100).toLocaleString("fr-FR", {
    style: "currency",
    currency: "EUR",
  });

const Accueil = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState();
  const [org, setOrg] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    setLoading(true);
    try {
      const response = await api.get("/api/profile");
      setUser(response.data);
      try {
        const orgRes = await api.get("/api/saas/organisation");
        setOrg(orgRes.data);
      } catch {
        setOrg(null);
      }
      if (response.data?.nomRole === "PRATICIEN" || response.data?.isActive) {
        try {
          const statsRes = await api.get("/api/dashboard/stats");
          setStats(statsRes.data);
        } catch {
          setStats(null);
        }
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error(error);
      }
      clearSession();
      navigate("/login");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="oz-loading">Chargement...</div>;
  }

  return (
    <div className="accueil">
      <div className="accueil__bg" aria-hidden="true" />
      {user && user.isActive && <NavBar role={user.nomRole} />}

      <div className="accueil__hero">
        {user && !user.isActive && (
          <span className="accueil__blocked">
            Votre compte est temporairement bloqué. Contactez l&apos;administrateur
            à administrateur@patientmanager.com
          </span>
        )}
        <p className="accueil__brand">OsteoZen</p>
        {user && (
          <h1 className="accueil__name">
            Bonjour {user.prenomAppUser} {user.nomAppUser}
          </h1>
        )}
        {org && (
          <p className="accueil__org">
            {org.nom} · offre {org.planNom} · {org.patientsCount}/{org.maxPatients}{" "}
            patients ·{" "}
            <Link to="/organisation" className="accueil__org-link">
              Gérer mon cabinet
            </Link>
          </p>
        )}
      </div>

      {user && user.isActive && stats && (
        <section className="accueil__metier" aria-label="Tableau de bord cabinet">
          <div className="accueil__kpis">
            <div className="accueil__kpi">
              <span className="accueil__kpi-value">{stats.totalPatients}</span>
              <span className="accueil__kpi-label">Patients</span>
            </div>
            <div className="accueil__kpi">
              <span className="accueil__kpi-value">{stats.consultationsSemaine}</span>
              <span className="accueil__kpi-label">Cette semaine</span>
            </div>
            <div className="accueil__kpi">
              <span className="accueil__kpi-value">{stats.consultationsMois}</span>
              <span className="accueil__kpi-label">Ce mois</span>
            </div>
            <div className="accueil__kpi">
              <span className="accueil__kpi-value">
                {formatEuro(stats.honorairesMoisCentimes)}
              </span>
              <span className="accueil__kpi-label">Encaissé (mois)</span>
            </div>
            <div className="accueil__kpi">
              <span className="accueil__kpi-value">
                {formatEuro(stats.honorairesImpayesCentimes)}
              </span>
              <span className="accueil__kpi-label">À encaisser</span>
            </div>
          </div>

          <div className="accueil__agenda-preview">
            <div className="accueil__agenda-head">
              <h2>Prochains rendez-vous</h2>
              <Link to="/agenda" className="accueil__org-link">
                Voir l&apos;agenda
              </Link>
            </div>
            {!stats.prochainsRendezVous?.length ? (
              <p className="accueil__agenda-empty">
                Aucun rendez-vous à venir. Créez-en depuis un dossier patient.
              </p>
            ) : (
              <ul className="accueil__rdv-list">
                {stats.prochainsRendezVous.map((rdv) => (
                  <li key={rdv.idRendezVous}>
                    <span className="accueil__rdv-date">{rdv.dateRendeVous}</span>
                    <Link to={`/patient/${rdv.idPatient}`} className="accueil__rdv-name">
                      {rdv.prenomPatient} {rdv.nomPatient}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
    </div>
  );
};

export default Accueil;
