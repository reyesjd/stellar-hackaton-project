# Mi cuenta y menú superior

- `/cuenta` (src/app/cuenta/page.tsx): según la cookie `role` muestra quién eres, tu cuenta Stellar (dirección pública abreviada + copiar, saldos XLM/USDC/RENOVA en vivo desde Horizon vía `src/lib/account.ts`), y:
  - Organización: Sello Renova (estado on-chain con `hasSeal`), fecha, verificación, cursos x/3.
  - Donante: estado KYC y donaciones con enlace al certificado.
  - Fundación: rol, sellos otorgados, enlaces a sello y campañas.
- Barra: Renova · Inicio · Explorar iniciativas (`aria-current`, NavLinks.tsx) y, a la derecha, el botón de usuario (`src/components/UserMenu.tsx`: iniciales + nombre) que abre un menú: encabezado (nombre, rol, dirección abreviada), Mi panel / Mi cuenta, accesos según rol, y "Ver la demo como" (cambia la cookie `role`). Cierra con Escape, clic fuera o al navegar. Nombre y dirección pública se calculan en layout.tsx.
- Solo claves públicas; si Horizon falla se muestra un aviso.
