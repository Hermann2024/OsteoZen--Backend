import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE } from "../../api/client";

const ModalMedecinForm = ({ idModalDoc, count, setCount }) => {
  const token = localStorage.getItem("token");
  const [nomMedecinTraitant, setNomMedecinTraitant] = useState("");
  const [prenomMedecinTraitant, setPrenomMedecinTraitant] = useState("");
  const [villeMedecinTraitant, setVilleMedecinTraitant] = useState("");
  const [codePostalMedecinTraitant, setCodePostalTraitant] = useState("");
  const [displaySuccessMessage, setDisplaySuccessMessage] = useState(false);
  const [displayErrorMessage, setDisplayErrorMessage] = useState(false);

  useEffect(() => {
    setDisplayErrorMessage(false);
    setDisplaySuccessMessage(false);
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setDisplaySuccessMessage(false);
    setDisplayErrorMessage(false);

    try {
      await axios.post(
        `${API_BASE}/api/medecintraitant`,
        {
          nomMedecinTraitant,
          prenomMedecinTraitant,
          villeMedecinTraitant,
          codePostalMedecinTraitant,
        },
        { headers: { Authorization: "Bearer " + token } }
      );
      setCount(count + 1);
      setDisplaySuccessMessage(true);
      setNomMedecinTraitant("");
      setPrenomMedecinTraitant("");
      setVilleMedecinTraitant("");
      setCodePostalTraitant("");
    } catch (error) {
      if (error.response?.status === 403) {
        setDisplayErrorMessage(true);
      } else if (import.meta.env.DEV) {
        console.error("Error:", error.message);
      }
    }
  };

  return (
    <div
      className="modal fade"
      id={`Modal-${idModalDoc}`}
      tabIndex="-1"
      aria-labelledby={`ModalLabel-${idModalDoc}`}
      aria-hidden="true"
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title" id={`ModalLabel-${idModalDoc}`}>
              Nouveau médecin traitant
            </h5>
            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="modal"
              aria-label="Close"
            />
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <div className="oz-form__grid">
                <div className="oz-form__field">
                  <label htmlFor="nomMedecinTraitant" className="form-label">
                    Nom
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-oz"
                    id="nomMedecinTraitant"
                    required
                    value={nomMedecinTraitant}
                    onChange={(e) => setNomMedecinTraitant(e.target.value)}
                  />
                </div>
                <div className="oz-form__field">
                  <label htmlFor="prenomMedecinTraitant" className="form-label">
                    Prénom
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-oz"
                    id="prenomMedecinTraitant"
                    required
                    value={prenomMedecinTraitant}
                    onChange={(e) => setPrenomMedecinTraitant(e.target.value)}
                  />
                </div>
                <div className="oz-form__field">
                  <label htmlFor="ville" className="form-label">
                    Ville
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-oz"
                    id="ville"
                    required
                    value={villeMedecinTraitant}
                    onChange={(e) => setVilleMedecinTraitant(e.target.value)}
                  />
                </div>
                <div className="oz-form__field">
                  <label htmlFor="codePostal" className="form-label">
                    Code postal
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-oz"
                    id="codePostal"
                    required
                    value={codePostalMedecinTraitant}
                    onChange={(e) => setCodePostalTraitant(e.target.value)}
                  />
                </div>
              </div>
              {displaySuccessMessage && (
                <p className="oz-form__ok mt-3 mb-0">Médecin créé</p>
              )}
              {displayErrorMessage && (
                <p className="oz-form__hint mt-3 mb-0">Médecin déjà existant</p>
              )}
            </div>
            <div className="modal-footer oz-form__actions">
              <button
                type="button"
                className="btn btn-oz-ghost"
                data-bs-dismiss="modal"
              >
                Fermer
              </button>
              <button type="submit" className="btn btn-oz-primary">
                Valider
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ModalMedecinForm;
