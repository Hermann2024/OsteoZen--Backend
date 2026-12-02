import React, { useState, useEffect } from "react";
import axios from "axios";
import { useStorage } from "../../../StorageContext";
import PhysiqueDetail from "./PhysiqueDetail";
import { API_BASE } from "../../../../api/client";
import BackNav from "../../../ui/BackNav";

const Physique = ({ idPatient }) => {
  const [physiques, setPhysiques] = useState([]);
  const token = localStorage.getItem("token");
  const [idPhysiqueSelected, setIdPhysiqueSelected] = useState();
  const [countMesure, setCountMesure] = useState(0);

  const {
    displayCaracteristiquesPhysiquesDetail,
    setDisplayCaracteristiquesPhysiquesDetail,
  } = useStorage();

  const resetDisplay = () => {
    setDisplayCaracteristiquesPhysiquesDetail(false);
  };

  useEffect(() => {
    resetDisplay();
  }, []);

  useEffect(() => {
    axios
      .get(`${API_BASE}/api/physique/all/${idPatient}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setPhysiques(res.data))
      .catch((error) => {
        if (import.meta.env.DEV) console.error(error);
      });
  }, [countMesure, idPatient, token]);

  const openDetail = (id) => {
    resetDisplay();
    setIdPhysiqueSelected(id);
    setTimeout(() => setDisplayCaracteristiquesPhysiquesDetail(true), 10);
  };

  const handleCreateClick = () => openDetail(null);

  return (
    <div className="pm">
      <div className="pm__header">
        <div className="pm__header-copy">
          <h1>Caractéristiques physiques</h1>
          <p>Mesures et suivi morphologique du patient</p>
        </div>
        {displayCaracteristiquesPhysiquesDetail && (
          <BackNav onClick={resetDisplay} label="Retour à l'historique" />
        )}
      </div>

      <div className="pm__layout">
        <aside className="pm__rail">
          <div className="pm__rail-head">
            <h5>Mesures</h5>
            <button
              type="button"
              className="btn btn-oz-primary btn-sm"
              onClick={handleCreateClick}
            >
              + Créer
            </button>
          </div>
          <div className="pm__rail-list">
            {(!physiques || physiques.length === 0) && (
              <p className="pm__empty">Aucune mesure enregistrée</p>
            )}
            {physiques?.map((physique) => (
              <button
                type="button"
                key={physique.idPhysique}
                className={`pm__chip ${
                  idPhysiqueSelected === physique.idPhysique &&
                  displayCaracteristiquesPhysiquesDetail
                    ? "is-active"
                    : ""
                }`}
                onClick={() => openDetail(physique.idPhysique)}
              >
                <span>{physique.dateMesure}</span>
              </button>
            ))}
          </div>
        </aside>

        <section className="pm__main">
          {displayCaracteristiquesPhysiquesDetail ? (
            <div className="pm__panel">
              <PhysiqueDetail
                idPatient={idPatient}
                idPhysiqueSelected={idPhysiqueSelected}
                countMesure={countMesure}
                setCountMesure={setCountMesure}
                setDisplayCaracteristiquesPhysiquesDetail={
                  setDisplayCaracteristiquesPhysiquesDetail
                }
              />
            </div>
          ) : (
            <div className="pm__placeholder">
              <p>Sélectionnez une mesure ou créez-en une nouvelle.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Physique;
