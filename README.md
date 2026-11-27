# Lader Design Hub

Hub interno de diseño de Lader: marcas con sus carpetas de Drive, recursos, prompts de IA, tutoriales y guías.
Hecho con **Next.js 16** + **Supabase** (base de datos, login y archivos), listo para publicar en **Vercel**.

- **Hub** (`/`): lo que ve todo el equipo. Las carpetas de Google Drive se abren **dentro del hub**, en un visor con vista de grilla o lista y un botón “Abrir en Drive”.
- **Administrar** (`/admin`): panel para cargar y editar marcas, carpetas, manuales, referencias, piezas, recursos, prompts, tutoriales y workflows, y para manejar el equipo.
- **Sin login para ver**: cualquiera con el link entra al hub. Solo el panel pide email y contraseña, y solo a quienes un admin invitó.

## Puesta en marcha (una sola vez)

### 1. Supabase
1. Creá un proyecto en [supabase.com](https://supabase.com) (el plan gratis alcanza).
2. Andá a **SQL Editor**, pegá todo [`supabase/schema.sql`](supabase/schema.sql) y tocá **Run**.
   Crea las tablas, los permisos y el espacio para archivos. Se puede volver a correr sin problema.
3. En **Authentication → Sign In / Providers → Email**, desactivá **Confirm email** (así nadie depende de mails para entrar al panel).
4. Invitate como admin, en el SQL Editor: `insert into invitaciones (email, rol) values ('tu@email.com', 'admin');`

### 2. Cargar el contenido del diseño
En tu compu, con Node 20 o más:
```bash
cp .env.example .env.local     # y completá las 3 claves (Project Settings → API)
npm install
node --env-file=.env.local scripts/seed.mjs
```
Carga los 19 recursos, 12 prompts, 20 tutoriales, 6 workflows y las marcas reales (Dermo Studio con logo, banner y manual en PDF, y LM Desarrollos).
Si también querés las 6 marcas de ejemplo del diseño (con links de Drive inventados), agregá `--demo`.

### 3. Vercel
1. Subí este repo a GitHub e importalo en [vercel.com/new](https://vercel.com/new).
2. En **Environment Variables** cargá solo `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Deploy. Después, actualizá la **Site URL** de Supabase con la dirección que te dio Vercel.

### 4. Primer ingreso
El hub se ve sin entrar. Para editar: **Acceso del equipo** (abajo en el menú) → **Me invitaron** → elegís tu contraseña.
Desde **Administrar → Equipo** invitás a más gente como *editor* o *admin*; cada uno crea su contraseña de la misma forma.

## Carpetas de Drive
En **Administrar → Clientes → (cliente) → Carpetas y editables** pegás el link de la carpeta. El hub detecta solo si es Drive, Canva o Dropbox.
Para que el contenido se vea dentro del visor, la carpeta tiene que estar compartida con la cuenta de Google de quien mira o con “cualquier persona con el enlace”. Si no, el visor igual ofrece “Abrir en Drive”.
Los links de Canva y Dropbox se abren en una pestaña nueva.

## Desarrollo
```bash
npm run dev      # http://localhost:3000
npm run build
```
Estructura:
- `src/app/(hub)/` — páginas del hub (inicio, marcas, recursos, prompts, tutoriales, workflows, guías)
- `src/app/admin/` — panel de administración y acciones de servidor
- `src/components/drive.tsx` — visor de carpetas de Drive
- `src/lib/contenido.ts` — contenido fijo de Guías (medidas, brief, tiempos, checklist)
- `supabase/schema.sql` — base de datos y permisos
- `seed/` — contenido extraído del diseño original
