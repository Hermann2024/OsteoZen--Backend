import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import ModalMedecinForm from "../../module medecin traitant/ModalMedecinForm";
import Swal from "sweetalert2";
import { API_BASE } from "../../../api/client";
import DatePicker from "../../ui/DatePicker";
import ChoiceGroup from "../../ui/ChoiceGroup";

// Composant pour mettre à jour les informations d'un patient
const PatientUpdateForm = ({ idPatient }) => {
  // Récupération du token depuis le localStorage
  const token = localStorage.getItem("token");

  // Déclaration des états pour gérer les différentes informations du patient
  const [listDoc, setListDoc] = useState([]);
  const navigate = useNavigate();
  const [dateNaissance, setDateNaissance] = useState("");
  const [nomGenre, setNomGenre] = useState("");
  const [nomProfession, setNomProfession] = useState("");
  const [nomTypePatient, setNomTypePatient] = useState("");
  const [nomPatient, setNomPatient] = useState("");
  const [prenomPatient, setPrenomPatient] = useState("");
  const [email, setEmail] = useState("");
  const [tel, setTel] = useState("");
  const [medecinTraitantComplet, setMedecinTraitantComplet] = useState("");
  const [nomVille, setNomVille] = useState("");
  const [codePostal, setCodePostal] = useState("");
  const [count, setCount] = useState(0); // pour actualiser la liste des médecins quand un ajout est fait
  const idModalDoc = "idModalDoc";



  // Effet pour charger la liste des médecins traitants quand le count change
  useEffect(() => {
    const loadAllDoc = async () => {
      try {
        const response = await axios.get(
          `${API_BASE}/api/medecintraitant/all`,
          {
            headers: {
              Authorization: "Bearer " + token,
            },
          }
        );
        setListDoc(response.data);
      } catch (error) {
        console.error(error);
      }
    };

    loadAllDoc();
  }, [count]);

  // Effet pour charger les informations du patient quand le composant est monté
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(
          `${API_BASE}/api/patient/${idPatient}`,
          {
            headers: {
              Authorization: "Bearer " + token,
            },
          }
        );

        const data = response.data;
        // Mise à jour des états avec les données récupérées
        setDateNaissance(data.dateNaissance || "");
        setNomGenre(data.nomGenre || "");
        setNomProfession(data.nomProfession || "");
        setNomTypePatient(data.nomTypePatient || "");
        setNomPatient(data.nomPatient || "");
        setPrenomPatient(data.prenomPatient || "");
        setEmail(data.email || "");
        setTel(data.tel || "");
        setMedecinTraitantComplet(
          `${data.prenomMedecinTraitant || ""} - ${
            data.nomMedecinTraitant || ""
          } - ${data.villeMedecinTraitant || ""} -  ${
            data.codePostalMedecinTraitant || ""
          }`
        );
        setNomVille(data.nomVille || "");
        setCodePostal(data.codePostal || "");
      } catch (error) {
        console.error(error);
        localStorage.clear();
        navigate("/login");
      }
    };

    fetchData();
  }, []);

  // Fonction pour gérer la soumission du formulaire
  const handleSubmit = async (event) => {
    event.preventDefault();
    // Extraction des informations du médecin traitant
    const [
      prenomMedecinTraitant,
      nomMedecinTraitant,
      villeMedecinTraitant,
      codePostalMedecinTraitant,
    ] = medecinTraitantComplet.split(" - ");

    // Création de l'objet contenant les données du formulaire
    const formData = {
      dateNaissance,
      nomVille,
      codePostal,
      nomGenre,
      nomProfession,
      nomTypePatient,
      nomMedecinTraitant: nomMedecinTraitant,
      prenomMedecinTraitant: prenomMedecinTraitant,
      villeMedecinTraitant: villeMedecinTraitant,
      codePostalMedecinTraitant: codePostalMedecinTraitant,
      nomPatient,
      prenomPatient,
      email,
      tel,
    };

    try {
      const response = await axios.put(
        `${API_BASE}/api/patient/${idPatient}`,
        formData,
        {
          headers: {
            Authorization: "Bearer " + token,
          },
        }
      );
      Swal.fire("Mise à jour effectuée!");
      console.log(response.data);
    } catch (error) {
      console.error(error);
      localStorage.clear();
      navigate("/login");
    }
  };

  return (
    <div>
      <div className="pm__panel-head">
        <div>
          <h2>Profil patient</h2>
          <p className="oz-page__sub">Identité et coordonnées</p>
        </div>
        <button
          type="button"
          className="btn btn-oz-secondary btn-sm"
          data-bs-toggle="modal"
          data-bs-target={`#Modal-${idModalDoc}`}
        >
          + Médecin traitant
        </button>
      </div>
      <ModalMedecinForm
        idModalDoc={idModalDoc}
        count={count}
        setCount={setCount}
      />

      <form onSubmit={handleSubmit} className="oz-form">
        <section className="oz-form__section">
          <h3 className="oz-form__section-title">Identité</h3>
          <div className="oz-form__grid">
            <div className="oz-form__field">
              <label htmlFor="nomPatient" className="form-label">
                Nom
              </label>
              <input
                type="text"
                className="form-control form-control-oz"
                id="nomPatient"
                required
                value={nomPatient}
                onChange={(e) => setNomPatient(e.target.value)}
              />
            </div>
            <div className="oz-form__field">
              <label htmlFor="prenomPatient" className="form-label">
                Prénom
              </label>
              <input
                type="text"
                className="form-control form-control-oz"
                id="prenomPatient"
                required
                value={prenomPatient}
                onChange={(e) => setPrenomPatient(e.target.value)}
              />
            </div>
            <div className="oz-form__field">
              <label htmlFor="dateNaissance" className="form-label">
                Date de naissance
              </label>
              <DatePicker
                id="dateNaissance"
                required
                value={dateNaissance}
                onChange={setDateNaissance}
              />
            </div>
            <div className="oz-form__field">
              <label htmlFor="nomProfession" className="form-label">
                Profession
              </label>
              <input
                type="text"
                className="form-control form-control-oz"
                id="nomProfession"
                value={nomProfession}
                onChange={(e) => setNomProfession(e.target.value)}
              />
            </div>
            <div className="oz-form__field">
              <ChoiceGroup
                label="Genre"
                name="nomGenre-upd"
                value={nomGenre}
                onChange={setNomGenre}
                options={[
                  { value: "Homme", label: "Homme" },
                  { value: "Femme", label: "Femme" },
                  { value: "Sans", label: "Sans" },
                ]}
              />
            </div>
            <div className="oz-form__field">
              <ChoiceGroup
                label="Type de patient"
                name="nomTypePatient-upd"
                value={nomTypePatient}
                onChange={setNomTypePatient}
                options={[
                  { value: "Adulte", label: "Adulte" },
                  { value: "Enfant", label: "Enfant" },
                  { value: "Bebe", label: "Bébé" },
                ]}
              />
            </div>
          </div>
        </section>

        <section className="oz-form__section">
          <h3 className="oz-form__section-title">Coordonnées &amp; suivi</h3>
          <div className="oz-form__grid">
            <div className="oz-form__field">
              <label htmlFor="nomVille" className="form-label">
                Ville
              </label>
              <input
                type="text"
                className="form-control form-control-oz"
                id="nomVille"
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
                placeholder="5 chiffres"
                pattern="\d{5}"
                value={codePostal}
                onChange={(e) => setCodePostal(e.target.value)}
              />
            </div>
            <div className="oz-form__field">
              <label htmlFor="email" className="form-label">
                Email
              </label>
              <input
                type="email"
                className="form-control form-control-oz"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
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
                value={tel}
                onChange={(e) => setTel(e.target.value)}
              />
            </div>
            <div className="oz-form__field oz-form__field--full">
              <label htmlFor="MedecinTraitant" className="form-label">
                Médecin traitant
              </label>
              <select
                className="form-select"
                id="MedecinTraitant"
                value={medecinTraitantComplet}
                onChange={(e) => setMedecinTraitantComplet(e.target.value)}
              >
                <option value="">Sélectionner le médecin traitant</option>
                {listDoc &&
                  listDoc.map((doc, index) => (
                    <option
                      key={index}
                      value={`${doc.prenomMedecinTraitant} - ${doc.nomMedecinTraitant} - ${doc.villeMedecinTraitant} - ${doc.codePostalMedecinTraitant}`}
                    >
                      {doc.prenomMedecinTraitant} {doc.nomMedecinTraitant},{" "}
                      {doc.villeMedecinTraitant}
                    </option>
                  ))}
              </select>
            </div>
          </div>
        </section>

        <div className="pm__actions">
          <button type="submit" className="btn btn-oz-primary">
            Mettre à jour
          </button>
        </div>
      </form>
    </div>
  );
};

export default PatientUpdateForm;
