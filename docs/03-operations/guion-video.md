# Guion del video demo (4–5 minutos)

URLs base: `http://localhost:3000`. Cambia de rol con el selector del encabezado.

## Checklist previo a grabar

- [ ] `npm run reset:demo` ejecutado (sello revocado, base limpia).
- [ ] Servidor corriendo (`npm run dev`, o `npm run build && npm start`) y `.env.local` completo.
- [ ] Cuentas de donante y fundación con USDC (`npx tsx scripts/get-usdc.ts`) y XLM.
- [ ] Pestañas abiertas de stellar.expert (testnet): contrato `CBVVFFGP...5PIB`, cuenta de la fundación y cuenta de la organización.
- [ ] Archivo de evidencia de ejemplo listo (foto de tambores o factura) en el escritorio.
- [ ] Una segunda copia del mismo archivo para el verificador de hash.
- [ ] Notificaciones silenciadas, zoom del navegador al 110 %, resolución de pantalla fija.
- [ ] Cada transacción tarda ~5–10 s: hablar durante la espera, no cortar.
- [ ] Ensayo completo una vez antes de grabar (luego repetir `npm run reset:demo`).

## Guion

| Tiempo | Pantalla / ruta | Acción | Qué decir |
|---|---|---|---|
| 0:00–0:25 | `/` | Mostrar la portada y los 5 pasos. | "En Barranquilla hay un grupo de niños que bailan mientras recogen residuos. Necesitan tambores y un equipo de sonido: un millón de pesos. ¿Cómo llegan a recibir ese apoyo, y cómo sabe quien dona que se usó para eso?" |
| 0:25–0:50 | `/` | Señalar los pasos. | "Reciclando Sonrisas no puede canalizar donaciones a una organización que aún no sabe administrarlas, y como entidad vigilada debe demostrar que cada peso se ejecutó. Renova resuelve las dos cosas: primero capacita, después financia con fondos protegidos." |
| 0:50–1:15 | `/organizacion/cursos` (rol Organización) | Abrir un curso, responder el quiz; mostrar los 3 cursos aprobados. | "La organización completa los tres módulos de Renova: marketing digital, formulación de proyectos y contabilidad. Aquí se aprueban con un quiz." |
| 1:15–1:50 | `/fundacion/sello` (rol Fundación) → `/verificar/<cuentaOrg>` → stellar.expert | Otorgar el Sello; abrir la página pública; abrir la tx en stellar.expert. | "Con los cursos listos, la fundación otorga el Sello Renova: un activo en Stellar que solo ella puede entregar y revocar. Cualquiera lo verifica aquí, sin confiar en nosotros, y esta es la transacción en la blockchain." |
| 1:50–2:20 | `/organizacion/campanas/nueva` | Crear la campaña: 1.000.000 COP, hitos 500.000 + 250.000 + 250.000; publicar. | "Ahora la organización crea su campaña: tambores y sonido, un millón de pesos en tres hitos. Al publicar, el contrato registra la campaña con sus hitos. Fíjense: en la cadena no hay nombres, solo montos y direcciones." |
| 2:20–2:55 | `/donante/campanas/<id>` (rol Donante) → `/certificado/<donationId>` | Donar 600.000 COP; ver la conversión con TRM; abrir el certificado. | "Un donante dona en pesos. Renova convierte con la TRM oficial de la Superfinanciera y el dinero queda en el escrow, no en manos de nadie. El certificado trae el hash de la transacción." |
| 2:55–3:10 | `/fundacion/campanas/<id>` (rol Fundación) | Aportar 400.000 COP. | "La fundación también aporta. Ya tenemos el millón completo en el contrato." |
| 3:10–3:40 | `/organizacion/campanas/<id>` (rol Organización) | Subir el archivo de evidencia al hito 1. | "La organización compra los tambores y sube la evidencia. El archivo se guarda fuera de la cadena; en la cadena solo queda su huella digital, el hash sha256." |
| 3:40–4:10 | `/fundacion/campanas/<id>` → stellar.expert | Aprobar y liberar el hito 1; abrir la tx de liberación. | "La fundación revisa la evidencia y aprueba. Al liberar, el contrato transfiere 500.000 pesos en USDC a la organización. Aquí está la transacción. Sin aprobación, el contrato no suelta un centavo." |
| 4:10–4:40 | `/campanas/<id>` | Mostrar recibido, liberado, saldo; en el verificador de hash subir el archivo. | "El panel público lee directo del contrato: cuánto entró, cuánto se liberó, el saldo y la evidencia de cada hito. Y si alguien dudaba del archivo, lo sube aquí y el hash coincide con el registrado." |
| 4:40–5:00 | `/` o README | Cierre. | "Blockchain aquí no es decoración: el escrow es un contrato propio que protege el dinero, el sello se verifica públicamente y la evidencia no se puede alterar, todo sin datos personales, ni de los niños. Es testnet y con roles simulados; el siguiente paso es firma con wallets, auditoría del contrato y piloto con Reciclando Sonrisas. Gracias." |

## Notas

- Si una tx tarda, mostrar la pestaña de stellar.expert mientras tanto.
- Si algo falla durante la grabación: `npm run reset:demo` y repetir desde cero.
