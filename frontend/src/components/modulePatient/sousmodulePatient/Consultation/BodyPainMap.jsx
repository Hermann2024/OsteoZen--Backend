import React from "react";
import "./BodyPainMap.css";

export const BODY_ZONES = [
  { id: "tete", label: "Tête" },
  { id: "cou", label: "Cou / Cervicales" },
  { id: "epaule_g", label: "Épaule gauche" },
  { id: "epaule_d", label: "Épaule droite" },
  { id: "thorax", label: "Thorax / Dorsales" },
  { id: "lombaires", label: "Lombaires" },
  { id: "bassin", label: "Bassin / Sacrum" },
  { id: "hanche_g", label: "Hanche gauche" },
  { id: "hanche_d", label: "Hanche droite" },
  { id: "bras_g", label: "Bras gauche" },
  { id: "bras_d", label: "Bras droit" },
  { id: "coude_g", label: "Coude gauche" },
  { id: "coude_d", label: "Coude droit" },
  { id: "avantbras_g", label: "Avant-bras gauche" },
  { id: "avantbras_d", label: "Avant-bras droit" },
  { id: "poignet_g", label: "Poignet / Main gauche" },
  { id: "poignet_d", label: "Poignet / Main droite" },
  { id: "cuisse_g", label: "Cuisse gauche" },
  { id: "cuisse_d", label: "Cuisse droite" },
  { id: "genou_g", label: "Genou gauche" },
  { id: "genou_d", label: "Genou droit" },
  { id: "jambe_g", label: "Jambe gauche" },
  { id: "jambe_d", label: "Jambe droite" },
  { id: "cheville_g", label: "Cheville / Pied gauche" },
  { id: "cheville_d", label: "Cheville / Pied droit" },
  { id: "dos_cervicales", label: "Cervicales (dos)" },
  { id: "dos_dorsales", label: "Dorsales (dos)" },
  { id: "dos_lombaires", label: "Lombaires (dos)" },
  { id: "dos_sacrum", label: "Sacrum / Coccyx" },
  { id: "dos_epaule_g", label: "Omoplate gauche" },
  { id: "dos_epaule_d", label: "Omoplate droite" },
];

const ZONE_LABELS = Object.fromEntries(BODY_ZONES.map((z) => [z.id, z.label]));

