import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import NavBar from "../header/NavBar";
import api from "../../api/client";
import { getUserRole } from "../../utils/auth";
import BackNav from "../ui/BackNav";
import "./Agenda.css";

const toIso = (d) => d.toISOString().slice(0, 10);

const formatEuro = (centimes) => {
  if (centimes == null) return "—";
  return (centimes / 100).toLocaleString("fr-FR", {
    style: "currency",
    currency: "EUR",
  });
};

const Agenda = () => {
  const today = useMemo(() => new Date(), []);
  const [from, setFrom] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return toIso(d);
  });
  const [to, setTo] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    d.setDate(0);
    return toIso(d);
  });
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/agenda", { params: { from, to } });
      setItems(res.data || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [from, to]);

  const setThisWeek = () => {
    const start = new Date(today);
    const day = start.getDay() || 7;
    start.setDate(start.getDate() - day + 1);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    setFrom(toIso(start));
    setTo(toIso(end));
  };

  const setThisMonth = () => {
    const start = new Date(today.getFullYear(), today.getMonth(), 1);
    const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    setFrom(toIso(start));
    setTo(toIso(end));
  };

  return (
    <div className="agenda-page">
      <NavBar role={getUserRole()} />
      <div className="oz-page agenda-page__inner">
        <header className="agenda-page__header">
          <div>
            <h1 className="oz-page__title">Agenda</h1>
            <p className="oz-page__sub">
              Consultations planifiées sur la période sélectionnée
            </p>
          </div>
          <div className="agenda-page__filters">
            <BackNav to="/dashboard" />
            <button type="button" className="btn btn-oz-secondary btn-sm" onClick={setThisWeek}>
              Cette semaine
            </button>
            <button type="button" className="btn btn-oz-secondary btn-sm" onClick={setThisMonth}>
              Ce mois
            </button>
            <label className="agenda-page__date">
              Du
              <input
                type="date"
                className="form-control form-control-oz"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </label>
            <label className="agenda-page__date">
              Au
              <input
                type="date"
                className="form-control form-control-oz"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </label>
          </div>
        </header>

        {loading ? (
          <div className="oz-loading">Chargement de l&apos;agenda…</div>
        ) : items.length === 0 ? (
          <div className="agenda-empty">
            Aucun rendez-vous sur cette période.{" "}
            <Link to="/List">Ouvrir un dossier patient</Link> pour en créer.
          </div>
        ) : (
          <ul className="agenda-list">
            {items.map((item) => (
              <li key={item.idRendezVous} className="agenda-item">
                <div className="agenda-item__date">{item.dateRendeVous}</div>
                <div className="agenda-item__body">
                  <Link
                    to={`/patient/${item.idPatient}`}
                    className="agenda-item__name"
                  >
                    {item.prenomPatient} {item.nomPatient}
                  </Link>
                  {item.syntheseExtrait && (
                    <p className="agenda-item__note">{item.syntheseExtrait}</p>
                  )}
                </div>
                <div className="agenda-item__meta">
                  <span>{formatEuro(item.montantCentimes)}</span>
                  {item.montantCentimes != null && (
                    <span
                      className={
                        item.paye ? "agenda-badge agenda-badge--ok" : "agenda-badge agenda-badge--due"
                      }
                    >
                      {item.paye ? "Payé" : "À encaisser"}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Agenda;
