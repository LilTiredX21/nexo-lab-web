import { useState } from "react";
const questions = [
  [
    "Fuente · riel de 12 V",
    "¿Comprobaste la potencia combinada del riel de 12 V y los conectores de tu gráfica?",
    "Consulta la etiqueta y el manual de la fuente. Verifica también la recomendación del fabricante de la GPU.",
  ],
  [
    "Memoria RAM",
    "¿Los módulos están en los canales indicados por el manual?",
    "Revisa las ranuras recomendadas para tu kit y la generación de memoria compatible.",
  ],
  [
    "Placa base",
    "¿Tu placa admite el procesador con la BIOS instalada?",
    "Consulta la lista de CPU compatibles y la versión mínima de BIOS. Comprueba también la refrigeración de los reguladores de voltaje.",
  ],
];
export function AuditParts() {
  const [values, set] = useState(["", "", ""]);
  return (
    <section className="box">
      <h2>Revisa tu montaje</h2>
      <p aria-live="polite">
        {values.filter((v) => v === "Sí").length} de 3 comprobaciones
        confirmadas por ti
      </p>
      {questions.map(([title, q, tip], i) => (
        <fieldset key={title}>
          <legend>{title}</legend>
          <p>{q}</p>
          <div className="actions">
            {["Sí", "No", "No lo sé"].map((v) => (
              <button
                key={v}
                aria-pressed={values[i] === v}
                onClick={() => set(values.map((old, k) => (i === k ? v : old)))}
              >
                {v}
              </button>
            ))}
          </div>
          {values[i] && values[i] !== "Sí" && <p className="warning">{tip}</p>}
        </fieldset>
      ))}
    </section>
  );
}
