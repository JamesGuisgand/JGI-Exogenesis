import React, { useState } from "react";
import { kgPa } from "./atmosphere";
import { moxie } from "./science";
export function Lab({ tr }: { tr: (v: string) => string }) {
  const [hours, T] = useState(24),
    [count, N] = useState(1);
  const { oxygenKg, coKg, feedKg } = moxie(hours, count);
  const mass = kgPa(0);
  return (
    <article>
      <h3>{tr("Laboratoire · Mars|Lab · Mars")}</h3>
      <b>
        MOXIE　·　{tr("Démonstrateur expérimental|Experimental demonstrator")}
      </b>
      <p>
        {tr(
          "2 CO₂ → 2 CO + O₂. L’électrolyse à haute température sépare le dioxyde de carbone. Le démonstrateur a produit 122 g d’oxygène en 16 essais et atteint 12 g/h au mieux.|2 CO₂ → 2 CO + O₂. High-temperature electrolysis splits carbon dioxide. The demonstrator produced 122 g of oxygen over 16 runs and peaked at 12 g/h.",
        )}
      </p>
      <label>
        {tr("Durée|Duration")} · {hours} h
        <input
          className="wide"
          type="range"
          min="1"
          max="8760"
          value={hours}
          onChange={(e) => T(+e.target.value)}
        />
      </label>
      <label>
        {tr("Appareils|Units")} · {count}
        <input
          className="wide"
          type="range"
          min="1"
          max="1000"
          value={count}
          onChange={(e) => N(+e.target.value)}
        />
      </label>
      <p>
        {feedKg.toFixed(3)} kg CO₂ → {coKg.toFixed(3)} kg CO +{" "}
        <b className="good">{oxygenKg.toFixed(3)} kg O₂</b>
      </p>
      <p>
        {tr(
          "À titre de comparaison, augmenter la pression globale de Mars de 1 Pa par ajout externe de gaz demanderait environ|For comparison, increasing global pressure on Mars by 1 Pa through external gas addition would require about",
        )}{" "}
        {mass.toExponential(2)} kg.
      </p>
      <small>
        {tr(
          "Projection idéale au débit maximal constant. Ni puissance, ni usure, ni séparation du CO toxique ne sont chiffrées. Transformer un gaz déjà présent ne crée pas de masse. Cet essai ne modifie pas la partie.|Ideal projection at constant peak output. Power, wear and toxic CO separation are unquantified. Converting existing gas does not create mass. This experiment does not change your save.",
        )}
      </small>
    </article>
  );
}
