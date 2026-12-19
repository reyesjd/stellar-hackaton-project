# Intención

## Declaración

Construir una plataforma web sobre Stellar testnet que acompañe a una organización comunitaria del Atlántico desde su capacitación en el programa Renova hasta recibir financiamiento para sus iniciativas, con cada donación protegida en un escrow por hitos y visible para quien dona.

## Problema

- La fundación no puede canalizar donaciones a organizaciones que aún no saben administrarlas.
- Como entidad vigilada, debe demostrar que cada peso donado se ejecutó.
- Los donantes no tienen forma de verificar el uso de su aporte.

## Resultado esperado

- La organización se capacita en una plataforma de cursos y obtiene el **Sello Renova** verificable.
- Con el sello, publica una campaña con hitos de pago.
- Las donaciones quedan en un escrow on-chain y se liberan solo con evidencia aprobada por la fundación.
- Cualquiera puede auditar cuánto entró, cuánto se liberó y con qué evidencia.

## Actores

| Actor | Rol |
|---|---|
| Fundación (Reciclando Sonrisas) | Crea cursos, otorga el sello, verifica donantes (KYC/AML), aprueba evidencia, libera fondos, emite certificados |
| Organización comunitaria | Se capacita, crea la campaña, sube evidencia por hito, recibe fondos |
| Donante | Verificado por la fundación; dona y consulta la trazabilidad |
| Público | Consulta perfiles de impacto y verifica el sello y el escrow |

## Fuera de alcance

- Login real e integración de KYC/AML (se simula como paso previo).
- Editor de cursos (los cursos se siembran con datos de demo).
- Mainnet y pasarela de pago fiat real.
- Contrato Soroban propio (se usa Trustless Work).
