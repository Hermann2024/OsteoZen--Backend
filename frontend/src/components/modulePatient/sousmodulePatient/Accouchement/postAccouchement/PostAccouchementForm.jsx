import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { API_BASE } from "../../../../../api/client";
import DatePicker from "../../../../ui/DatePicker";
import BoolChoice from "../../../../ui/BoolChoice";

const PostAccouchementForm = ({
  idAccouchementSelected,
  idPostAccouchementSelected,
  countPostAccouchement,
  setCountPostAccouchement,
}) => {
  const token = localStorage.getItem("token");
  const [dateCreation, setDateCreation] = useState("");
  const [dateUpdate, setDateUpdate] = useState("");
  const [qualiteSommeil, setQualiteSommeil] = useState("");
  const [instabiliteVesicale, setInstabiliteVesicale] = useState("");
  const [ecoulementsVaginaux, setEcoulementsVaginaux] = useState("");
  const [retourDeCouche, setRetourDeCouche] = useState(null);
  const [douleurAbdominales, setDouleurAbdominales] = useState(null);
  const [fievre, setFievre] = useState(null);
  const [infosComplementaires, setInfosComplementaires] = useState("");
  const [dataPostAccouchement, setDataPostAccouchement] = useState(null);

  const formData = {
    dateCreation,
    dateUpdate,
    qualiteSommeil,
    instabiliteVesicale,
    ecoulementsVaginaux,
    retourDeCouche,
    douleurAbdominales,
    fievre,
    infosComplementaires,
  };

  const assign = (elem) => {
    if (elem !== null) {
      setDateCreation(elem.dateCreation);
      setDateUpdate(elem.dateUpdate || "");
      setQualiteSommeil(elem.qualiteSommeil || "");
      setInstabiliteVesicale(elem.instabiliteVesicale || "");
      setEcoulementsVaginaux(elem.ecoulementsVaginaux || "");
      setRetourDeCouche(elem.retourDeCouche);
      setDouleurAbdominales(elem.douleurAbdominales);
      setFievre(elem.fievre);
      setInfosComplementaires(elem.infosComplementaires || "");
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      if (idPostAccouchementSelected) {
        try {
          const response = await axios.get(
            `${API_BASE}/api/postaccouchement/${idPostAccouchementSelected}`,
            { headers: { Authorization: "Bearer " + token } }
          );
          setDataPostAccouchement(response.data);
          assign(response.data);
        } catch (error) {
          if (import.meta.env.DEV) console.error(error);
        }
      } else {
        setDataPostAccouchement(null);
        setDateCreation("");
        setDateUpdate("");
        setQualiteSommeil("");
        setInstabiliteVesicale("");
        setEcoulementsVaginaux("");
        setRetourDeCouche(null);
        setDouleurAbdominales(null);
        setFievre(null);
        setInfosComplementaires("");
      }
    };
    fetchData();
  }, [idPostAccouchementSelected]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (dataPostAccouchement) {
      axios
        .put(
          `${API_BASE}/api/postaccouchement/${idPostAccouchementSelected}`,
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        .then(() => {
          Swal.fire({
            title: "Mise à jour effectuée",
            icon: "success",
            customClass: { popup: "oz-swal", confirmButton: "btn btn-oz-primary" },
            buttonsStyling: false,
          });
          setCountPostAccouchement(countPostAccouchement + 1);
        })
        .catch((error) => {
          if (import.meta.env.DEV) console.log(error);
        });
    } else {
      axios
        .post(
          `${API_BASE}/api/postaccouchement/${idAccouchementSelected}`,
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        .then(() => {
          Swal.fire({
            title: "Création faite",
            icon: "success",
            customClass: { popup: "oz-swal", confirmButton: "btn btn-oz-primary" },
            buttonsStyling: false,
          });
          setCountPostAccouchement(countPostAccouchement + 1);
        })
        .catch((error) => {
          if (import.meta.env.DEV) console.log(error);
        });
    }
  };

  const deletePostAcc = () => {
    Swal.fire({
      title: "Supprimer cette fiche post-partum ?",
      showDenyButton: true,
      confirmButtonText: "Oui",
      denyButtonText: "Non",
      customClass: {
        popup: "oz-swal",
        confirmButton: "btn btn-oz-primary",
        denyButton: "btn btn-oz-ghost",
      },
      buttonsStyling: false,
    }).then((result) => {
      if (!result.isConfirmed) return;
      axios
        .delete(`${API_BASE}/api/postaccouchement/${idPostAccouchementSelected}`, {
          headers: { Authorization: "Bearer " + token },
        })
        .then(() => {
          setCountPostAccouchement(countPostAccouchement + 1);
          Swal.fire({
            title: "Supprimé",
            icon: "success",
            customClass: { popup: "oz-swal", confirmButton: "btn btn-oz-primary" },
            buttonsStyling: false,
          });
        })
        .catch((error) => {
          if (import.meta.env.DEV) console.error(error);
        });
    });
  };

  const prefix = idPostAccouchementSelected
    ? `pp-${idPostAccouchementSelected}`
    : "pp-new";

  return (
    <div>
      <div className="pm__panel-head">
        <h3>
          {idPostAccouchementSelected
            ? "Fiche post-partum"
            : "Nouveau suivi post-partum"}
        </h3>
        {idPostAccouchementSelected && (
          <button
            type="button"
            className="btn btn-oz-danger btn-sm"
            onClick={deletePostAcc}
          >
            Supprimer
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="acc-form">
        <section className="acc-form__section">
          <h4 className="acc-form__section-title">Dates</h4>
          <div className="acc-form__grid">
            <div className="acc-form__field">
              <label className="form-label">Date de création</label>
              <DatePicker
                name="dateCreation"
                value={dateCreation}
                onChange={setDateCreation}
                required
              />
            </div>
            <div className="acc-form__field">
              <label className="form-label">Date de mise à jour</label>
              <DatePicker
                name="dateUpdate"
                value={dateUpdate}
                onChange={setDateUpdate}
              />
            </div>
          </div>
        </section>

        <section className="acc-form__section">
          <h4 className="acc-form__section-title">État clinique</h4>
          <div className="acc-form__grid">
            <div className="acc-form__field">
              <label className="form-label" htmlFor={`${prefix}-sommeil`}>
                Qualité du sommeil
              </label>
              <input
                type="text"
                id={`${prefix}-sommeil`}
                name="qualiteSommeil"
                value={qualiteSommeil}
                onChange={(e) => setQualiteSommeil(e.target.value)}
                className="form-control form-control-oz"
              />
            </div>
            <div className="acc-form__field">
              <label className="form-label" htmlFor={`${prefix}-vesicale`}>
                Instabilité vésicale
              </label>
              <input
                type="text"
                id={`${prefix}-vesicale`}
                name="instabiliteVesicale"
                value={instabiliteVesicale}
                onChange={(e) => setInstabiliteVesicale(e.target.value)}
                className="form-control form-control-oz"
              />
            </div>
            <div className="acc-form__field acc-form__field--full">
              <label className="form-label" htmlFor={`${prefix}-ecoul`}>
                Écoulements vaginaux
              </label>
              <input
                type="text"
                id={`${prefix}-ecoul`}
                name="ecoulementsVaginaux"
                value={ecoulementsVaginaux}
                onChange={(e) => setEcoulementsVaginaux(e.target.value)}
                className="form-control form-control-oz"
              />
            </div>
          </div>
          <div className="acc-form__grid acc-form__grid--bool">
            <BoolChoice
              label="Retour de couches"
              name={`${prefix}-retour`}
              value={retourDeCouche}
              onChange={setRetourDeCouche}
            />
            <BoolChoice
              label="Douleurs abdominales"
              name={`${prefix}-douleur`}
              value={douleurAbdominales}
              onChange={setDouleurAbdominales}
            />
            <BoolChoice
              label="Fièvre"
              name={`${prefix}-fievre`}
              value={fievre}
              onChange={setFievre}
            />
          </div>
        </section>

        <section className="acc-form__section">
          <h4 className="acc-form__section-title">Notes</h4>
          <div className="acc-form__field">
            <label className="form-label" htmlFor={`${prefix}-infos`}>
              Infos complémentaires
            </label>
            <textarea
              id={`${prefix}-infos`}
              name="infosComplementaires"
              value={infosComplementaires}
              onChange={(e) => setInfosComplementaires(e.target.value)}
              className="form-control form-control-oz"
              rows={4}
              placeholder="Observations, consignes, suivi…"
            />
          </div>
        </section>

        <div className="pm__actions">
          <button type="submit" className="btn btn-oz-primary">
            {dataPostAccouchement ? "Mettre à jour" : "Créer"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostAccouchementForm;
