import axios from "axios";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import NavBar from "../header/NavBar";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { API_BASE } from "../../api/client";
import "../../style/ListPatient.css";
import BackNav from "../ui/BackNav";

function ListPraticien() {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const [isActive,setIsActive]=useState(true);
  const [praticien, setPraticien] = useState([]);
  const [reloacCount,setReloadCount]=useState(0);

  useEffect(() => {
    axios
      .get(`${API_BASE}/api/praticien/all`, {
        headers: {
          Authorization: "Bearer " + token,
        },
      })
      .then((res) => setPraticien(res.data))
      .catch((error) => {
        console.log(error);
        if (error.response) {
          if(error.response.status===403){navigate('/Deconnexion')};
        }
      });
  }, [reloacCount]);

  const handleDelete = (id) => {
    Swal.fire({
      title: "Etes vous sûr de vouloir supprimer cette fiche antecedent ?",
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonText: "Oui",
      denyButtonText: `Non`,
    }).then((result) => {
      if (result.isConfirmed) {
    
      axios
        .delete(`${API_BASE}/api/praticien/${id}`, {
          headers: {
            Authorization: "Bearer " + token,
          },
        })
        .then((res) => {
          Swal.fire("Supprimé", "", "success");
          location.reload();
          setPraticien(
            praticien.filter((praticien) => praticien.idPraticien !== id)
          );
        })
        .catch((error) => {
          console.log(error);
          Swal.fire("Suppression impossible");
        });
    } else if (result.isDenied) {
        Swal.fire("Suppression annulée", "", "info");
      }
    });
  };




  const handleblock = (id) => {
    // Basculez l'état de isActive avec un délai
    setIsActive(!isActive);
  
    // Utilisation d'un setTimeout pour s'assurer que l'état est mis à jour
    setTimeout(async () => {
      try {
        // Effectuez la requête PUT avec la valeur mise à jour de isActive
        const response = await axios.put(
          `${API_BASE}/api/praticien/${id}`,
          { isActive: !isActive },
          {
            headers: {
              Authorization: "Bearer " + token,
            },
          }
        );
        console.log(response.data);
        setReloadCount(reloacCount+1);
  
      } catch (error) {
        console.error(error);
      }
    }, 20); 
  };
  

  return (
    <div className="list-patient-page">
      <NavBar role="ADMIN" />
      <div className="list-patient-panel">
        <div className="list-patient-panel__header">
          <div>
            <h1>Praticiens</h1>
            <p>Gérez les comptes de votre cabinet</p>
          </div>
          <div className="oz-panel__actions">
            <BackNav to="/dashboard" />
            <Link to="/create" className="btn btn-oz-primary">
              Ajouter un praticien
            </Link>
          </div>
        </div>
        <div className="table-responsive">
          <table className="table table-oz table-hover">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Prénom</th>
                <th>Email</th>
                <th>Téléphone</th>
                <th>Rôle</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {praticien.map((d, i) => (
                <tr key={i}>
                  <td className="list-patient-name">{d.nomAppUser}</td>
                  <td>{d.prenomAppUser}</td>
                  <td>{d.email}</td>
                  <td>{d.tel}</td>
                  <td>{d.nomRole}</td>
                  <td>
                    <div className="d-flex flex-wrap gap-2">
                      <Link
                        to={`/update/${d.idAppUser}`}
                        className="btn btn-oz-primary btn-sm"
                      >
                        Modifier
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(d.idAppUser)}
                        className="btn btn-oz-danger btn-sm"
                      >
                        Supprimer
                      </button>
                      <button
                        type="button"
                        onClick={() => handleblock(d.idAppUser)}
                        className="btn btn-sm"
                        style={{
                          border: "1px solid var(--oz-border)",
                          borderRadius: "var(--oz-radius-sm)",
                          fontWeight: 600,
                        }}
                      >
                        {d.isActive ? "Bloquer" : "Débloquer"}
                      </button>
                    </div>
                  </td>
                </tr>
            ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ListPraticien;
