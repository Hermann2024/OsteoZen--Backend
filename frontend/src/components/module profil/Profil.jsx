import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import NavBar from "../header/NavBar";
import ChangePassword from "./ChangePassword";
import { API_BASE } from "../../api/client";
import { getUserId, getUserRole } from "../../utils/auth";
import Swal from "sweetalert2";
import BackNav from "../ui/BackNav";

const Profil = () => {
  const [userId, setUserId] = useState(null);
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const [nomAppUser, setNomAppUser] = useState("");
  const [prenomAppUser, setPrenomAppUser] = useState("");
  const [nomVille, setNomVille] = useState("");
  const [codePostal, setCodePostal] = useState("");
  const [numAdeli, setNumAdeli] = useState("");
  const [email, setEmail] = useState("");
  const [tel, setTel] = useState("");
  const [displayUpdateMessageSuccess, setDisplayUpdateMessageSuccess] =
    useState(false);
  const [displayEmailChange, setDisplayEmailChange] = useState(false);

  useEffect(() => {
    const id = getUserId();
    if (!id) {
      navigate("/login");
      return;
    }
    setUserId(id);
  }, [navigate]);

  useEffect(() => {
    if (!userId) return;
    setDisplayUpdateMessageSuccess(false);

    const fetchData = async () => {
      try {
        const response = await axios.get(`${API_BASE}/api/praticien/${userId}`, {
          headers: { Authorization: "Bearer " + token },
        });
        const data = response.data;
        setNomAppUser(data.nomAppUser || "");
        setPrenomAppUser(data.prenomAppUser || "");
        setNomVille(data.nomVille || "");
        setCodePostal(data.codePostal || "");
        setNumAdeli(data.numAdeli || "");
        setEmail(data.email || "");
        setTel(data.tel || "");
      } catch (error) {
        if (import.meta.env.DEV) console.error(error);
        localStorage.clear();
        navigate("/login");
      }
    };

    fetchData();
  }, [userId]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const formData = {
      nomAppUser,
      prenomAppUser,
      nomVille,
      codePostal,
      numAdeli,
      email,
      tel,
    };

    try {
      await axios.put(`${API_BASE}/api/praticien/${userId}`, formData, {
        headers: { Authorization: "Bearer " + token },
      });
      setDisplayUpdateMessageSuccess(true);
    } catch (error) {
      const type = error.response?.data?.type;
      if (type === "ResourceAlreadyExistsException") {
        Swal.fire({
          title: "Numéro Adeli déjà utilisé",
          icon: "error",
          customClass: { popup: "oz-swal", confirmButton: "btn btn-oz-primary" },
          buttonsStyling: false,
        });
      } else if (import.meta.env.DEV) {
        console.error(error);
      }
    }
  };

  return (
    <div className="oz-page">
      <NavBar role={getUserRole()} />
      <div className="oz-panel oz-page-narrow">
        <div className="oz-panel__head">
          <div>
            <h1 className="oz-page__title">Profil</h1>
            <p className="oz-page__sub">Vos informations professionnelles</p>
          </div>
          <BackNav to="/dashboard" />
        </div>

        <form onSubmit={handleSubmit} className="oz-form">
          <section className="oz-form__section">
            <h2 className="oz-form__section-title">Identité</h2>
            <div className="oz-form__grid">
              <div className="oz-form__field">
                <label htmlFor="nomAppUser" className="form-label">
                  Nom
                </label>
                <input
                  type="text"
                  className="form-control form-control-oz"
                  id="nomAppUser"
                  required
                  value={nomAppUser}
                  onChange={(e) => setNomAppUser(e.target.value)}
                />
              </div>
              <div className="oz-form__field">
                <label htmlFor="prenomAppUser" className="form-label">
                  Prénom
                </label>
                <input
                  type="text"
                  className="form-control form-control-oz"
                  id="prenomAppUser"
                  required
                  value={prenomAppUser}
                  onChange={(e) => setPrenomAppUser(e.target.value)}
                />
              </div>
            </div>
          </section>

          <section className="oz-form__section">
            <h2 className="oz-form__section-title">Cabinet</h2>
            <div className="oz-form__grid">
              <div className="oz-form__field">
                <label htmlFor="nomVille" className="form-label">
                  Ville
                </label>
                <input
                  type="text"
                  className="form-control form-control-oz"
                  id="nomVille"
                  required
                  value={nomVille}
                  onChange={(e) => setNomVille(e.target.value)}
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
                  value={codePostal}
                  onChange={(e) => setCodePostal(e.target.value)}
                />
              </div>
              <div className="oz-form__field oz-form__field--full">
                <label htmlFor="numAdeli" className="form-label">
                  Numéro Adeli
                </label>
                <input
                  type="text"
                  className="form-control form-control-oz"
                  id="numAdeli"
                  placeholder="9 chiffres"
                  pattern="\d{9}"
                  required
                  value={numAdeli}
                  onChange={(e) => setNumAdeli(e.target.value)}
                />
              </div>
            </div>
          </section>

          <section className="oz-form__section">
            <h2 className="oz-form__section-title">Coordonnées</h2>
            <div className="oz-form__grid">
              <div className="oz-form__field">
                <label htmlFor="email" className="form-label">
                  Email
                </label>
                <input
                  type="email"
                  className="form-control form-control-oz"
                  id="email"
                  readOnly
                  onClick={() => setDisplayEmailChange(!displayEmailChange)}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {displayEmailChange && (
                  <p className="oz-form__hint">
                    Pour modifier votre email, contactez l&apos;administrateur.
                  </p>
                )}
              </div>
              <div className="oz-form__field">
                <label htmlFor="tel" className="form-label">
                  Téléphone
                </label>
                <input
                  type="tel"
                  className="form-control form-control-oz"
                  id="tel"
                  placeholder="10 chiffres"
                  pattern="\d{10}"
                  required
                  value={tel}
                  onChange={(e) => setTel(e.target.value)}
                />
              </div>
            </div>
          </section>

          <div className="oz-form__actions">
            <button type="submit" className="btn btn-oz-primary">
              Mettre à jour
            </button>
            <button
              type="button"
              data-bs-toggle="modal"
              data-bs-target={`#Modal-${userId}`}
              className="btn btn-oz-secondary"
            >
              Modifier le mot de passe
            </button>
            {displayUpdateMessageSuccess && (
              <p className="oz-form__ok">Mise à jour enregistrée</p>
            )}
          </div>
        </form>
        <ChangePassword idModalChangePassword={userId} />
      </div>
    </div>
  );
};

export default Profil;
