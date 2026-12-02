import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import NavBar from "../header/NavBar";
import "../../style/ListPatient.css";
import { API_BASE } from "../../api/client";
import { getUserId } from "../../utils/auth";
import BackNav from "../ui/BackNav";

const ListPatient = () => {
  const [userId, setUserId] = useState(null);
  const token = localStorage.getItem("token");
  const urlList = `${API_BASE}/api/patient/all/${userId}`;
  const urlDelete = `${API_BASE}/api/patient`;
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [searchItem, setSearchItem] = useState("");
  const [filteredList, setFilteredList] = useState([]);
  const [count, setCount] = useState(0);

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
    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await axios.get(urlList, {
          headers: {
            Authorization: "Bearer " + token,
          },
        });
        setList(response.data);
      } catch (error) {
        if (import.meta.env.DEV) {
          console.error(error);
        }
        navigate("/Deconnexion");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [count, userId]);

  // Fonction pour sélectionner un patient et naviguer vers sa fiche détaillée
  const selectPatient = (elem) => {
    navigate("/patient/" + elem.idPatient);
  };

  // Effet pour filtrer la liste des patients en fonction de la recherche
  useEffect(() => {
    setFilteredList(
      list.filter(
        (elem) =>
          elem.prenomPatient.toLowerCase().includes(searchItem.toLowerCase()) ||
          elem.nomPatient.toLowerCase().includes(searchItem.toLowerCase())
      )
    );
  }, [searchItem, list]);

  // Fonction pour naviguer vers la page de création d'un nouveau patient
  const CreateNewPatient = () => {
    navigate("/CreateNewPatient");
  };

  // Fonction pour supprimer un patient
  const deletePatient = (id) => {
    if (userId) {
      // Message de confirmation de suppression
      Swal.fire({
        title: "Etes vous sûr de vouloir supprimer ce patient ?",
        showDenyButton: true,
        showCancelButton: true,
        confirmButtonText: "Oui",
        denyButtonText: `Non`,
      }).then((result) => {
        if (result.isConfirmed) {
          const deleteData = async () => {
            try {
              const response = await axios.delete(urlDelete + "/" + id, {
                headers: {
                  Authorization: "Bearer " + token,
                },
              });
              Swal.fire("Supprimé", "", "success");
              setCount(count + 1); // Met à jour la liste des patients après suppression
            } catch (error) {
              Swal.fire("Suppression impossible");
              console.error(error);
            }
          };
          deleteData();
        } else if (result.isDenied) {
          Swal.fire("Suppression annulée", "", "info");
        }
      });
    }
  };

  return (
    <div className="list-patient-page">
      <NavBar role="PRATICIEN" />

      <div className="list-patient-panel">
        <div className="list-patient-panel__header">
          <div>
            <h1>Patients</h1>
            <p>Recherchez et ouvrez une fiche patient</p>
          </div>
          <div className="oz-panel__actions">
            <BackNav to="/dashboard" />
            <button onClick={CreateNewPatient} className="btn btn-oz-primary">
              Nouveau patient
            </button>
          </div>
        </div>

        <div className="list-patient-search">
          <input
            type="text"
            className="form-control form-control-oz"
            placeholder="Rechercher un patient..."
            aria-label="Recherche Patient"
            value={searchItem}
            onChange={(e) => setSearchItem(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="oz-loading">Chargement des patients...</div>
        ) : (
          <div className="table-responsive">
            <table className="table table-oz table-hover">
              <thead>
                <tr>
                  <th scope="col">Nom</th>
                  <th scope="col">Prénom</th>
                  <th scope="col">Date de naissance</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredList &&
                  filteredList.map((patient) => (
                    <tr key={patient.idPatient}>
                      <td
                        className="list-patient-name"
                        onClick={() => selectPatient(patient)}
                      >
                        {patient.nomPatient}
                      </td>
                      <td onClick={() => selectPatient(patient)}>
                        {patient.prenomPatient}
                      </td>
                      <td>{patient.dateNaissance}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-oz-danger btn-sm"
                          onClick={() => deletePatient(patient.idPatient)}
                        >
                          Supprimer
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ListPatient;
