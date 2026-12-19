# U2 · Fortalecimiento — Diseño

## Rutas
- `/organizacion`: tarjeta de progreso x/3 y aviso del Sello Renova (el sello es de U3).
- `/organizacion/cursos`: 3 cursos con estado (pendiente / aprobado) y barra global.
- `/organizacion/cursos/[slug]`: lecciones (`whitespace-pre-line`, iframe si hay `videoUrl`) y quiz.
- `/fundacion`: tabla de organizaciones con aprobados x/3, último aprobado y columna "Sello" (`—`, la llena U3).

## Flujo del quiz
Server Action `submitQuiz` (`cursos/[slug]/actions.ts`) recibe las respuestas, las compara con `correctIndex` en el servidor y, si todas son correctas, hace upsert de `CourseProgress` (`passed=true`, `passedAt=now`). Si no, devuelve aciertos/total y el formulario permite reintentar. El cliente solo recibe `id`, `question` y `options`; nunca `correctIndex`.

## Decisiones
- `src/lib/courses.ts` exporta `db` (cliente Prisma singleton), `getDemoOrg()` (`findFirst`, org demo única) y `getOrgCourseProgress()` (reutilizable por U3: incluye `sealGrantedAt`).
- Estado "en curso" de HU-01 no se modela: solo pendiente / aprobado (no hay dato de avance parcial).
- Sin login real: la acción siempre actúa sobre la organización demo (ADR-05).
