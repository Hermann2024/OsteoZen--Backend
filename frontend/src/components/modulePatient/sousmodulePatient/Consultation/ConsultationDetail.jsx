import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import BodyPainMap from "./BodyPainMap";
import { API_BASE } from "../../../../api/client";
import api from "../../../../api/client";
import DatePicker from "../../../ui/DatePicker";

const parseZones = (schema) => {
  if (!schema) return [];
  try {
    const parsed = JSON.parse(schema);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const eurosToCentimes = (value) => {
  if (value === "" || value == null) return null;
  const n = Number(String(value).replace(",", "."));
  if (Number.isNaN(n) || n < 0) return null;
  return Math.round(n * 100);
};

const centimesToEuros = (centimes) => {
  if (centimes == null) return "";
  return (centimes / 100).toFixed(2);
};

const ConsultationDetail = ({
  idPatient,
  idRendezVousSelected,
  countRendezVous,
  setCountRendezVous,
  setDisplayRendezVousDetail,
}) => {
  const token = localStorage.getItem("token");
  const [dateRendeVous, setDateRendeVous] = useState("");
  const [syntheseRendezVous, setSyntheseRendezVous] = useState("");
  const [selectedZones, setSelectedZones] = useState([]);
  const [montantEuros, setMontantEuros] = useState("");
  const [paye, setPaye] = useState(false);
  const [rendezVousSelected, setRendezVousSelected] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [templatePick, setTemplatePick] = useState("");
  const [savingTemplate, setSavingTemplate] = useState(false);

  const formData = {
    dateRendeVous,
    syntheseRendezVous,
    schemaRendezVous: JSON.stringify(selectedZones),
    montantCentimes: eurosToCentimes(montantEuros),
    paye,
  };

  const assign = (elem) => {
    if (elem !== null) {
      setDateRendeVous(elem.dateRendeVous);
      setSyntheseRendezVous(elem.syntheseRendezVous || "");
      setSelectedZones(parseZones(elem.schemaRendezVous));
      setMontantEuros(centimesToEuros(elem.montantCentimes));
      setPaye(Boolean(elem.paye));
    }
  };

  const loadTemplates = async () => {
    try {
      const res = await api.get("/api/note-templates");
      setTemplates(res.data || []);
    } catch {
      setTemplates([]);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      if (idRendezVousSelected) {
        try {
          const response = await axios.get(
            `${API_BASE}/api/rendezvous/${idRendezVousSelected}`,
            {
              headers: {
                Authorization: "Bearer " + token,
              },
            }
          );
          setRendezVousSelected(response.data);
          assign(response.data);
        } catch (error) {
          console.error(error);
        }
      } else {
        setRendezVousSelected(null);
        setDateRendeVous("");
        setSyntheseRendezVous("");
        setSelectedZones([]);
        setMontantEuros("");
        setPaye(false);
      }
    };
    fetchData();
  }, [idRendezVousSelected]);

  const insertTemplate = () => {
    const tpl = templates.find((t) => String(t.idNoteTemplate) === String(templatePick));
    if (!tpl) return;
    setSyntheseRendezVous((prev) =>
      prev && prev.trim() ? `${prev.trim()}\n\n${tpl.contenu}` : tpl.contenu
    );
  };

  const saveAsTemplate = async () => {
    if (!syntheseRendezVous.trim()) {
      Swal.fire({
        title: "Synthèse vide",
        text: "Écrivez d’abord une note pour en faire un modèle.",
        icon: "info",
        customClass: { popup: "oz-swal", confirmButton: "btn btn-oz-primary" },
        buttonsStyling: false,
      });
      return;
    }
    const { value: titre } = await Swal.fire({
      title: "Nom du modèle",
      input: "text",
      inputPlaceholder: "Ex. Cervicalgie aiguë",
      showCancelButton: true,
      confirmButtonText: "Enregistrer",
      cancelButtonText: "Annuler",
      customClass: { popup: "oz-swal", confirmButton: "btn btn-oz-primary" },
      buttonsStyling: false,
    });
    if (!titre) return;
    setSavingTemplate(true);
    try {
      await api.post("/api/note-templates", {
        titre,
        contenu: syntheseRendezVous.trim(),
      });
      await loadTemplates();
      Swal.fire({
        title: "Modèle enregistré",
        icon: "success",
        customClass: { popup: "oz-swal", confirmButton: "btn btn-oz-primary" },
        buttonsStyling: false,
      });
    } catch (e) {
      Swal.fire({
        title: "Erreur",
        text: e.response?.data?.message || "Impossible d’enregistrer le modèle",
        icon: "error",
        customClass: { popup: "oz-swal", confirmButton: "btn btn-oz-primary" },
        buttonsStyling: false,
      });
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (rendezVousSelected) {
      axios
        .put(
          `${API_BASE}/api/rendezvous/${idRendezVousSelected}`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )
        .then(() => {
          Swal.fire("Mise à jour effectuée");
          setCountRendezVous(countRendezVous + 1);
        })
        .catch((error) => console.log(error));
    } else {
      axios
        .post(`${API_BASE}/api/rendezvous/${idPatient}`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        .then(() => {
          Swal.fire("Création faite");
          setCountRendezVous(countRendezVous + 1);
        })
        .catch((error) => console.log(error));
    }
  };

  const deleteRendezVous = () => {
    Swal.fire({
      title: "Etes vous sûr de vouloir supprimer ce rendez-vous ?",
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonText: "Oui",
      denyButtonText: `Non`,
    }).then((result) => {
      if (result.isConfirmed) {
        const deleteData = async () => {
          try {
            await axios.delete(
              `${API_BASE}/api/rendezvous/${idRendezVousSelected}`,
              {
                headers: {
                  Authorization: "Bearer " + token,
                },
              }
            );
            setCountRendezVous(countRendezVous + 1);
            setDisplayRendezVousDetail(false);
          } catch (error) {
            console.error(error);
          }
        };
        deleteData();
        Swal.fire("Supprimé", "", "success");
      } else if (result.isDenied) {
        Swal.fire("Suppression annulée", "", "info");
      }
    });
  };

  return (
    <div className="consultation-detail">
      <div className="consultation-detail__header">
        <h3>
          {idRendezVousSelected ? "Détail du rendez-vous" : "Nouvelle consultation"}
        </h3>
        {idRendezVousSelected && (
          <button
            type="button"
            className="btn btn-oz-danger"
            onClick={deleteRendezVous}
          >
            Supprimer
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="consultation-detail__form">
        <div className="mb-3">
          <label className="form-label">Date du rendez-vous</label>
          <DatePicker
            name="dateRendeVous"
            value={dateRendeVous}
            onChange={setDateRendeVous}
            required
          />
        </div>

        <div className="mb-3 consultation-templates">
          <label className="form-label">Modèles de notes</label>
          <div className="consultation-templates__row">
            <select
              className="form-control form-control-oz"
              value={templatePick}
              onChange={(e) => setTemplatePick(e.target.value)}
            >
              <option value="">Choisir un modèle…</option>
              {templates.map((t) => (
                <option key={t.idNoteTemplate} value={t.idNoteTemplate}>
                  {t.titre}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-oz-secondary btn-sm"
              onClick={insertTemplate}
              disabled={!templatePick}
            >
              Insérer
            </button>
            <button
              type="button"
              className="btn btn-oz-secondary btn-sm"
              onClick={saveAsTemplate}
              disabled={savingTemplate}
            >
              Sauver comme modèle
            </button>
          </div>
        </div>

        <div className="mb-3">
          <label className="form-label">Synthèse</label>
          <textarea
            name="syntheseRendezVous"
            value={syntheseRendezVous}
            onChange={(e) => setSyntheseRendezVous(e.target.value)}
            className="form-control form-control-oz"
            rows={5}
            placeholder="Notes cliniques, motif, traitement..."
          />
        </div>

        <div className="mb-3 consultation-honoraires">
          <div>
            <label className="form-label">Honoraires (€)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              className="form-control form-control-oz"
              placeholder="ex. 60"
              value={montantEuros}
              onChange={(e) => setMontantEuros(e.target.value)}
            />
          </div>
          <label className="consultation-honoraires__paye">
            <input
              type="checkbox"
              checked={paye}
              onChange={(e) => setPaye(e.target.checked)}
            />
            Payé
          </label>
        </div>

        <BodyPainMap
          selectedZones={selectedZones}
          onChange={setSelectedZones}
        />

        <div className="consultation-detail__actions">
          <button type="submit" className="btn btn-oz-primary">
            {rendezVousSelected ? "Mettre à jour" : "Créer"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ConsultationDetail;
