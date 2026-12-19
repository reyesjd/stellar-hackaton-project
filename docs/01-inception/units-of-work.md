# Unidades de trabajo

Cada unidad pasa por Construction: diseño (dominio + lógico) → código → pruebas → demo. La documentación de cada unidad va en `docs/02-construction/<unidad>/`.

| Unidad | Alcance | Historias | Depende de | Paralelo con |
|---|---|---|---|---|
| **U1 · Base técnica** | Scaffold Next.js + TS + Tailwind + Prisma/SQLite; `.env.example`; selector de rol; script de setup testnet (cuentas con friendbot, trustlines USDC, emisión del asset RENOVA); schema y seed | — | — | — |
| **U2 · Fortalecimiento** | Plataforma de cursos: módulos, lecciones, quiz, progreso; vista de avance para la fundación | HU-01, HU-05 | U1 | U3 |
| **U3 · Habilitación** | Otorgar el Sello Renova (tx on-chain), badge y enlace de verificación; bloqueo de campañas sin sello | HU-02, HU-06 | U1 | U2 |
| **U4 · Campañas y escrow** | Crear campaña con hitos; despliegue de escrow multi-release en Trustless Work | HU-03 | U3 | — |
| **U5 · Donaciones** | Verificación de donante simulada; TRM; fondeo del escrow con wallet; aporte de la fundación; certificado de donación | HU-07, HU-09, HU-10 | U4 | — |
| **U6 · Hitos y liberación** | Subida de evidencia con hash; aprobación/rechazo; liberación de fondos | HU-04, HU-08 | U5 | — |
| **U7 · Transparencia** | Perfil público de impacto; panel entró/liberado/saldo; verificador de hash; enlaces al explorador | HU-11, HU-12, HU-13 | U6 | U8 |
| **U8 · Entrega** | README, guion del video, recorrido end-to-end; extra IA si hay tiempo | — | U6 | U7 |

## Orden

```
U1 ─┬─ U2 ─┐
    └─ U3 ─┴─ U4 ── U5 ── U6 ─┬─ U7
                              └─ U8
```

## Prioridad si falta tiempo

1. U4–U6 (corazón blockchain del reto).
2. U3 (sello on-chain).
3. U7 (transparencia).
4. U2 con contenido mínimo.

## Demo preliminar (sábado 1:00 p.m.)

U1 + sello emitido + un escrow desplegado y fondeado manualmente.
