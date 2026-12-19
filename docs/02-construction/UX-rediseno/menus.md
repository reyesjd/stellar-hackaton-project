# Menú por rol y página de cada opción

El menú depende del rol (cookie `role`). Cada rol ve solo sus opciones; "Mi cuenta" agrupa panel y cuenta (menú de perfil, estilo Mercado Libre).

## Fundación
| Opción | Página |
|---|---|
| Organizaciones | /fundacion/organizaciones (detalle: /fundacion/organizaciones/[id], con sus iniciativas) |
| Evidencias por revisar | /fundacion/campanas (detalle: /fundacion/campanas/[id]) |
| Verificar donantes | /fundacion/donantes |
| Sello Renova | /fundacion/sello |
| Certificados emitidos | /fundacion/certificados |
| Mi cuenta | /cuenta |

## Organización
| Opción | Página |
|---|---|
| Mis cursos | /organizacion/cursos |
| Mis campañas | /organizacion/campanas (crear: /organizacion/campanas/nueva) |
| Evidencias pendientes | /organizacion/evidencias |
| Mi cuenta (incluye el Sello Renova) | /cuenta |

## Donante
| Opción | Página |
|---|---|
| Campañas para apoyar | /donante (detalle y donar: /donante/campanas/[id]) |
| Mis donaciones | /donante/donaciones |
| Mi cuenta | /cuenta |

Páginas públicas (todos los roles): /campanas/[id], /certificado/[id].

## Navegación

Barra superior (siempre "Inicio" primero) y menú de usuario por rol. Implementado en `src/app/layout.tsx` (NAV) y `src/components/UserMenu.tsx`.

| Rol | Barra superior | Menú de usuario |
|---|---|---|
| Organización | Mis cursos · Mis campañas | Mi panel · Crear campaña (deshabilitado sin sello) · Evidencias pendientes · Mi Sello Renova (/cuenta#sello) · Mi perfil público · Mi cuenta |
| Fundación | Organizaciones · Evidencias por revisar · Campañas (/organizaciones) | Mi panel · Entregar sellos · Verificar donantes · Aportar a una campaña · Certificados emitidos · Mi cuenta |
| Donante | Campañas para apoyar · Explorar iniciativas | Mis donaciones · Mis certificados · Mi verificación (/cuenta#verificacion) · Mi cuenta |
| Visitante (sin cookie `role`) | Explorar iniciativas · Verificar un sello | Botón "Entrar": solo "Ver la demo como…" |

Notas:
- "Aportar a una campaña" (Fundación) enlaza a /fundacion/campanas porque la página de aporte es /donante/campanas/[id].
- "Crear campaña" se habilita según `sealTxHash` de la organización (no consulta la cadena en cada página).
- Sin cookie, `getRole()` devuelve "visitante". Elegir "Visitante" borra la cookie.
