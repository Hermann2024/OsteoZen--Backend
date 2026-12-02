import React, { useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { API_BASE } from "../../../../api/client";
import AccouchementFields from "./AccouchementFields";

const AccouchementNew = ({
  idPatient,
  setCountAccouchement,
  countAccouchement,
}) => {
  const token = localStorage.getItem("token");
  const [dateAccouchement, setDateAccouchement] = useState("");
  const [dureeTravail, setDureeTravail] = useState("");
  const [difficulteTravail, setDifficulteTravail] = useState("");
  const [accouchementProvoque, setAccouchementProvoque] = useState(null);
  const [cesarienne, setCesarienne] = useState(null);
  const [peridurale, setPeridurale] = useState(null);
  const [extractionInstrumentale, setExtractionInstrumentale] = useState(null);
  const [ocytocine, setOcytocine] = useState(null);
  const [circulaireDuCordonOmbilical, setCirculaireDuCordonOmbilical] =
    useState(null);
  const [aideManuellePoussee, setAideManuellePoussee] = useState(null);
  const [complication, setComplication] = useState(null);
  const [episiotomie, setEpisiotomie] = useState(null);
  const [dechirure, setDechirure] = useState(null);
  const [reeducationPerinee, setReeducationPerinee] = useState(null);
  const [presentationAAccouchement, setPresentationAAccouchement] =
    useState("");
  const [ageDateAccouchement, setAgeDateAccouchement] = useState("");
  const urlAccouchement = `${API_BASE}/api/accouchement/${idPatient}`;

  const handleSubmit = (event) => {
    event.preventDefault();
    const formData = {
      dateAccouchement,
      dureeTravail,
      difficulteTravail,
      accouchementProvoque,
      cesarienne,
      peridurale,
      extractionInstrumentale,
      ocytocine,
      circulaireDuCordonOmbilical,
      aideManuellePoussee,
      complication,
      episiotomie,
      dechirure,
      reeducationPerinee,
      presentationAAccouchement,
      ageDateAccouchement,
    };

    axios
      .post(urlAccouchement, formData, {
        headers: { Authorization: "Bearer " + token },
      })
      .then(() => {
        Swal.fire({
          title: "Création effectuée",
          icon: "success",
          customClass: { popup: "oz-swal", confirmButton: "btn btn-oz-primary" },
          buttonsStyling: false,
        });
        setCountAccouchement(countAccouchement + 1);
      })
      .catch((error) => {
        if (import.meta.env.DEV) console.error(error);
      });
  };

  return (
    <div>
      <div className="pm__panel-head">
        <h3>Nouvelle fiche accouchement</h3>
      </div>
      <form onSubmit={handleSubmit}>
        <AccouchementFields
          idPrefix="acc-new"
          dateAccouchement={dateAccouchement}
          setDateAccouchement={setDateAccouchement}
          dureeTravail={dureeTravail}
          setDureeTravail={setDureeTravail}
          difficulteTravail={difficulteTravail}
          setDifficulteTravail={setDifficulteTravail}
          accouchementProvoque={accouchementProvoque}
          setAccouchementProvoque={setAccouchementProvoque}
          cesarienne={cesarienne}
          setCesarienne={setCesarienne}
          peridurale={peridurale}
          setPeridurale={setPeridurale}
          extractionInstrumentale={extractionInstrumentale}
          setExtractionInstrumentale={setExtractionInstrumentale}
          ocytocine={ocytocine}
          setOcytocine={setOcytocine}
          circulaireDuCordonOmbilical={circulaireDuCordonOmbilical}
          setCirculaireDuCordonOmbilical={setCirculaireDuCordonOmbilical}
          aideManuellePoussee={aideManuellePoussee}
          setAideManuellePoussee={setAideManuellePoussee}
          complication={complication}
          setComplication={setComplication}
          episiotomie={episiotomie}
          setEpisiotomie={setEpisiotomie}
          dechirure={dechirure}
          setDechirure={setDechirure}
          reeducationPerinee={reeducationPerinee}
          setReeducationPerinee={setReeducationPerinee}
          presentationAAccouchement={presentationAAccouchement}
          setPresentationAAccouchement={setPresentationAAccouchement}
          ageDateAccouchement={ageDateAccouchement}
          setAgeDateAccouchement={setAgeDateAccouchement}
        />
        <div className="pm__actions">
          <button type="submit" className="btn btn-oz-primary">
            Créer
          </button>
        </div>
      </form>
    </div>
  );
};

export default AccouchementNew;
