# Historias de usuario

Formato: Como **rol**, quiero **acción**, para **beneficio**. Cada historia indica su unidad de trabajo (ver [units-of-work.md](units-of-work.md)).

## Organización comunitaria

**HU-01 · Tomar cursos** (U2)
Como organización, quiero tomar los módulos de Renova y ver mi progreso, para fortalecerme y obtener el sello.
- Veo los 3 módulos con su estado (pendiente / en curso / aprobado).
- Al pasar el quiz, el módulo queda aprobado.

**HU-02 · Ver mi sello** (U3)
Como organización, quiero ver mi Sello Renova y un enlace para verificarlo, para demostrar que estoy habilitada.
- El sello muestra un enlace a la cuenta en stellar.expert.

**HU-03 · Crear campaña** (U4)
Como organización habilitada, quiero crear una campaña con meta e hitos de pago, para recibir donaciones.
- Sin sello, el botón de crear campaña está bloqueado y explica por qué.
- La suma de los hitos debe igualar la meta.
- Al publicar, se crea el escrow y se muestra su dirección.

**HU-04 · Subir evidencia** (U6)
Como organización, quiero subir la evidencia de un hito, para que la fundación libere el pago.
- Se muestra el hash `sha256` registrado.

## Fundación

**HU-05 · Seguir el avance** (U2)
Como fundación, quiero ver el avance de capacitación de cada organización, para saber cuándo habilitarla.

**HU-06 · Otorgar sello** (U3)
Como fundación, quiero otorgar el Sello Renova a una organización que completó los cursos, para habilitarla a pedir fondos.
- Solo se habilita con los 3 módulos aprobados.
- Se ejecuta la transacción on-chain y se guarda su hash.

**HU-07 · Verificar donantes** (U5)
Como fundación, quiero marcar donantes como verificados, para cumplir prevención de lavado de activos antes de recibir aportes.

**HU-08 · Aprobar y liberar** (U6)
Como fundación, quiero revisar la evidencia de un hito y aprobarla o rechazarla, para liberar fondos solo cuando el gasto está demostrado.
- Al aprobar, se liberan los fondos y se registra la transacción.

**HU-09 · Aportar** (U5)
Como fundación, quiero aportar fondos propios a una campaña, para cofinanciar iniciativas.

## Donante

**HU-10 · Donar** (U5)
Como donante verificado, quiero donar en pesos a una campaña, para apoyar una iniciativa con mi aporte protegido.
- Veo el equivalente en USDC con la TRM del día.
- Firmo con mi wallet; los fondos llegan al escrow.
- Recibo un certificado de donación de la fundación.

**HU-11 · Seguir mi aporte** (U7)
Como donante, quiero ver cuánto entró, cuánto se liberó y con qué evidencia, para saber que mi aporte se usó para lo prometido.

## Público

**HU-12 · Perfil de impacto** (U7)
Como visitante, quiero ver el perfil público de una organización, para conocer su capacitación, campañas e impacto.

**HU-13 · Verificar evidencia** (U7)
Como visitante, quiero comprobar que el hash de una evidencia coincide con el archivo, para confiar en la trazabilidad.
