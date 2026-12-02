import React, { useState, useEffect } from "react";
import axios from "axios";
import { useStorage } from "../../../StorageContext";
import ConsultationDetail from "./ConsultationDetail";
import "./Consultation.css";
import { API_BASE } from "../../../../api/client";
import BackNav from "../../../ui/BackNav";

const Consultation = ({ idPatient }) => {
  const [rendezVousList, setRendezVousList] = useState([]);
  const token = localStorage.getItem("token");
  const [idRendezVousSelected, setIdRendezVousSelected] = useState();
  const [countRendezVous, setCountRendezVous] = useState(0);

  const { displayRendezVousDetail, setDisplayRendezVousDetail } = useStorage();

  const resetDisplay = () => {
    setDisplayRendezVousDetail(false);
  };

  useEffect(() => {
    resetDisplay();
  }, []);

  useEffect(() => {
    axios
      .get(`${API_BASE}/api/rendezvous/all/${idPatient}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setRendezVousList(res.data))
      .catch((error) => {
        if (import.meta.env.DEV) console.log(error);
      });
  }, [countRendezVous, idPatient, token]);

  const handleCreateClick = () => {
    resetDisplay();
    setIdRendezVousSelected(null);
    setTimeout(() => setDisplayRendezVousDetail(true), 10);
  };

  const openDetail = (id) => {
    resetDisplay();
    setIdRendezVousSelected(id);
    setTimeout(() => setDisplayRendezVousDetail(true), 10);
  };

  return (
    <div className="pm consultation-page">
      <div className="pm__header">
        <div className="pm__header-copy">
          <h1>Consultations</h1>
          <p>Historique des rendez-vous et schéma corporel</p>
        </div>
        {displayRendezVousDetail && (
          <BackNav onClick={resetDisplay} label="Retour à l'historique" />
        )}
      </div>

      <div className="pm__layout">
        <aside className="pm__rail">
          <div className="pm__rail-head">
            <h5>Rendez-vous</h5>
            <button
              type="button"
              className="btn btn-oz-primary btn-sm"
              onClick={handleCreateClick}
            >
              + Créer
            </button>
          </div>

          <div className="pm__rail-list">
            {rendezVousList?.length === 0 && (
              <p className="pm__empty">Aucun rendez-vous</p>
            )}
            {rendezVousList?.map((rendezVous) => {
              const zones = (() => {
                try {
                  const parsed = JSON.parse(rendezVous.schemaRendezVous || "[]");
                  return Array.isArray(parsed) ? parsed.length : 0;
                } catch {
                  return 0;
                }
              })();

              return (
                <button
                  type="button"
                  className={`pm__chip ${
                    idRendezVousSelected === rendezVous.idRendezVous &&
                    displayRendezVousDetail
                      ? "is-active"
                      : ""
                  }`}
                  key={rendezVous.idRendezVous}
                  onClick={() => openDetail(rendezVous.idRendezVous)}
                >
                  <span>{rendezVous.dateRendeVous}</span>
                  {zones > 0 && (
                    <span className="pm__chip-meta">
                      <span className="pm__badge pm__badge--warn">
                        {zones} zone{zones > 1 ? "s" : ""}
                      </span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        <section className="pm__main">
          {displayRendezVousDetail ? (
            <div className="pm__panel">
              <ConsultationDetail
                idPatient={idPatient}
                idRendezVousSelected={idRendezVousSelected}
                countRendezVous={countRendezVous}
                setCountRendezVous={setCountRendezVous}
                setDisplayRendezVousDetail={setDisplayRendezVousDetail}
              />
            </div>
          ) : (
            <div className="pm__placeholder">
              <p>Sélectionnez un rendez-vous ou créez-en un nouveau.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Consultation;
