import React from "react";
import DatePicker from "../../../ui/DatePicker";
import BoolChoice from "../../../ui/BoolChoice";

const AccouchementFields = ({
  idPrefix = "acc",
  dateAccouchement,
  setDateAccouchement,
  dureeTravail,
  setDureeTravail,
  difficulteTravail,
  setDifficulteTravail,
  accouchementProvoque,
  setAccouchementProvoque,
  cesarienne,
  setCesarienne,
  peridurale,
  setPeridurale,
  extractionInstrumentale,
  setExtractionInstrumentale,
  ocytocine,
  setOcytocine,
  circulaireDuCordonOmbilical,
  setCirculaireDuCordonOmbilical,
  aideManuellePoussee,
  setAideManuellePoussee,
  complication,
  setComplication,
  episiotomie,
  setEpisiotomie,
  dechirure,
  setDechirure,
  reeducationPerinee,
  setReeducationPerinee,
  presentationAAccouchement,
  setPresentationAAccouchement,
  ageDateAccouchement,
  setAgeDateAccouchement,
}) => {
  return (
    <div className="acc-form">
      <section className="acc-form__section">
        <h4 className="acc-form__section-title">Informations générales</h4>
        <div className="acc-form__grid">
          <div className="acc-form__field">
            <label className="form-label" htmlFor={`${idPrefix}-date`}>
              Date d&apos;accouchement
            </label>
            <DatePicker
              id={`${idPrefix}-date`}
              required
              value={dateAccouchement}
              onChange={setDateAccouchement}
            />
          </div>
          <div className="acc-form__field">
            <label className="form-label" htmlFor={`${idPrefix}-age`}>
              Âge à la date d&apos;accouchement
            </label>
            <input
              type="number"
              className="form-control form-control-oz"
              id={`${idPrefix}-age`}
              value={ageDateAccouchement}
              onChange={(e) => setAgeDateAccouchement(e.target.value)}
            />
          </div>
          <div className="acc-form__field">
            <label className="form-label" htmlFor={`${idPrefix}-duree`}>
              Durée du travail
            </label>
            <input
              type="number"
              className="form-control form-control-oz"
              id={`${idPrefix}-duree`}
              value={dureeTravail}
              onChange={(e) => setDureeTravail(e.target.value)}
            />
          </div>
          <div className="acc-form__field">
            <label className="form-label" htmlFor={`${idPrefix}-diff`}>
              Difficulté du travail
            </label>
            <input
              type="text"
              className="form-control form-control-oz"
              id={`${idPrefix}-diff`}
              value={difficulteTravail}
              onChange={(e) => setDifficulteTravail(e.target.value)}
            />
          </div>
          <div className="acc-form__field acc-form__field--full">
            <label className="form-label" htmlFor={`${idPrefix}-pres`}>
              Présentation à l&apos;accouchement
            </label>
            <input
              type="text"
              className="form-control form-control-oz"
              id={`${idPrefix}-pres`}
              value={presentationAAccouchement}
              onChange={(e) => setPresentationAAccouchement(e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="acc-form__section">
        <h4 className="acc-form__section-title">Déroulement</h4>
        <div className="acc-form__grid acc-form__grid--bool">
          <BoolChoice
            label="Accouchement provoqué"
            name={`${idPrefix}-provoque`}
            value={accouchementProvoque}
            onChange={setAccouchementProvoque}
          />
          <BoolChoice
            label="Césarienne"
            name={`${idPrefix}-cesarienne`}
            value={cesarienne}
            onChange={setCesarienne}
          />
          <BoolChoice
            label="Péridurale"
            name={`${idPrefix}-peridurale`}
            value={peridurale}
            onChange={setPeridurale}
          />
          <BoolChoice
            label="Extraction instrumentale"
            name={`${idPrefix}-extraction`}
            value={extractionInstrumentale}
            onChange={setExtractionInstrumentale}
          />
          <BoolChoice
            label="Ocytocine"
            name={`${idPrefix}-ocytocine`}
            value={ocytocine}
            onChange={setOcytocine}
          />
          <BoolChoice
            label="Circulaire du cordon"
            name={`${idPrefix}-cordon`}
            value={circulaireDuCordonOmbilical}
            onChange={setCirculaireDuCordonOmbilical}
          />
          <BoolChoice
            label="Aide manuelle à la poussée"
            name={`${idPrefix}-poussee`}
            value={aideManuellePoussee}
            onChange={setAideManuellePoussee}
          />
        </div>
      </section>

      <section className="acc-form__section">
        <h4 className="acc-form__section-title">Suites &amp; périnée</h4>
        <div className="acc-form__grid acc-form__grid--bool">
          <BoolChoice
            label="Épisiotomie"
            name={`${idPrefix}-episiotomie`}
            value={episiotomie}
            onChange={setEpisiotomie}
          />
          <BoolChoice
            label="Déchirure"
            name={`${idPrefix}-dechirure`}
            value={dechirure}
            onChange={setDechirure}
          />
          <BoolChoice
            label="Rééducation périnée"
            name={`${idPrefix}-reeduc`}
            value={reeducationPerinee}
            onChange={setReeducationPerinee}
          />
        </div>
        <div className="acc-form__field acc-form__field--full">
          <label className="form-label" htmlFor={`${idPrefix}-comp`}>
            Complications
          </label>
          <input
            type="text"
            className="form-control form-control-oz"
            id={`${idPrefix}-comp`}
            value={complication ?? ""}
            onChange={(e) => setComplication(e.target.value)}
            placeholder="Précisions éventuelles…"
          />
        </div>
      </section>
    </div>
  );
};

export default AccouchementFields;
