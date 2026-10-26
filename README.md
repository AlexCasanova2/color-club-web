# Color Club Web

Web pública oficial de Color Club. Promociona y explica la app móvil, pero no permite jugar ni expone información de usuarios, clubs o retos reales.

## Requisitos

- Node.js 22
- npm 10

## Desarrollo

```bash
npm install
cp .env.example .env.local
npm run dev
```

La aplicación queda disponible en `http://localhost:3000`.

## Variables públicas

| Variable | Uso |
| --- | --- |
| `NEXT_PUBLIC_APP_STORE_URL` | Enlace oficial de App Store |
| `NEXT_PUBLIC_PLAY_STORE_URL` | Enlace oficial de Google Play |
| `NEXT_PUBLIC_WAITLIST_URL` | Alternativa cuando no hay tiendas disponibles |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Token público de Google Search Console |
| `NEXT_PUBLIC_BING_SITE_VERIFICATION` | Token público de Bing Webmaster Tools |
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase para CMS y admin |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave anónima pública protegida por RLS |

Si no hay tiendas ni lista de espera, la web muestra “Próximamente” sin crear botones falsos. El canal público de soporte es `info@getcolorclub.com`.

## Rutas

- `/`: landing principal
- `/como-funciona`: recorrido completo del juego
- `/soporte`: FAQ y contacto
- `/privacidad`: estructura legal condicionada a aprobación
- `/terminos`: estructura legal condicionada a aprobación
- `/aviso-legal`: identificación del prestador y reglas del sitio
- `/cookies`: tecnologías técnicas y consentimiento opcional
- `/normas-comunidad`: conducta y moderación
- `/contenido-y-fotos`: derechos, licencia y visibilidad de contenido
- `/eliminar-cuenta`: procedimiento y consecuencias del borrado

No existe ninguna ruta jugable. El panel `/internal-admin/*` está separado, protegido y excluido de indexación.

## SEO

- Metadata única, canonical absoluto y `hreflang` español por ruta.
- Origen canónico fijo en `https://getcolorclub.com` para evitar metadatos de entornos internos.
- Open Graph y Twitter con imágenes dinámicas generadas en `/api/og`.
- JSON-LD `Organization`, `WebSite`, `WebPage`, `SoftwareApplication`, `HowTo`, `FAQPage` y breadcrumbs según el contenido visible.
- Sitemap limitado a páginas publicadas e indexables, con `lastModified` del CMS.
- `robots.txt`, `llms.txt`, manifest y páginas legales condicionadas a aprobación.
- ISR cada cinco minutos para actualizar contenido y SEO del CMS sin rebuild completo.
- Soporte para verificación de Google Search Console y Bing Webmaster Tools.

## Validación

