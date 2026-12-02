import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { API_BASE } from "../../../../api/client";
import DatePicker from "../../../ui/DatePicker";
import BoolChoice from "../../../ui/BoolChoice";

const PhysiqueDetail = ({
  idPatient,
  idPhysiqueSelected,
  countMesure,
  setCountMesure,
  setDisplayCaracteristiquesPhysiquesDetail,
}) => {
  const token = localStorage.getItem("token");
  const [dateMesure, setDateMesure] = useState("");
  const [taille, setTaille] = useState("");
  const [poids, setPoids] = useState("");
  const [lunettes, setlunettes] = useState(null);
  const [dentaire, setdentaire] = useState(null);
  const [droitier, setdroitier] = useState(null);
  const [mesureSelected, setMesureSelected] = useState(null);

  const formData = {
    dateMesure,
    taille,
    poids,
    lunettes,
    dentaire,
    droitier,
  };

  const assign = (elem) => {
    if (elem !== null) {
      setDateMesure(elem.dateMesure);
      setPoids(elem.poids || "");
      setTaille(elem.taille || "");
      setdentaire(elem.dentaire);
      setdroitier(elem.droitier);
      setlunettes(elem.lunettes);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      if (idPhysiqueSelected) {
        try {
          const response = await axios.get(
            `${API_BASE}/api/physique/${idPhysiqueSelected}`,
            { headers: { Authorization: "Bearer " + token } }
          );
          setMesureSelected(response.data);
          assign(response.data);
        } catch (error) {
          if (import.meta.env.DEV) console.error(error);
        }
      } else {
        setMesureSelected(null);
        setDateMesure("");
        setPoids("");
        setTaille("");
        setdentaire(null);
        setdroitier(null);
        setlunettes(null);
      }
    };
    fetchData();
  }, [idPhysiqueSelected]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mesureSelected) {
      axios
        .put(`${API_BASE}/api/physique/${idPhysiqueSelected}`, formData, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then(() => {
          Swal.fire({
            title: "Mise à jour effectuée",
            icon: "success",
            customClass: { popup: "oz-swal", confirmButton: "btn btn-oz-primary" },
            buttonsStyling: false,
          });
          setCountMesure(countMesure + 1);
        })
        .catch((error) => {
          if (import.meta.env.DEV) console.log(error);
        });
    } else {
      axios
        .post(`${API_BASE}/api/physique/${idPatient}`, formData, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then(() => {
          Swal.fire({
            title: "Création faite",
            icon: "success",
            customClass: { popup: "oz-swal", confirmButton: "btn btn-oz-primary" },
            buttonsStyling: false,
          });
          setCountMesure(countMesure + 1);
        })
        .catch((error) => {
          if (import.meta.env.DEV) console.log(error);
        });
    }
  };

  const deleteMesure = () => {
    Swal.fire({
      title: "Supprimer cette mesure ?",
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
        .delete(`${API_BASE}/api/physique/${idPhysiqueSelected}`, {
          headers: { Authorization: "Bearer " + token },
        })
        .then(() => {
          setCountMesure(countMesure + 1);
          setDisplayCaracteristiquesPhysiquesDetail(false);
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

  return (
    <div>
      <div className="pm__panel-head">
        <h3>
          {idPhysiqueSelected ? "Détail de la mesure" : "Nouvelle mesure"}
        </h3>
        {idPhysiqueSelected && (
          <button
            type="button"
            className="btn btn-oz-danger btn-sm"
            onClick={deleteMesure}
          >
            Supprimer
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="oz-form">
        <section className="oz-form__section">
          <h4 className="oz-form__section-title">Mesures</h4>
          <div className="oz-form__grid">
            <div className="oz-form__field">
              <label className="form-label">Date de mesure</label>
              <DatePicker
                name="dateMesure"
                value={dateMesure}
                onChange={setDateMesure}
                required
              />
            </div>
            <div className="oz-form__field">
              <label className="form-label">Poids (kg)</label>
              <input
                type="number"
                name="poids"
                value={poids}
                onChange={(e) => setPoids(e.target.value)}
                className="form-control form-control-oz"
              />
            </div>
            <div className="oz-form__field">
              <label className="form-label">Taille (cm)</label>
              <input
                type="number"
                name="taille"
                value={taille}
                onChange={(e) => setTaille(e.target.value)}
                className="form-control form-control-oz"
              />
            </div>
          </div>
        </section>

        <section className="oz-form__section">
          <h4 className="oz-form__section-title">Particularités</h4>
          <div className="oz-form__grid oz-form__grid--bool">
            <BoolChoice
              label="Droitier"
              name="droitier"
              value={droitier}
              onChange={setdroitier}
            />
            <BoolChoice
              label="Lunettes"
              name="lunettes"
              value={lunettes}
              onChange={setlunettes}
            />
            <BoolChoice
              label="Appareil dentaire"
              name="dentaire"
              value={dentaire}
              onChange={setdentaire}
            />
          </div>
        </section>

        <div className="pm__actions">
          <button type="submit" className="btn btn-oz-primary">
            {mesureSelected ? "Mettre à jour" : "Créer"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PhysiqueDetail;
