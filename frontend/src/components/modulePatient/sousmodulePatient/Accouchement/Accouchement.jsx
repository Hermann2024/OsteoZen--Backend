import React, { useEffect, useState } from "react";
import axios from "axios";
import { useStorage } from "../../../StorageContext";
import PostAccouchementForm from "./postAccouchement/PostAccouchementForm";
import AccouchementDetail from "./AccouchementDetail";
import AccouchementNew from "./AccouchementNew";
import { API_BASE } from "../../../../api/client";
import BackNav from "../../../ui/BackNav";
import "./Accouchement.css";

const Accouchement = ({ idPatient }) => {
  const token = localStorage.getItem("token");
  const accouchementListUrl = `${API_BASE}/api/accouchement/all/` + idPatient;

  const [accouchementList, setAccouchementList] = useState([]);
  const [idAccouchementSelected, setIdAccouchementSelected] = useState("");
  const [countAccouchement, setCountAccouchement] = useState(0);
  const [idPostAccouchementSelected, setIdPostAccouchementSelected] =
    useState("");
  const [countPostAccouchement, setCountPostAccouchement] = useState(0);

  const {
    displayAccouchementDetail,
    setDisplayAccouchementDetail,
    displayAccouchementNew,
    setDisplayAccouchementNew,
    displayPostPartum,
    setDisplayPostPartum,
  } = useStorage();

  const resetDisplay = () => {
    setDisplayAccouchementDetail(false);
    setDisplayAccouchementNew(false);
    setDisplayPostPartum(false);
  };

  useEffect(() => {
    setIdAccouchementSelected(null);
    resetDisplay();

    const fetchData = async () => {
      try {
        const response = await axios.get(accouchementListUrl, {
          headers: { Authorization: "Bearer " + token },
        });
        setAccouchementList(response.data);
      } catch (error) {
        if (import.meta.env.DEV) console.error(error);
      }
    };

    fetchData();
  }, [countAccouchement, countPostAccouchement]);

  const openDetail = (id) => {
    resetDisplay();
    setIdAccouchementSelected(id);
    setTimeout(() => setDisplayAccouchementDetail(true), 10);
  };

  const handleCreate = () => {
    setIdAccouchementSelected(null);
    resetDisplay();
    setTimeout(() => setDisplayAccouchementNew(true), 10);
  };

  const openPostPartum = (acc) => {
    resetDisplay();
    if (acc.idPostAccouchement) {
      setIdPostAccouchementSelected(acc.idPostAccouchement);
      setIdAccouchementSelected(acc.idAccouchement);
    } else {
      setIdPostAccouchementSelected(null);
      setIdAccouchementSelected(acc.idAccouchement);
    }
    setTimeout(() => setDisplayPostPartum(true), 10);
  };

  return (
    <div className="pm acc-page">
      <div className="pm__header">
        <div className="pm__header-copy">
          <h1>Accouchement</h1>
          <p>Fiches d&apos;accouchement et suivi post-partum</p>
        </div>
        {(displayAccouchementDetail ||
          displayAccouchementNew ||
          displayPostPartum) && (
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
            {(!accouchementList || accouchementList.length === 0) && (
              <p className="pm__empty">Aucun accouchement enregistré</p>
            )}
            {accouchementList?.map((acc) => {
              const activeDetail =
                idAccouchementSelected === acc.idAccouchement &&
                displayAccouchementDetail;
              const activePost =
                idAccouchementSelected === acc.idAccouchement &&
                displayPostPartum;
              return (
                <div
                  key={acc.idAccouchement}
                  className={`acc-rail-item ${
                    activeDetail || activePost ? "is-active" : ""
                  }`}
                >
                  <button
                    type="button"
                    className="acc-rail-item__date"
                    onClick={() => openDetail(acc.idAccouchement)}
                  >
                    {acc.dateAccouchement}
                  </button>
                  <div className="acc-rail-item__actions">
                    {acc.idPostAccouchement ? (
                      <button
                        type="button"
                        className="is-ok"
                        onClick={() => openPostPartum(acc)}
                      >
                        Post-partum
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="is-warn"
                        onClick={() => openPostPartum(acc)}
                      >
                        Créer post-partum
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        <section className="pm__main">
          {displayAccouchementDetail && idAccouchementSelected ? (
            <div className="pm__panel">
              <AccouchementDetail
                idAccouchementSelected={idAccouchementSelected}
                countAccouchement={countAccouchement}
                setCountAccouchement={setCountAccouchement}
                setDisplayAccouchementDetail={setDisplayAccouchementDetail}
              />
            </div>
          ) : displayAccouchementNew ? (
            <div className="pm__panel">
              <AccouchementNew
                idPatient={idPatient}
                countAccouchement={countAccouchement}
                setCountAccouchement={setCountAccouchement}
              />
            </div>
          ) : displayPostPartum && idPostAccouchementSelected ? (
            <div className="pm__panel">
              <PostAccouchementForm
                idPostAccouchementSelected={idPostAccouchementSelected}
                setCountPostAccouchement={setCountPostAccouchement}
                countPostAccouchement={countPostAccouchement}
              />
            </div>
          ) : displayPostPartum &&
            idAccouchementSelected &&
            idPostAccouchementSelected === null ? (
            <div className="pm__panel">
              <PostAccouchementForm
                idAccouchementSelected={idAccouchementSelected}
                setCountPostAccouchement={setCountPostAccouchement}
                countPostAccouchement={countPostAccouchement}
              />
            </div>
          ) : (
            <div className="pm__placeholder">
              <p>Sélectionnez un accouchement ou créez une nouvelle fiche.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Accouchement;
