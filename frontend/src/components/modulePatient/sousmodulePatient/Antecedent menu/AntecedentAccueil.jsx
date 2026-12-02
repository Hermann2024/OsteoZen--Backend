import React from "react";
import Antecedent from "./Antecedent";
import AntecedentForm from "./AntecedentForm";
import { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE } from "../../../../api/client";

const AntecedentAccueil = ({ idPatient }) => {
  const token = localStorage.getItem("token");
  const [antecedentRes, setAntecedentRes] = useState();
  const [displayAntecedentForm, setDisplayAntecedentForm] = useState(false);

  useEffect(() => {
    const fetchAntecedent = async () => {
      try {
        const response = await axios.get(
          `${API_BASE}/api/antecedent/${idPatient}`,
          {
            headers: {
              Authorization: "Bearer " + token,
            },
          }
        );

        const data = response.data;
        setAntecedentRes(data);
        if (!data) {
          setDisplayAntecedentForm(true);
        } else {
          setDisplayAntecedentForm(false);
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchAntecedent();
  }, []);

  return (
    <div className="pm">
      <div className="pm__header">
        <h1>Antécédents</h1>
        <p>Histoire médicale et facteurs de risque du patient</p>
      </div>
      <div className="pm__panel">
        {antecedentRes && (
          <Antecedent
            idAntecedent={antecedentRes.idAntecedentClassique}
            idPatient={idPatient}
          />
        )}
        {displayAntecedentForm && <AntecedentForm idPatient={idPatient} />}
        {!antecedentRes && !displayAntecedentForm && (
          <div className="pm__placeholder">
            <p>Chargement des antécédents…</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AntecedentAccueil;
