import React, { useState, useEffect } from "react";
import AntecedentBebe from "./AntecedentBebe";
import AntecedentBebeForm from "./AntecedentBebeForm";
import axios from "axios";
import { API_BASE } from "../../../../api/client";

const AntecedentBebeAccueil = ({ idPatient }) => {
  const token = localStorage.getItem("token");
  const [antecedentBebeRes, setAntecedentBebeRes] = useState();
  const [displayAntecedentBebeForm, setDisplayAntecedentBebeForm] =
    useState(false);

  useEffect(() => {
    const fetchAntecedent = async () => {
      try {
        const response = await axios.get(
          `${API_BASE}/api/antecedentbebe/${idPatient}`,
          {
            headers: { Authorization: "Bearer " + token },
          }
        );

        const data = response.data;
        setAntecedentBebeRes(data);
        setDisplayAntecedentBebeForm(!data);
      } catch (error) {
        if (import.meta.env.DEV) console.error(error);
      }
    };

    fetchAntecedent();
  }, [idPatient, token]);

  return (
    <div className="pm">
      <div className="pm__header">
        <h1>Antécédents bébé</h1>
        <p>Histoire périnatale et facteurs spécifiques</p>
      </div>
      <div className="pm__panel">
        {antecedentBebeRes && (
          <AntecedentBebe
            idAntecedentBebe={antecedentBebeRes.idAntecedentBebe}
            idPatient={idPatient}
          />
        )}
        {displayAntecedentBebeForm && (
          <AntecedentBebeForm idPatient={idPatient} />
        )}
        {!antecedentBebeRes && !displayAntecedentBebeForm && (
          <div className="pm__placeholder">
            <p>Chargement des antécédents bébé…</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AntecedentBebeAccueil;