const BodyPainMap = ({ selectedZones = [], onChange }) => {
  const toggleZone = (zoneId) => {
    if (!onChange) return;
    const next = selectedZones.includes(zoneId)
      ? selectedZones.filter((z) => z !== zoneId)
      : [...selectedZones, zoneId];
    onChange(next);
  };

  const zoneClass = (id) =>
    `body-zone ${selectedZones.includes(id) ? "is-selected" : ""}`;

  return (
    <div className="body-map">
      <div className="body-map__header">
        <h4>Schéma corporel</h4>
        <p>Cliquez sur les zones douloureuses ou pathologiques</p>
      </div>

      <div className="body-map__views">
        <div className="body-map__view">
          <span className="body-map__view-label">Face</span>
          <svg
            viewBox="0 0 220 520"
            className="body-map__svg"
            role="img"
            aria-label="Silhouette face — zones cochables"
          >
            {/* Head */}
            <ellipse
              className={zoneClass("tete")}
              cx="110"
              cy="42"
              rx="28"
              ry="34"
              onClick={() => toggleZone("tete")}
            />
            {/* Neck */}
            <rect
              className={zoneClass("cou")}
              x="98"
              y="72"
              width="24"
              height="22"
              rx="6"
              onClick={() => toggleZone("cou")}
            />
            {/* Shoulders */}
            <ellipse
              className={zoneClass("epaule_g")}
              cx="62"
              cy="110"
              rx="22"
              ry="16"
              onClick={() => toggleZone("epaule_g")}
            />
            <ellipse
              className={zoneClass("epaule_d")}
              cx="158"
              cy="110"
              rx="22"
              ry="16"
              onClick={() => toggleZone("epaule_d")}
            />
            {/* Thorax */}
            <path
              className={zoneClass("thorax")}
              d="M78 100 h64 c10 8 14 28 12 55 H66 c-2-27 2-47 12-55z"
              onClick={() => toggleZone("thorax")}
            />
            {/* Lumbar / abdomen */}
            <path
              className={zoneClass("lombaires")}
              d="M68 155 h84 v48 H68z"
              onClick={() => toggleZone("lombaires")}
            />
            {/* Pelvis */}
            <path
              className={zoneClass("bassin")}
              d="M70 203 h80 l8 28 H62z"
              onClick={() => toggleZone("bassin")}
            />
            {/* Hips */}
            <ellipse
              className={zoneClass("hanche_g")}
              cx="72"
              cy="240"
              rx="18"
              ry="16"
              onClick={() => toggleZone("hanche_g")}
            />
            <ellipse
              className={zoneClass("hanche_d")}
              cx="148"
              cy="240"
              rx="18"
              ry="16"
              onClick={() => toggleZone("hanche_d")}
            />
            {/* Arms left (patient left = our right visually for face... keep anatomical left as left of screen for praticien) */}
            <rect
              className={zoneClass("bras_g")}
              x="28"
              y="120"
              width="22"
              height="48"
              rx="10"
              onClick={() => toggleZone("bras_g")}
            />
            <ellipse
              className={zoneClass("coude_g")}
              cx="39"
              cy="178"
              rx="12"
              ry="10"
              onClick={() => toggleZone("coude_g")}
            />
            <rect
              className={zoneClass("avantbras_g")}
              x="28"
              y="188"
              width="20"
              height="46"
              rx="9"
              onClick={() => toggleZone("avantbras_g")}
            />
            <ellipse
              className={zoneClass("poignet_g")}
              cx="38"
              cy="248"
              rx="14"
              ry="12"
              onClick={() => toggleZone("poignet_g")}
            />
            {/* Arms right */}
            <rect
              className={zoneClass("bras_d")}
              x="170"
              y="120"
              width="22"
              height="48"
              rx="10"
              onClick={() => toggleZone("bras_d")}
            />
            <ellipse
              className={zoneClass("coude_d")}
              cx="181"
              cy="178"
              rx="12"
              ry="10"
              onClick={() => toggleZone("coude_d")}
            />
            <rect
              className={zoneClass("avantbras_d")}
              x="172"
              y="188"
              width="20"
              height="46"
              rx="9"
              onClick={() => toggleZone("avantbras_d")}
            />
            <ellipse
              className={zoneClass("poignet_d")}
              cx="182"
              cy="248"
              rx="14"
              ry="12"
              onClick={() => toggleZone("poignet_d")}
            />
            {/* Thighs */}
            <rect
              className={zoneClass("cuisse_g")}
              x="74"
              y="252"
              width="28"
              height="78"
              rx="12"
              onClick={() => toggleZone("cuisse_g")}
            />
            <rect
              className={zoneClass("cuisse_d")}
              x="118"
              y="252"
              width="28"
              height="78"
              rx="12"
              onClick={() => toggleZone("cuisse_d")}
            />
            {/* Knees */}
            <ellipse
              className={zoneClass("genou_g")}
              cx="88"
              cy="342"
              rx="16"
              ry="14"
              onClick={() => toggleZone("genou_g")}
            />
            <ellipse
              className={zoneClass("genou_d")}
              cx="132"
              cy="342"
              rx="16"
              ry="14"
              onClick={() => toggleZone("genou_d")}
            />
            {/* Legs */}
            <rect
              className={zoneClass("jambe_g")}
              x="76"
              y="356"
              width="24"
              height="78"
              rx="10"
              onClick={() => toggleZone("jambe_g")}
            />
            <rect
              className={zoneClass("jambe_d")}
              x="120"
              y="356"
              width="24"
              height="78"
              rx="10"
              onClick={() => toggleZone("jambe_d")}
            />
            {/* Ankles / feet */}
            <ellipse
              className={zoneClass("cheville_g")}
              cx="88"
              cy="458"
              rx="18"
              ry="14"
              onClick={() => toggleZone("cheville_g")}
            />
            <ellipse
              className={zoneClass("cheville_d")}
              cx="132"
              cy="458"
              rx="18"
              ry="14"
              onClick={() => toggleZone("cheville_d")}
            />
          </svg>
        </div>

        <div className="body-map__view">
          <span className="body-map__view-label">Dos</span>
          <svg
            viewBox="0 0 220 520"
            className="body-map__svg"
            role="img"
            aria-label="Silhouette dos — zones cochables"
          >
            <ellipse
              className={zoneClass("tete")}
              cx="110"
              cy="42"
              rx="28"
              ry="34"
              onClick={() => toggleZone("tete")}
            />
            <rect
              className={zoneClass("dos_cervicales")}
              x="98"
              y="72"
              width="24"
              height="26"
              rx="6"
              onClick={() => toggleZone("dos_cervicales")}
            />
            <ellipse
              className={zoneClass("dos_epaule_g")}
              cx="62"
              cy="112"
              rx="24"
              ry="18"
              onClick={() => toggleZone("dos_epaule_g")}
            />
            <ellipse
              className={zoneClass("dos_epaule_d")}
              cx="158"
              cy="112"
              rx="24"
              ry="18"
              onClick={() => toggleZone("dos_epaule_d")}
            />
            <path
              className={zoneClass("dos_dorsales")}
              d="M78 100 h64 c10 8 14 30 12 60 H66 c-2-30 2-52 12-60z"
              onClick={() => toggleZone("dos_dorsales")}
            />
            <path
              className={zoneClass("dos_lombaires")}
              d="M70 160 h80 v52 H70z"
              onClick={() => toggleZone("dos_lombaires")}
            />
            <path
              className={zoneClass("dos_sacrum")}
              d="M82 212 h56 l-8 30 H90z"
              onClick={() => toggleZone("dos_sacrum")}
            />
            <ellipse
              className={zoneClass("hanche_g")}
              cx="72"
              cy="248"
              rx="18"
              ry="16"
              onClick={() => toggleZone("hanche_g")}
            />
            <ellipse
              className={zoneClass("hanche_d")}
              cx="148"
              cy="248"
              rx="18"
              ry="16"
              onClick={() => toggleZone("hanche_d")}
            />
            <rect
              className={zoneClass("bras_g")}
              x="28"
              y="122"
              width="22"
              height="48"
              rx="10"
              onClick={() => toggleZone("bras_g")}
            />
            <rect
              className={zoneClass("bras_d")}
              x="170"
              y="122"
              width="22"
              height="48"
              rx="10"
              onClick={() => toggleZone("bras_d")}
            />
            <ellipse
              className={zoneClass("coude_g")}
              cx="39"
              cy="180"
              rx="12"
              ry="10"
              onClick={() => toggleZone("coude_g")}
            />
            <ellipse
              className={zoneClass("coude_d")}
              cx="181"
              cy="180"
              rx="12"
              ry="10"
              onClick={() => toggleZone("coude_d")}
            />
            <rect
              className={zoneClass("avantbras_g")}
              x="28"
              y="190"
              width="20"
              height="46"
              rx="9"
              onClick={() => toggleZone("avantbras_g")}
            />
            <rect
              className={zoneClass("avantbras_d")}
              x="172"
              y="190"
              width="20"
              height="46"
              rx="9"
              onClick={() => toggleZone("avantbras_d")}
            />
            <ellipse
              className={zoneClass("poignet_g")}
              cx="38"
              cy="250"
              rx="14"
              ry="12"
              onClick={() => toggleZone("poignet_g")}
            />
            <ellipse
              className={zoneClass("poignet_d")}
              cx="182"
              cy="250"
              rx="14"
              ry="12"
              onClick={() => toggleZone("poignet_d")}
            />
            <rect
              className={zoneClass("cuisse_g")}
              x="74"
              y="260"
              width="28"
              height="78"
              rx="12"
              onClick={() => toggleZone("cuisse_g")}
            />
            <rect
              className={zoneClass("cuisse_d")}
              x="118"
              y="260"
              width="28"
              height="78"
              rx="12"
              onClick={() => toggleZone("cuisse_d")}
            />
            <ellipse
              className={zoneClass("genou_g")}
              cx="88"
              cy="350"
              rx="16"
              ry="14"
              onClick={() => toggleZone("genou_g")}
            />
            <ellipse
              className={zoneClass("genou_d")}
              cx="132"
              cy="350"
              rx="16"
              ry="14"
              onClick={() => toggleZone("genou_d")}
            />
            <rect
              className={zoneClass("jambe_g")}
              x="76"
              y="364"
              width="24"
              height="78"
              rx="10"
              onClick={() => toggleZone("jambe_g")}
            />
            <rect
              className={zoneClass("jambe_d")}
              x="120"
              y="364"
              width="24"
              height="78"
              rx="10"
              onClick={() => toggleZone("jambe_d")}
            />
            <ellipse
              className={zoneClass("cheville_g")}
              cx="88"
              cy="466"
              rx="18"
              ry="14"
              onClick={() => toggleZone("cheville_g")}
            />
            <ellipse
              className={zoneClass("cheville_d")}
              cx="132"
              cy="466"
              rx="18"
              ry="14"
              onClick={() => toggleZone("cheville_d")}
            />
          </svg>
        </div>
      </div>

      <div className="body-map__selected">
        <div className="body-map__selected-title">
          Zones sélectionnées
          {selectedZones.length > 0 && (
            <button
              type="button"
              className="body-map__clear"
              onClick={() => onChange?.([])}
            >
              Tout effacer
            </button>
          )}
        </div>
        {selectedZones.length === 0 ? (
          <p className="body-map__empty">Aucune zone cochée</p>
        ) : (
          <ul className="body-map__chips">
            {selectedZones.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  className="body-map__chip"
                  onClick={() => toggleZone(id)}
                  title="Retirer"
                >
                  {ZONE_LABELS[id] || id}
                  <span aria-hidden="true">×</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default BodyPainMap;
