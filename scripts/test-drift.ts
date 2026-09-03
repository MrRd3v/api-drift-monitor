import { compareSchemas } from "../src/services/diffEngine";
import { endpointScannerQueue } from "../src/jobs/queue";
import "../src/jobs/worker";

async function main() {
  const esquemaV1 = {
    id: 1,
    nombre: "Ana",
    email: "ana@example.com"
  };

  const esquemaV2 = {
    id: 1,
    nombre: "Ana",
    telefono: "987654321"
  };

  const diff = compareSchemas(esquemaV1, esquemaV2);
  console.log("Diff detectado:", diff);

  await endpointScannerQueue.add("analyze-drift", {
    diff,
    esquemaV1,
    esquemaV2,
    dummyResponse: esquemaV2,
  });

  console.log("¡Éxito! El drift fue detectado y enviado a la cola para su análisis.");
  
  // Give worker a moment to process the job
  await new Promise((resolve) => setTimeout(resolve, 2000));

  await endpointScannerQueue.close();
  process.exit(0);
}

main().catch((error) => {
  console.error("Error al ejecutar el script de prueba:", error);
  process.exit(1);
});
