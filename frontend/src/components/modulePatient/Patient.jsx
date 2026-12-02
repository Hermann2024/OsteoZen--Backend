import React, { useEffect, useState } from "react";
import NavBar from "../header/NavBar";
import { useStorage } from "../StorageContext";
import { Link, useNavigate, useParams } from "react-router-dom";
import AntecedentAccueil from "./sousmodulePatient/Antecedent menu/AntecedentAccueil";
import AntecedentBebeAccueil from "./sousmodulePatient/AntecedentBebe Menu/AntecedentBebeAccueil";
import Accouchement from "./sousmodulePatient/Accouchement/Accouchement";
import Grossesse from "./sousmodulePatient/Grossesse/Grossesse";
import Consultation from "./sousmodulePatient/Consultation/Consutation";
import "../../style/Patient.css";
import "../../style/PatientModule.css";
import PatientUpdateForm from "./sousmodulePatient/PatientUpdateForm";
import Physique from "./sousmodulePatient/Caracteristques physiques/Physique";
import api from "../../api/client";
import { clearSession, getUserId, getUserRole } from "../../utils/auth";
import BackNav from "../ui/BackNav";

const Patient = () => {
  const { id } = useParams();
  const [patient, setPatient] = useState();
  const [role, setRole] = useState();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const {
    displayProfil,
    setDisplayProfil,
    displayAntecedent,
    setDisplayAntecedent,
    displayAccouchement,
    setDisplayAccouchement,
    displayGrossesse,
    setDisplayGrossesse,
    displayConsultation,
    setDisplayConsultation,
    displayAntecedentBebe,
    setDisplayAntecedentBebe,
    setDisplayAccouchementDetail,
    setDisplayAccouchementNew,
    displayCaracteristiquesPhysiques,
    setDisplayCaracteristiquesPhysiques,
  } = useStorage();

  const openSection = (setter) => {
    setDisplayProfil(false);
    setDisplayAntecedent(false);
    setDisplayAccouchement(false);
    setDisplayGrossesse(false);
    setDisplayConsultation(false);
    setDisplayAntecedentBebe(false);
    setDisplayAccouchementDetail(false);
    setDisplayAccouchementNew(false);
    setDisplayCaracteristiquesPhysiques(false);
    setter(true);
  };

  useEffect(() => {
    const userId = getUserId();
    const userRole = getUserRole();
    if (!userId) {
      clearSession();
      navigate("/login");
      return;
    }
    setRole(userRole);

    const fetchPatient = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await api.get(
          `/api/patient/${userId}/${parseInt(id, 10)}`
        );
        setPatient(response.data);
        openSection(setDisplayProfil);
      } catch (err) {
        setError("Impossible de charger la fiche patient.");
        if (import.meta.env.DEV) {
          console.error(err);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPatient();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, navigate]);

  if (loading) {
    return <div className="oz-loading">Chargement du dossier...</div>;
  }

  if (error || !patient) {
    return (
      <div className="oz-page">
        <NavBar role={role || getUserRole()} />
        <div className="oz-error" style={{ flexDirection: "column", gap: "1rem" }}>
          <span>{error || "Patient introuvable"}</span>
          <Link to="/List" className="btn btn-oz-primary">
            Retour à la liste
          </Link>
        </div>
      </div>
    );
  }

  const type = (patient.nomTypePatient || "").toLowerCase();
  const isBebe = type === "bebe" || type === "bébé";
  const isAdulte = type === "adulte";
  const isFemme = (patient.nomGenre || "").toLowerCase() === "femme";

  return (
    <div className="patient-page">
      <NavBar role={role} />

      <aside className="lateral">
        <div className="patient-sidebar__top">
          <BackNav to="/List" label="Liste patients" variant="ghost" />
          <div className="patient-sidebar__name">
            {patient.prenomPatient} {patient.nomPatient}
          </div>
        </div>
        <nav className="patient-sidebar__nav">
          <button
            type="button"
            className={`patient-sidebar__item ${displayProfil ? "is-active" : ""}`}
            onClick={() => openSection(setDisplayProfil)}
          >
            Profil
          </button>
          <button
            type="button"
            className={`patient-sidebar__item ${displayCaracteristiquesPhysiques ? "is-active" : ""}`}
            onClick={() => openSection(setDisplayCaracteristiquesPhysiques)}
          >
            Caractéristiques physiques
          </button>
          {!isBebe && (
            <button
              type="button"
              className={`patient-sidebar__item ${displayAntecedent ? "is-active" : ""}`}
              onClick={() => openSection(setDisplayAntecedent)}
            >
              Antécédents
            </button>
          )}
          {isBebe && (
            <button
              type="button"
              className={`patient-sidebar__item ${displayAntecedentBebe ? "is-active" : ""}`}
              onClick={() => openSection(setDisplayAntecedentBebe)}
            >
              Antécédents bébé
            </button>
          )}
          {isFemme && isAdulte && (
            <>
              <button
                type="button"
                className={`patient-sidebar__item ${displayAccouchement ? "is-active" : ""}`}
                onClick={() => openSection(setDisplayAccouchement)}
              >
                Accouchement
              </button>
              <button
                type="button"
                className={`patient-sidebar__item ${displayGrossesse ? "is-active" : ""}`}
                onClick={() => openSection(setDisplayGrossesse)}
              >
                Grossesse
              </button>
            </>
          )}
          <button
            type="button"
            className={`patient-sidebar__item ${displayConsultation ? "is-active" : ""}`}
            onClick={() => openSection(setDisplayConsultation)}
          >
            Consultation
          </button>
        </nav>
      </aside>

      <div className="patient-content-wrapper">
        <div className="patient-content">
          <div className="oz-page-toolbar">
            <BackNav to="/List" label="Retour à la liste" />
          </div>
          {displayProfil && <PatientUpdateForm idPatient={patient.idPatient} />}
          {displayCaracteristiquesPhysiques && (
            <Physique idPatient={patient.idPatient} />
          )}
          {displayAntecedent && (
            <AntecedentAccueil idPatient={patient.idPatient} />
          )}
          {displayAntecedentBebe && (
            <AntecedentBebeAccueil idPatient={patient.idPatient} />
          )}
          {displayAccouchement && (
            <Accouchement idPatient={patient.idPatient} />
          )}
          {displayGrossesse && <Grossesse idPatient={patient.idPatient} />}
          {displayConsultation && (
            <Consultation idPatient={patient.idPatient} />
          )}
        </div>
      </div>
    </div>
  );
};

export default Patient;
