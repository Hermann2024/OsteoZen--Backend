import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "../header/NavBar";
import Swal from "sweetalert2";
import axios from "axios";
import { API_BASE } from "../../api/client";
import ChoiceGroup from "../ui/ChoiceGroup";
import BackNav from "../ui/BackNav";

function CreatePraticien() {
  const token = localStorage.getItem("token");
  const [values, setValues] = useState({
    nomAppUser: "",
    prenomAppUser: "",
    password: "",
    nomRole: "",
    nomVille: "",
    codePostal: "",
    numAdeli: "",
    email: "",
    tel: "",
  });
  const navigate = useNavigate();

  const handleSubmit = (event) => {
    event.preventDefault();
    axios
      .post(`${API_BASE}/api/praticien`, values, {
        headers: { Authorization: "Bearer " + token },
      })
      .then(() => {
        Swal.fire({
          title: "Création faite",
          icon: "success",
          customClass: { popup: "oz-swal", confirmButton: "btn btn-oz-primary" },
          buttonsStyling: false,
        });
        navigate("/Admin");
      })
      .catch((error) => {
        if (error.response) {
          const errorMessage = error.response.headers?.["error-message"] ?? "";
          if (errorMessage.includes("AppUser already exist with this email")) {
            Swal.fire("Praticien déjà existant avec cet email");
          } else if (
            errorMessage.includes("Info Pro already exist with another user")
          ) {
            Swal.fire("Numéro Adeli déjà utilisé");
          } else {
            Swal.fire("Une erreur s'est produite");
          }
        } else {
          Swal.fire("Erreur réseau. Veuillez réessayer.");
        }
      });
  };

  return (
    <div className="oz-page">
      <NavBar role="ADMIN" />
      <div className="oz-panel oz-page-mid">
        <div className="oz-panel__head">
          <div>
            <h1 className="oz-page__title">Nouveau praticien</h1>
            <p className="oz-page__sub">Créer un compte utilisateur</p>
          </div>
          <BackNav to="/Admin" />
        </div>

        <form onSubmit={handleSubmit} className="oz-form">
          <section className="oz-form__section">
            <h2 className="oz-form__section-title">Identité</h2>
            <div className="oz-form__grid">
              <div className="oz-form__field">
                <label className="form-label" htmlFor="nom">
                  Nom
                </label>
                <input
                  type="text"
                  id="nom"
                  required
                  className="form-control form-control-oz"
                  onChange={(e) =>
                    setValues({ ...values, nomAppUser: e.target.value })
                  }
                />
              </div>
              <div className="oz-form__field">
                <label className="form-label" htmlFor="prenom">
                  Prénom
                </label>
                <input
                  type="text"
                  id="prenom"
                  required
                  className="form-control form-control-oz"
                  onChange={(e) =>
                    setValues({ ...values, prenomAppUser: e.target.value })
                  }
                />
              </div>
              <div className="oz-form__field oz-form__field--full">
                <ChoiceGroup
                  label="Rôle"
                  name="nomRole"
                  required
                  value={values.nomRole}
                  onChange={(v) => setValues({ ...values, nomRole: v })}
                  options={[
                    { value: "PRATICIEN", label: "Praticien" },
                    { value: "ADMIN", label: "Admin" },
                  ]}
                />
              </div>
            </div>
          </section>

          <section className="oz-form__section">
            <h2 className="oz-form__section-title">Cabinet</h2>
            <div className="oz-form__grid">
              <div className="oz-form__field">
                <label className="form-label" htmlFor="ville">
                  Ville
                </label>
                <input
                  type="text"
                  id="ville"
                  required
                  className="form-control form-control-oz"
                  onChange={(e) =>
                    setValues({ ...values, nomVille: e.target.value })
                  }
                />
              </div>
              <div className="oz-form__field">
                <label className="form-label" htmlFor="codePostal">
                  Code postal
                </label>
                <input
                  type="text"
                  id="codePostal"
                  required
                  placeholder="5 chiffres"
                  pattern="\d{5}"
                  className="form-control form-control-oz"
                  onChange={(e) =>
                    setValues({ ...values, codePostal: e.target.value })
                  }
                />
              </div>
              <div className="oz-form__field oz-form__field--full">
                <label className="form-label" htmlFor="numAdeli">
                  Numéro Adeli
                </label>
                <input
                  type="text"
                  id="numAdeli"
                  required
                  placeholder="9 chiffres"
                  pattern="\d{9}"
                  className="form-control form-control-oz"
                  onChange={(e) =>
                    setValues({ ...values, numAdeli: e.target.value })
                  }
                />
              </div>
            </div>
          </section>

          <section className="oz-form__section">
            <h2 className="oz-form__section-title">Coordonnées</h2>
            <div className="oz-form__grid">
              <div className="oz-form__field">
                <label className="form-label" htmlFor="email">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  required
                  placeholder="example@domain.com"
                  className="form-control form-control-oz"
                  onChange={(e) =>
                    setValues({ ...values, email: e.target.value })
                  }
                />
              </div>
              <div className="oz-form__field">
                <label className="form-label" htmlFor="tel">
                  Téléphone
                </label>
                <input
                  type="text"
                  id="tel"
                  required
                  placeholder="10 chiffres"
                  pattern="\d{10}"
                  className="form-control form-control-oz"
                  onChange={(e) =>
                    setValues({ ...values, tel: e.target.value })
                  }
                />
              </div>
            </div>
          </section>

          <div className="oz-form__actions">
            <button type="submit" className="btn btn-oz-primary">
              Créer
            </button>
            <BackNav to="/Admin" label="Annuler" size="md" />
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreatePraticien;
