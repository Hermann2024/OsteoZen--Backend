import React, { useEffect, useState } from "react";
import axios from "axios";
import { useStorage } from "../../../StorageContext";
import GrossesseNew from "./GrossesseNew";
import GrossesseDetail from "./GrossesseDetail";
import { API_BASE } from "../../../../api/client";
import BackNav from "../../../ui/BackNav";

const Grossesse = ({ idPatient }) => {
  const token = localStorage.getItem("token");
  const grossesseListUrl = `${API_BASE}/api/grossesse/all/` + idPatient;
  const [grossesseList, setGrossesseList] = useState([]);
  const [idGrossesseSelected, setIdGrossesseSelected] = useState("");
  const [countGrossesse, setCountGrossesse] = useState(0);

  const {
    displayGrossesseNew,
    setDisplayGrossesseNew,
    displayGrossesseDetail,
    setDisplayGrossesseDetail,
  } = useStorage();

  const resetDisplay = () => {
    setDisplayGrossesseDetail(false);
    setDisplayGrossesseNew(false);
  };

  useEffect(() => {
    setIdGrossesseSelected(null);
    resetDisplay();

    const fetchData = async () => {
      try {
        const response = await axios.get(grossesseListUrl, {
          headers: { Authorization: "Bearer " + token },
        });
        setGrossesseList(response.data);
      } catch (error) {
        if (import.meta.env.DEV) console.error(error);
      }
    };

    fetchData();
  }, [countGrossesse]);

  const openDetail = (id) => {
    resetDisplay();
    setIdGrossesseSelected(id);
    setTimeout(() => setDisplayGrossesseDetail(true), 10);
  };

  const handleCreate = () => {
    setIdGrossesseSelected(null);
    resetDisplay();
    setTimeout(() => setDisplayGrossesseNew(true), 10);
  };

  return (
    <div className="pm">
      <div className="pm__header">
        <div className="pm__header-copy">
          <h1>Grossesse</h1>
          <p>Suivi des grossesses et fiches associées</p>
        </div>
        {(displayGrossesseDetail || displayGrossesseNew) && (
          <BackNav onClick={resetDisplay} label="Retour à l'historique" />
        )}
      </div>

      <div className="pm__layout">
        <aside className="pm__rail">
          <div className="pm__rail-head">
            <h5>Historique</h5>
            <button
              type="button"
              className="btn btn-oz-primary btn-sm"
              onClick={handleCreate}
            >
              + Créer
            </button>
          </div>
          <div className="pm__rail-list">
            {(!grossesseList || grossesseList.length === 0) && (
              <p className="pm__empty">Aucune grossesse enregistrée</p>
            )}
            {grossesseList?.map((grossesse) => (
              <button
                type="button"
                key={grossesse.idGrossesse}
                className={`pm__chip ${
                  idGrossesseSelected === grossesse.idGrossesse &&
                  displayGrossesseDetail
                    ? "is-active"
                    : ""
                }`}
                onClick={() => openDetail(grossesse.idGrossesse)}
              >
                <span>{grossesse.dateCreation}</span>
              </button>
            ))}
          </div>
        </aside>

        <section className="pm__main">
          {displayGrossesseDetail && idGrossesseSelected ? (
            <div className="pm__panel">
              <GrossesseDetail
                idGrossesseSelected={idGrossesseSelected}
                countGrossesse={countGrossesse}
                setCountGrossesse={setCountGrossesse}
                setDisplayGrossesseDetail={setDisplayGrossesseDetail}
              />
            </div>
          ) : displayGrossesseNew ? (
            <div className="pm__panel">
              <GrossesseNew
                idPatient={idPatient}
                countGrossesse={countGrossesse}
                setCountGrossesse={setCountGrossesse}
              />
            </div>
          ) : (
            <div className="pm__placeholder">
              <p>Sélectionnez une fiche ou créez une nouvelle grossesse.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Grossesse;
