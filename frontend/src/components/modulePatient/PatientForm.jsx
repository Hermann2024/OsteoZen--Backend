import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import ModalMedecinForm from "../module medecin traitant/ModalMedecinForm";
import { useNavigate } from "react-router-dom";
import NavBar from "../header/NavBar";
import Swal from "sweetalert2";
import { API_BASE } from "../../api/client";
import { getUserId, getUserRole } from "../../utils/auth";
import DatePicker from "../ui/DatePicker";
import ChoiceGroup from "../ui/ChoiceGroup";
import BackNav from "../ui/BackNav";

const PatientForm = () => {
  // États pour gérer les données du formulaire
  const [userId, setUserId] = useState(null);
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const [listDoc, setListDoc] = useState([]);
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
  const [displaySuccessMessage, setDisplaySuccessMessage] = useState(false);
  const [count, setCount] = useState(0); // Pour actualiser la liste des médecins lors d'un ajout
  const idModalDocAdd = "idModalDocAdd";

  // Référence pour le modal
  const modalRef = useRef();

  useEffect(() => {
    const id = getUserId();
    if (!id) {
      navigate("/login");
      return;
    }
    setUserId(id);
  }, [navigate]);

  // Effet pour masquer le message de succès lors du chargement du composant
  useEffect(() => {
    setDisplaySuccessMessage(false);
  }, []);

  // Effet pour charger la liste des médecins traitants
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

  // Gestionnaire de soumission du formulaire
  const handleSubmit = async (event) => {
    event.preventDefault();

    // Diviser la valeur combinée du médecin traitant
    const [
      prenomMedecinTraitant,
      nomMedecinTraitant,
      villeMedecinTraitant,
      codePostalMedecinTraitant,
    ] = medecinTraitantComplet.split(" ");

    // Créer un objet de données du formulaire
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
      // Envoyer les données du formulaire à l'API
      const response = await axios.post(
        `${API_BASE}/api/patient/${userId}`,
        formData,
        {
          headers: {
            Authorization: "Bearer " + token,
          },
        }
      );
      setDisplaySuccessMessage(true); // Afficher le message de succès
      console.log(response.data);
      navigate("/List"); // Rediriger vers la liste des patients
    } catch (error) {
      const errorMessage = error?.response?.headers?.["error-message"] || "";
      if (String(errorMessage).includes("Patient already exists for this AppUser")) {
        Swal.fire("Patient déjà existant");
      } else {
        Swal.fire(
          "Erreur",
          error?.response?.data?.message ||
            "Impossible de créer le patient. Vérifiez les champs et réessayez.",
          "error"
        );
        if (import.meta.env.DEV) console.error(error);
      }
    }
  };

  return (
    <div className="oz-page">
      <NavBar role={getUserRole() || "PRATICIEN"} />
      <div className="oz-panel oz-page-mid">
        <div className="oz-panel__head">
          <div>
            <h1 className="oz-page__title">Nouveau patient</h1>
            <p className="oz-page__sub">Créer une fiche patient</p>
          </div>
          <div className="oz-panel__actions">
            <BackNav to="/List" />
            <button
              type="button"
              className="btn btn-oz-secondary btn-sm"
              data-bs-toggle="modal"
              data-bs-target={`#Modal-${idModalDocAdd}`}
            >
              + Médecin traitant
            </button>
          </div>
        </div>
        <ModalMedecinForm
          idModalDoc={idModalDocAdd}
          count={count}
          setCount={setCount}
        />

        <form onSubmit={handleSubmit} className="oz-form">
          <section className="oz-form__section">
            <h2 className="oz-form__section-title">Identité</h2>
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
                  name="nomGenre"
                  required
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
                  name="nomTypePatient"
                  required
                  value={nomTypePatient}
                  onChange={setNomTypePatient}
                  options={[
                    { value: "adulte", label: "Adulte" },
                    { value: "enfant", label: "Enfant" },
                    { value: "bebe", label: "Bébé" },
                  ]}
                />
              </div>
            </div>
          </section>

          <section className="oz-form__section">
            <h2 className="oz-form__section-title">Coordonnées &amp; suivi</h2>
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
                  required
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
                        value={`${doc.prenomMedecinTraitant} ${doc.nomMedecinTraitant} ${doc.villeMedecinTraitant} ${doc.codePostalMedecinTraitant}`}
                      >
                        {doc.prenomMedecinTraitant} {doc.nomMedecinTraitant},{" "}
                        {doc.villeMedecinTraitant}
                      </option>
                    ))}
                </select>
              </div>
            </div>
          </section>

          <div className="oz-form__actions">
            <button type="submit" className="btn btn-oz-primary">
              Créer
            </button>
            {displaySuccessMessage && (
              <p className="oz-form__ok">Patient créé</p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default PatientForm;