```bash
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Las pruebas cubren configuración de descarga, contenido funcional sensible, sitemap, robots, navegación pública, funcionamiento esencial sin JavaScript y metadata canónica.

## Arquitectura

- `app/`: rutas, metadata, sitemap, robots, manifest y Open Graph
- `components/`: navegación, footer, CTAs y visuales reutilizables
- `lib/site.ts`: configuración pública y resolución de estados
- `lib/content.ts`: contenido funcional verificado y FAQ
- `tests/`: pruebas unitarias e integración
- `e2e/`: recorridos públicos con Playwright

Todo el contenido esencial se renderiza en servidor. Los únicos visuales de producto son composiciones CSS ficticias y el icono autorizado copiado al propio repositorio, por lo que el build no depende de `../color-club`.

## Despliegue

1. Configura las variables del entorno de producción.
2. Ejecuta `npm ci`, `npm run typecheck`, `npm test` y `npm run build`.
3. Verifica las URLs canónicas, tiendas, soporte y páginas legales en el despliegue final.
La web no incluye analítica ni cookies no esenciales por defecto.

## Admin de páginas y SEO

El panel privado vive en `/internal-admin/*` y no aparece en navegación pública. Requiere:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Migración `../color-club/supabase/migrations/202607280001_platform_page_cms.sql` aplicada en el proyecto Supabase.

El editor disponible en `/internal-admin/site-content` permite modificar por página:

- `seo_title`
- `seo_description`
- `hero_kicker`
- `hero_title`
- `hero_body`
- estado `published`

Solo usuarios con rol de plataforma `owner` pueden guardar cambios. Cada mutación exige motivo y crea una fila en `platform_admin_audit_log`.

### Crear el primer owner

Ejecuta este SQL de forma manual y controlada en Supabase SQL Editor, sustituyendo el UUID por el usuario real ya creado en Auth:

```sql
insert into public.platform_admins (user_id, role, status, created_by)
values ('00000000-0000-0000-0000-000000000000', 'owner', 'active', null);
```

No hardcodees emails ni UUIDs en el repositorio. Después de crear el primer `owner`, entra por `/internal-admin/login` con ese usuario.

### Acceso de moderadores

El acceso deriva al `owner` al editor y al `moderator` a `/internal-admin/reports`.
La sesión se valida en el servidor y el rol se consulta en `platform_admins`;
los metadatos editables de un usuario no conceden permisos. Las rutas internas
renuevan sus cookies y responden con `Cache-Control: private, no-store`.
«Salir» cierra realmente la sesión de este navegador, sin cerrar la app móvil.
No se concede ningún rol a cuentas reales de forma automática.

Validación de la unidad: `npm run typecheck`, `npm test` (24 pruebas) y
`npm run build` correctos. Las pruebas cubren guard, renovación de cookies y
cierre local de sesión; el recorrido con Auth real se valida con la bandeja local.

La unidad de acceso se puede retirar eliminando `lib/admin-access.ts`, `proxy.ts`
y sus pruebas y revirtiendo el ajuste de navegación. No modifica datos del producto.

### Cola de denuncias

`/internal-admin/reports` exige `moderator` u `owner` activo en cada petición.
Muestra casos abiertos por defecto, permite filtrar por estado/tipo y pagina de
20 en 20. La consulta usa la sesión normal y conserva RLS; no carga fotos ni
snapshots en el listado. Los errores de consulta no se presentan como cero casos.
La retirada de esta unidad se limita a la página de listado, `lib/moderation.ts`,
sus pruebas y estilos de cola, sin cambios de datos. El detalle se entrega después.
Verificación: TypeScript correcto y 28 pruebas unitarias correctas. El recorrido
HTTP con datos locales se comprueba al integrar el detalle y las acciones.

El detalle muestra el snapshot como texto escapado, no HTML, y firma solo fotos
del participante denunciado durante 60 segundos usando la sesión y RLS. Los casos
cerrados no solicitan URLs. Las fotos que faltan o caducan tienen un estado explícito.
Los avatares públicos se cargan únicamente si la URL pertenece al almacenamiento
configurado y a la carpeta del usuario denunciado; no se cargan URLs arbitrarias.
Esta entrega se revierte retirando la
ruta `[id]`, `lib/moderation-detail.ts`, `ReportEvidenceImage` y sus pruebas/estilos.

### Decisiones y retirada

El formulario permite pasar a revisión, descartar o retirar el contenido denunciado.
Todas las acciones vuelven a validar sesión/rol y exigen motivo y revisión esperada.
La retirada requiere una confirmación explícita y muestra sus efectos antes de enviar;
el servidor también exige esa confirmación. No elimina ni suspende cuentas.
La base de datos comprueba snapshot, concurrencia y auditoría. Un conflicto exige
recargar; un resultado incierto nunca se reintenta automáticamente ni se anuncia
como éxito. La limpieza física de Storage es asíncrona, no inmediata.

Esta unidad se puede retirar eliminando `reports/actions.ts`, `ReportResolutionForm`
y sus pruebas/estilos, conservando la cola y la evidencia de solo lectura.

### Validación local de moderación

1. En `../color-club`, aplica las tres migraciones `202610260001/002/003` con
   `supabase migration up --local` (sin resetear la demo) y ejecuta `supabase test db`.
2. En esta web, ejecuta `npx playwright install chromium` una vez y después
   `npx playwright test --config playwright.moderation.config.ts`.

El arnés exige `http://127.0.0.1:55321`, levanta la web aislada en el puerto 3011,
crea cuentas y contenido efímeros, y limpia solo sus propios identificadores.
No reutiliza usuarios de la demo ni modifica producción u Oko. La clave privilegiada
local se usa solo en el fixture de pruebas, nunca se pasa al servidor web ni al navegador.
Los resultados y capturas de Playwright están excluidos de Git y pueden contener
evidencia o sesiones de prueba; no deben publicarse.

La integración detectó un bloqueo de REST con `40001`: la tercera migración devuelve
`PT409` para conflictos de negocio. La web reconoce ambos códigos y exige recargar.

Resultado verificado: 70 pruebas SQL, 45 unitarias web y 12 escenarios de navegador
correctos (escritorio y móvil). Incluyen roles no autorizados/inactivos, `owner`,
aislamiento de fotografías, filtros/paginación, confirmación, auditoría, concurrencia
y cierre real de sesión. El detalle también se comprueba a 320 px sin desbordamiento.
La compilación de producción local es correcta.

### Primera entrada con invitación

La invitación de Supabase vuelve al `site_url` ya autorizado. La portada reconoce
solo el fragmento `type=invite` y lo traslada a `/internal-admin/accept-invite` sin
enviar tokens al servidor. El formulario retira el fragmento del historial, establece
la sesión explícitamente y verifica usuario y rol antes de permitir elegir contraseña.
`@supabase/ssr` fuerza PKCE; para este retorno implícito se desactiva su detección
automática y se usa `setSession`, conservando el almacenamiento SSR de cookies.

El usuario guarda personalmente una contraseña de al menos ocho caracteres y entra
al panel. No se crean contraseñas provisionales ni se envían credenciales al chat.
Las invitaciones caducadas o cuentas sin rol activo no muestran el formulario.
La unidad se puede retirar eliminando los dos componentes `AdminInvite*`, la ruta
`accept-invite`, su inclusión en portada y las pruebas de invitación. El login habitual
se mantiene sin cambios. Pruebas: 48 unitarias y recorrido local de invitación,
elección de contraseña, cierre y nuevo login en escritorio y móvil.

### Despliegue de moderación

Publicado en `https://getcolorclub.com` el 2026-10-26 desde `056b76f`, con las tres
migraciones aplicadas en Supabase. Vercel confirmó el despliegue `7334233537`.
Login y activación responden 200; las denuncias sin sesión redirigen al login y
las rutas internas no se almacenan en caché ni se indexan. El flujo completo local
pasa 48 pruebas unitarias y 14 recorridos de navegador.

La primera invitación de producción falló con HTTP 500 y no creó la cuenta.
El acceso del moderador sigue pendiente; no hay que repetir un envío incierto sin
comprobar antes Auth y el estado de la cuenta. No compartir enlaces de sesión,
contraseñas ni claves administrativas en incidencias o documentación.

## Contenido legal

Las políticas públicas se mantienen en `lib/legal.ts` para que su identidad, fechas y cuerpo no dependan del CMS editorial. Los textos reflejan el funcionamiento comunicado del producto y deben revisarse profesionalmente cuando cambien los proveedores, la infraestructura, los plazos internos o las funciones de la app.
