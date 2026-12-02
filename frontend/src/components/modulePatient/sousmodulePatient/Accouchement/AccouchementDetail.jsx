import React, { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { API_BASE } from "../../../../api/client";
import AccouchementFields from "./AccouchementFields";

const AccouchementDetail = ({
  idAccouchementSelected,
  setCountAccouchement,
  countAccouchement,
  setDisplayAccouchementDetail,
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
  const urlAccouchement = `${API_BASE}/api/accouchement/${idAccouchementSelected}`;

  const assign = (elem) => {
    if (elem !== null) {
      setDateAccouchement(elem.dateAccouchement);
      setDureeTravail(elem.dureeTravail);
      setDifficulteTravail(elem.difficulteTravail);
      setAccouchementProvoque(elem.accouchementProvoque);
      setCesarienne(elem.cesarienne);
      setPeridurale(elem.peridurale);
      setExtractionInstrumentale(elem.extractionInstrumentale);
      setOcytocine(elem.ocytocine);
      setCirculaireDuCordonOmbilical(elem.circulaireDuCordonOmbilical);
      setAideManuellePoussee(elem.aideManuellePoussee);
      setComplication(elem.complication);
      setEpisiotomie(elem.episiotomie);
      setDechirure(elem.dechirure);
      setReeducationPerinee(elem.reeducationPerinee);
      setPresentationAAccouchement(elem.presentationAAccouchement);
      setAgeDateAccouchement(elem.ageDateAccouchement);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(urlAccouchement, {
          headers: { Authorization: "Bearer " + token },
        });
        assign(response.data);
      } catch (error) {
        if (import.meta.env.DEV) console.error(error);
      }
    };
    fetchData();
  }, [idAccouchementSelected]);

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
      .put(urlAccouchement, formData, {
        headers: { Authorization: "Bearer " + token },
      })
      .then((response) => {
        assign(response.data);
        Swal.fire({
          title: "Mise à jour effectuée",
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

  const deleteAccouchement = () => {
    Swal.fire({
      title: "Supprimer cette fiche accouchement ?",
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
        .delete(urlAccouchement, {
          headers: { Authorization: "Bearer " + token },
        })
        .then(() => {
          setCountAccouchement(countAccouchement + 1);
          setDisplayAccouchementDetail(false);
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
        <h3>Fiche accouchement</h3>
        <button
          type="button"
          className="btn btn-oz-danger btn-sm"
          onClick={deleteAccouchement}
        >
          Supprimer
        </button>
      </div>
      <form onSubmit={handleSubmit}>
        <AccouchementFields
          idPrefix={`acc-detail-${idAccouchementSelected}`}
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
            Mettre à jour
          </button>
        </div>
      </form>
    </div>
  );
};

export default AccouchementDetail;
