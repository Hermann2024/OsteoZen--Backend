import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE } from "../../api/client";

const ChangePassword = ({ idModalChangePassword }) => {
  const token = localStorage.getItem("token");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [displaySuccessMessage, setDisplaySuccessMessage] = useState(false);
  const [displayErrorMessage, setDisplayErrorMessage] = useState(false);

  useEffect(() => {
    setDisplaySuccessMessage(false);
    setDisplayErrorMessage(false);
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await axios.post(
        `${API_BASE}/api/praticien/updateMdp/${idModalChangePassword}`,
        { oldPassword, newPassword },
        { headers: { Authorization: "Bearer " + token } }
      );
      setDisplayErrorMessage(false);
      setDisplaySuccessMessage(true);
      setOldPassword("");
      setNewPassword("");
    } catch (error) {
      setDisplaySuccessMessage(false);
      setDisplayErrorMessage(true);
      if (import.meta.env.DEV) console.error(error);
    }
  };

  return (
    <div
      className="modal fade"
      id={`Modal-${idModalChangePassword}`}
      tabIndex="-1"
      aria-labelledby={`ModalLabel-${idModalChangePassword}`}
      aria-hidden="true"
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5
              className="modal-title"
              id={`ModalLabel-${idModalChangePassword}`}
            >
              Changer le mot de passe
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
              <div className="oz-form__field mb-3">
                <label htmlFor="oldPassword" className="form-label">
                  Ancien mot de passe
                </label>
                <input
                  type="password"
                  className="form-control form-control-oz"
                  id="oldPassword"
                  required
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>
              <div className="oz-form__field">
                <label htmlFor="newPassword" className="form-label">
                  Nouveau mot de passe
                </label>
                <input
                  type="password"
                  className="form-control form-control-oz"
                  id="newPassword"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                />
              </div>
              {displaySuccessMessage && (
                <p className="oz-form__ok mt-3 mb-0">
                  Mot de passe mis à jour
                </p>
              )}
              {displayErrorMessage && (
                <p className="oz-form__hint mt-3 mb-0">
                  Ancien mot de passe incorrect
                </p>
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

export default ChangePassword;
