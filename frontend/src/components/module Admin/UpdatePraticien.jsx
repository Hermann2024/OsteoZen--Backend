import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import NavBar from "../header/NavBar";
import { API_BASE } from "../../api/client";
import Swal from "sweetalert2";

function UpdatePraticien() {
  const token = localStorage.getItem("token");
  const { id } = useParams();
  const [values, setValues] = useState({
    nomAppUser: "",
    prenomAppUser: "",
    nomVille: "",
    codePostal: "",
    numAdeli: "",
    email: "",
    tel: "",
  });
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get(`${API_BASE}/api/praticien/${parseInt(id, 10)}`, {
        headers: { Authorization: "Bearer " + token },
      })
      .then((res) => setValues(res.data))
      .catch((error) => {
        if (import.meta.env.DEV) console.log(error);
      });
  }, [id, token]);

  const handleUpdate = (event) => {
    event.preventDefault();
    axios
      .put(`${API_BASE}/api/praticien/${id}`, values, {
        headers: { Authorization: "Bearer " + token },
      })
      .then(() => {
        Swal.fire({
          title: "Profil mis à jour",
          icon: "success",
          customClass: { popup: "oz-swal", confirmButton: "btn btn-oz-primary" },
          buttonsStyling: false,
        });
        navigate("/Admin");
      })
      .catch((error) => {
        if (import.meta.env.DEV) console.log(error);
      });
  };

  return (
    <div className="oz-page">
      <NavBar role="ADMIN" />
      <div className="oz-panel oz-page-mid">
        <div className="oz-panel__head">
          <div>
            <h1 className="oz-page__title">Modifier le praticien</h1>
            <p className="oz-page__sub">Mettre à jour les informations du compte</p>
          </div>
          <Link to="/Admin" className="btn btn-oz-ghost btn-sm">
            Retour
          </Link>
        </div>

        <form onSubmit={handleUpdate} className="oz-form">
          <section className="oz-form__section">
            <h2 className="oz-form__section-title">Identité</h2>
            <div className="oz-form__grid">
              <div className="oz-form__field">
                <label className="form-label">Nom</label>
                <input
                  type="text"
                  className="form-control form-control-oz"
                  value={values.nomAppUser || ""}
                  onChange={(e) =>
                    setValues({ ...values, nomAppUser: e.target.value })
                  }
                />
              </div>
              <div className="oz-form__field">
                <label className="form-label">Prénom</label>
                <input
                  type="text"
                  className="form-control form-control-oz"
                  value={values.prenomAppUser || ""}
                  onChange={(e) =>
                    setValues({ ...values, prenomAppUser: e.target.value })
                  }
                />
              </div>
            </div>
          </section>

          <section className="oz-form__section">
            <h2 className="oz-form__section-title">Cabinet &amp; contact</h2>
            <div className="oz-form__grid">
              <div className="oz-form__field">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-control form-control-oz"
                  value={values.email || ""}
                  onChange={(e) =>
                    setValues({ ...values, email: e.target.value })
                  }
                />
              </div>
              <div className="oz-form__field">
                <label className="form-label">Téléphone</label>
                <input
                  type="tel"
                  placeholder="10 chiffres"
                  pattern="\d{10}"
                  className="form-control form-control-oz"
                  value={values.tel || ""}
                  onChange={(e) =>
                    setValues({ ...values, tel: e.target.value })
                  }
                />
              </div>
              <div className="oz-form__field">
                <label className="form-label">Ville</label>
                <input
                  type="text"
                  className="form-control form-control-oz"
                  value={values.nomVille || ""}
                  onChange={(e) =>
                    setValues({ ...values, nomVille: e.target.value })
                  }
                />
              </div>
              <div className="oz-form__field">
                <label className="form-label">Code postal</label>
                <input
                  type="text"
                  placeholder="5 chiffres"
                  pattern="\d{5}"
                  className="form-control form-control-oz"
                  value={values.codePostal || ""}
                  onChange={(e) =>
                    setValues({ ...values, codePostal: e.target.value })
                  }
                />
              </div>
              <div className="oz-form__field oz-form__field--full">
                <label className="form-label">Numéro Adeli</label>
                <input
                  type="text"
                  placeholder="9 chiffres"
                  pattern="\d{9}"
                  className="form-control form-control-oz"
                  value={values.numAdeli || ""}
                  onChange={(e) =>
                    setValues({ ...values, numAdeli: e.target.value })
                  }
                />
              </div>
            </div>
          </section>

          <div className="oz-form__actions">
            <button type="submit" className="btn btn-oz-primary">
              Enregistrer
            </button>
            <Link to="/Admin" className="btn btn-oz-ghost">
              Annuler
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default UpdatePraticien;
