# Cita Online + Enlace Meet Único — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dejar explícito en la web que la primera cita es online (con vía WhatsApp para presencial urgente) y adjuntar un enlace de Google Meet único por sesión al evento de calendario y a ambos correos de confirmación.

**Architecture:** Frontend (Astro + i18n) recibe dos añadidos de copy — una pastilla "Online" y una nota de contacto por WhatsApp — sin tocar la lógica del widget. Backend (Google Apps Script) migra la creación del evento de `CalendarApp.createEvent()` al Servicio avanzado de Google Calendar (`Calendar.Events.insert` con `conferenceData`), que devuelve un `hangoutLink` único por reserva; ese enlace se propaga a los dos correos de confirmación.

**Tech Stack:** Astro 6 + TypeScript strict (frontend), Google Apps Script con el servicio avanzado "Google Calendar API" (backend).

**Rama:** ya creada — `booking-online-meet-link` (desde `origin/master`).

## Global Constraints

- Catalán en variedad **valenciana** para todo texto nuevo en `ca.ts` (p.ej. terminaciones verbales valencianas, "vosté" en vez de "vostè"). — fuente: CLAUDE.md
- Número de WhatsApp a reutilizar tal cual en toda la app: `https://wa.me/34614337743` — fuente: `Code.gs` y `BookingCalendar.astro` actuales.
- Node.js no está en el PATH del entorno de herramientas. Todo comando `npm`/`npx`/`node` debe ejecutarse en **PowerShell** con: `$env:PATH = "C:\Program Files\nodejs\;" + $env:PATH; <comando>` — fuente: CLAUDE.md.
- Para operaciones de archivo usar siempre Read/Write/Edit/Grep/Glob; reservar Bash/PowerShell solo para git y npm — fuente: CLAUDE.md.
- La duración de la primera cita está fijada en `SLOT_MINUTES = 30` en `Code.gs` — no tocar.
- `booking-script/Code.gs` no tiene runtime local (usa globals de Apps Script como `CalendarApp`, `GmailApp`, `Calendar`, `Utilities`) — no existe framework de test unitario para este archivo. La única verificación automatizable es un chequeo de sintaxis (`node --check`); el resto de verificación es manual tras desplegar.

---

### Task 1: i18n — nuevas claves de traducción

**Files:**
- Modify: `src/i18n/ca.ts:73` (valor de `res_o1`), inserción tras `src/i18n/ca.ts:75` y tras `src/i18n/ca.ts:148`
- Modify: `src/i18n/es.ts:73`, inserción tras `src/i18n/es.ts:75` y tras `src/i18n/es.ts:148`
- Verify (no modificar): `src/i18n/index.ts` — su `getTranslations(lang): Translations` fuerza que `es` tenga exactamente las mismas claves que `ca` (el chequeo de tipos falla si faltan)

**Interfaces:**
- Produces: `Translations.res_o1: string` (valor nuevo, clave existente), `Translations.res_inperson_note: string` (nueva), `Translations.res_inperson_link: string` (nueva), `Translations.book_success_online_note: string` (nueva)
- Consumido por: Task 2 (`res_o1`, `res_inperson_note`, `res_inperson_link`) y Task 3 (`book_success_online_note`)

- [ ] **Step 1: Añadir las claves nuevas solo en `ca.ts` (rojo)**

En `src/i18n/ca.ts`, cambiar la línea 73 y añadir dos claves nuevas tras la línea 75:

```ts
  res_o1: 'Online (videotrucada)',
  res_o2: '30 minuts',
  res_o3: 'Sense compromís',
  res_inperson_note: 'Necessites una cita presencial urgent?',
  res_inperson_link: 'Escriu-nos per WhatsApp',
```

Y añadir una clave nueva tras la línea 148 (`book_success_text`):

```ts
  book_success_title: 'Cita confirmada!',
  book_success_text: 'T\'enviarem un correu de confirmació a',
  book_success_online_note: 'És una cita online: rebràs l\'enllaç de la videotrucada per correu.',
  book_error: 'S\'ha produït un error. Torna-ho a intentar.',
```

- [ ] **Step 2: Verificar que falla el chequeo de tipos (falta en `es.ts`)**

Run:
```powershell
$env:PATH = "C:\Program Files\nodejs\;" + $env:PATH; npx astro check
```
Expected: FAIL — error de tipos en `src/i18n/index.ts` indicando que `es` no es asignable a `Translations` (faltan `res_inperson_note`, `res_inperson_link`, `book_success_online_note`).

- [ ] **Step 3: Añadir las mismas claves en `es.ts` (verde)**

En `src/i18n/es.ts`, cambiar la línea 73 y añadir dos claves nuevas tras la línea 75:

```ts
  res_o1: 'Online (videollamada)',
  res_o2: '30 minutos',
  res_o3: 'Sin compromiso',
  res_inperson_note: '¿Necesitas una cita presencial urgente?',
  res_inperson_link: 'Escríbenos por WhatsApp',
```

Y una clave nueva tras la línea 148 (`book_success_text`):

```ts
  book_success_title: '¡Cita confirmada!',
  book_success_text: 'Te enviaremos un correo de confirmación a',
  book_success_online_note: 'Es una cita online: recibirás el enlace de la videollamada por correo.',
  book_error: 'Se ha producido un error. Inténtalo de nuevo.',
```

- [ ] **Step 4: Verificar que el chequeo de tipos pasa**

Run:
```powershell
$env:PATH = "C:\Program Files\nodejs\;" + $env:PATH; npx astro check
```
Expected: PASS — `0 errors`.

- [ ] **Step 5: Commit**

```bash
git add src/i18n/ca.ts src/i18n/es.ts
git commit -m "i18n: añadir textos de cita online y nota de presencial urgente"
```

---

### Task 2: Frontend — pastilla "Online" + nota de WhatsApp para presencial urgente

**Files:**
- Modify: `src/components/BookingCalendar.astro:25` (icono de la pastilla), `src/components/BookingCalendar.astro:136-139` (nueva nota), `src/components/BookingCalendar.astro:166-169` (CSS)

**Interfaces:**
- Consumes: `Translations.res_o1`, `Translations.res_inperson_note`, `Translations.res_inperson_link` (de Task 1)

- [ ] **Step 1: Cambiar el icono de la primera pastilla por uno de videocámara**

En `src/components/BookingCalendar.astro`, sustituir (línea 24-27):

```astro
      <div class="booking-option">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        <span>{t.res_o1}</span>
      </div>
```

por:

```astro
      <div class="booking-option">
        <svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
        <span>{t.res_o1}</span>
      </div>
```

- [ ] **Step 2: Añadir la nota de presencial urgente bajo el widget**

Sustituir (líneas 136-139):

```astro
          </div>
        </div>
      </div>
    ) : (
```

por:

```astro
          </div>
        </div>
      </div>
      <p class="inperson-note">
        {t.res_inperson_note} <a href="https://wa.me/34614337743" target="_blank" rel="noopener noreferrer">{t.res_inperson_link}</a>
      </p>
    ) : (
```

- [ ] **Step 3: Añadir el CSS de la nota**

Sustituir (líneas 166-169):

```astro
  .booking-option svg {
    width: 18px; height: 18px;
    stroke: var(--pink); fill: none; stroke-width: 2;
  }
```

por:

```astro
  .booking-option svg {
    width: 18px; height: 18px;
    stroke: var(--pink); fill: none; stroke-width: 2;
  }

  .inperson-note {
    max-width: 900px; margin: 16px auto 0;
    font-size: 0.85rem; color: var(--gray); text-align: center;
  }
  .inperson-note a { color: var(--pink); font-weight: 600; }
```

- [ ] **Step 4: Verificar tipos**

Run:
```powershell
$env:PATH = "C:\Program Files\nodejs\;" + $env:PATH; npx astro check
```
Expected: PASS — `0 errors`.

- [ ] **Step 5: Verificación visual manual**

Run (en background):
```powershell
$env:PATH = "C:\Program Files\nodejs\;" + $env:PATH; npm run dev
```
Abrir `http://localhost:4321/llavors-website/#reserva` en el navegador y confirmar:
- La primera pastilla muestra el icono de videocámara y el texto "Online (videotrucada)" / "Online (videollamada)" según idioma.
- Debajo del widget aparece la nota "Necessites una cita presencial urgent? Escriu-nos per WhatsApp" (o su equivalente en castellano) con el enlace abriendo `https://wa.me/34614337743`.
- Repetir con el selector de idioma en VAL y ES.
- Probar en viewport móvil (375px) que la nota no rompe el layout.

- [ ] **Step 6: Commit**

```bash
git add src/components/BookingCalendar.astro
git commit -m "feat: mostrar cita online y nota de presencial urgente en reserva"
```

---

### Task 3: Frontend — nota online en la pantalla de éxito

**Files:**
- Modify: `src/components/BookingCalendar.astro:62-64` (mapeo i18n en frontmatter), `src/components/BookingCalendar.astro:372` (interfaz `I18n`), `src/components/BookingCalendar.astro:656-660` (script de éxito)

**Interfaces:**
- Consumes: `Translations.book_success_online_note` (de Task 1)
- Produces: `I18n.successOnlineNote: string` (usado únicamente dentro de este componente)

- [ ] **Step 1: Añadir el mapeo en el objeto `data-i18n`**

Sustituir (líneas 62-64):

```astro
          successTitle:t.book_success_title,
          successText: t.book_success_text,
          error:       t.book_error,
```

por:

```astro
          successTitle:t.book_success_title,
          successText: t.book_success_text,
          successOnlineNote: t.book_success_online_note,
          error:       t.book_error,
```

- [ ] **Step 2: Añadir el campo a la interfaz `I18n` del script**

Sustituir (línea 372):

```ts
    successTitle: string; successText: string; error: string; slotTaken: string
```

por:

```ts
    successTitle: string; successText: string; successOnlineNote: string; error: string; slotTaken: string
```

- [ ] **Step 3: Verificar que falla el chequeo de tipos (uso antes de definirlo en runtime aún compila, así que en su lugar verificamos primero sin el Step 4)**

Run:
```powershell
$env:PATH = "C:\Program Files\nodejs\;" + $env:PATH; npx astro check
```
Expected: PASS — `0 errors` (el campo es opcional-por-estructura solo en TS si no se usa; al añadirlo a la interfaz sin usarlo aún no rompe nada, así que este chequeo debe pasar limpio y sirve de baseline antes del Step 4).

- [ ] **Step 4: Usar el campo en el texto de éxito**

Sustituir (líneas 656-660):

```ts
      if (data.ok) {
        hide(formWrap)
        const successText = document.getElementById('success-text')!
        successText.textContent = i18n.successText + ' ' + email
        document.getElementById('success-title')!.textContent = i18n.successTitle
        show(successWrap)
```

por:

```ts
      if (data.ok) {
        hide(formWrap)
        const successText = document.getElementById('success-text')!
        successText.textContent = i18n.successText + ' ' + email + ' ' + i18n.successOnlineNote
        document.getElementById('success-title')!.textContent = i18n.successTitle
        show(successWrap)
```

- [ ] **Step 5: Verificar tipos de nuevo**

Run:
```powershell
$env:PATH = "C:\Program Files\nodejs\;" + $env:PATH; npx astro check
```
Expected: PASS — `0 errors`.

- [ ] **Step 6: Verificación manual end-to-end del formulario**

Con `npm run dev` corriendo (del Task 2), completar una reserva de prueba en el widget (día, hora, nombre, email, motivo, checkbox de privacidad) y confirmar que la pantalla de éxito muestra: *"T'enviarem un correu de confirmació a `<email>` És una cita online: rebràs l'enllaç de la videotrucada per correu."* (o equivalente en castellano).

> Nota: esto requiere que `PUBLIC_BOOKING_API_URL` esté configurado localmente y el backend (Task 4/5) ya desplegado, o bien verificar solo que el texto aparece con el backend actual (sin Meet) — el contenido del enlace se valida en la Task 6.

- [ ] **Step 7: Commit**

```bash
git add src/components/BookingCalendar.astro
git commit -m "feat: indicar en la pantalla de éxito que la cita es online"
```

---

### Task 4: Backend — generar enlace de Meet único al reservar

**Files:**
- Modify: `booking-script/Code.gs:1-6` (comentario de configuración), `booking-script/Code.gs:175-222` (función `bookSlot`)

**Interfaces:**
- Produces: `createEventWithMeet(name, email, startTime, endTime, phone, notes, lang): string` — devuelve el `hangoutLink` (o `''` si Google no llegó a generarlo)
- Consumed by: Task 5 (`sendConfirmationEmail` recibe el `meetLink` devuelto por esta función a través de `bookSlot`)

- [ ] **Step 1: Documentar la dependencia del servicio avanzado**

Sustituir (líneas 1-6):

```js
// ============================================================
// Configuración — ajustar si cambia la cuenta de Google
// ============================================================
var AVAILABILITY_CAL_NAME = 'Disponibilitat Llavors';
var SLOT_MINUTES = 30;
```

por:

```js
// ============================================================
// Configuración — ajustar si cambia la cuenta de Google
// ============================================================
// Requiere el Servicio avanzado "Google Calendar API" habilitado en este
// proyecto de Apps Script (Servicios → + → Google Calendar API), usado
// para generar un enlace de Meet único por reserva (ver createEventWithMeet).
var AVAILABILITY_CAL_NAME = 'Disponibilitat Llavors';
var SLOT_MINUTES = 30;
```

- [ ] **Step 2: Verificar sintaxis antes de tocar `bookSlot` (baseline)**

Run:
```powershell
$env:PATH = "C:\Program Files\nodejs\;" + $env:PATH; node --check booking-script/Code.gs
```
Expected: sin salida (exit code 0) — el archivo sigue siendo JS válido.

- [ ] **Step 3: Sustituir la creación del evento en `bookSlot` y añadir `createEventWithMeet`**

Sustituir la función completa (líneas 175-222):

```js
function bookSlot(data) {
  var date  = data.date;
  var time  = data.time;
  var name  = data.name;
  var email = data.email;
  var phone = data.phone || '';
  var notes = data.notes || '';
  var lang  = data.lang || 'ca';
  if (lang !== 'ca' && lang !== 'es') lang = 'ca';

  if (!name || !email || !date || !time) {
    return { ok: false, error: 'missing_fields' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'invalid_email' };
  }

  // Note: check-then-act is not atomic. Double-bookings are extremely unlikely
  // for a small practice but possible under simultaneous load. Acceptable for v1.
  // Verify slot is still available
  var available = getSlotsForDay(date);
  if (available.indexOf(time) === -1) {
    return { ok: false, error: 'slot_taken' };
  }

  var parts = date.split('-').map(Number);
  var timeParts = time.split(':').map(Number);
  var startTime = new Date(parts[0], parts[1] - 1, parts[2], timeParts[0], timeParts[1], 0);
  var endTime   = new Date(startTime.getTime() + SLOT_MINUTES * 60 * 1000);

  var description = [];
  if (phone) description.push('Telèfon: ' + phone);
  if (notes) description.push('Motiu: ' + notes);
  description.push('Idioma preferit: ' + (lang === 'ca' ? 'Valencià' : 'Castellà'));

  var primaryCal = CalendarApp.getDefaultCalendar();
  primaryCal.createEvent('Primera Cita — ' + name, startTime, endTime, {
    description: description.join('\n')
  });

  // Invalidate month cache so the next visitor sees updated availability
  var cacheKey = 'month_' + parts[0] + '_' + parts[1];
  try { CacheService.getScriptCache().remove(cacheKey); } catch(e) {}

  sendConfirmationEmail(name, email, date, time, lang, phone, notes);

  return { ok: true };
}
```

por:

```js
function bookSlot(data) {
  var date  = data.date;
  var time  = data.time;
  var name  = data.name;
  var email = data.email;
  var phone = data.phone || '';
  var notes = data.notes || '';
  var lang  = data.lang || 'ca';
  if (lang !== 'ca' && lang !== 'es') lang = 'ca';

  if (!name || !email || !date || !time) {
    return { ok: false, error: 'missing_fields' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'invalid_email' };
  }

  // Note: check-then-act is not atomic. Double-bookings are extremely unlikely
  // for a small practice but possible under simultaneous load. Acceptable for v1.
  // Verify slot is still available
  var available = getSlotsForDay(date);
  if (available.indexOf(time) === -1) {
    return { ok: false, error: 'slot_taken' };
  }

  var parts = date.split('-').map(Number);
  var timeParts = time.split(':').map(Number);
  var startTime = new Date(parts[0], parts[1] - 1, parts[2], timeParts[0], timeParts[1], 0);
  var endTime   = new Date(startTime.getTime() + SLOT_MINUTES * 60 * 1000);

  var meetLink = createEventWithMeet(name, email, startTime, endTime, phone, notes, lang);

  // Invalidate month cache so the next visitor sees updated availability
  var cacheKey = 'month_' + parts[0] + '_' + parts[1];
  try { CacheService.getScriptCache().remove(cacheKey); } catch(e) {}

  sendConfirmationEmail(name, email, date, time, lang, phone, notes, meetLink);

  return { ok: true };
}

// Crea el evento en el calendario principal con un enlace de Google Meet
// único para esta reserva. Requiere el servicio avanzado "Google Calendar
// API" (ver comentario de configuración al inicio del archivo).
function createEventWithMeet(name, email, startTime, endTime, phone, notes, lang) {
  var description = [];
  if (phone) description.push('Telèfon: ' + phone);
  if (notes) description.push('Motiu: ' + notes);
  description.push('Idioma preferit: ' + (lang === 'ca' ? 'Valencià' : 'Castellà'));

  var event = Calendar.Events.insert({
    summary: 'Primera Cita (Online) — ' + name,
    description: description.join('\n'),
    start: { dateTime: startTime.toISOString(), timeZone: 'Europe/Madrid' },
    end:   { dateTime: endTime.toISOString(),   timeZone: 'Europe/Madrid' },
    attendees: [{ email: email }],
    conferenceData: {
      createRequest: {
        requestId: Utilities.getUuid(),
        conferenceSolutionKey: { type: 'hangoutsMeet' }
      }
    }
  }, 'primary', { conferenceDataVersion: 1, sendUpdates: 'all' });

  var meetLink = event.hangoutLink;

  // El hangoutLink puede llegar vacío justo tras el insert mientras Google
  // aprovisiona la conferencia — se reintenta una vez recuperando el evento.
  if (!meetLink) {
    var refreshed = Calendar.Events.get('primary', event.id);
    meetLink = refreshed.hangoutLink || '';
  }

  if (meetLink) {
    Calendar.Events.patch({
      description: description.concat(['Enllaç de la videotrucada: ' + meetLink]).join('\n')
    }, 'primary', event.id);
  }

  return meetLink;
}
```

- [ ] **Step 4: Verificar sintaxis**

Run:
```powershell
$env:PATH = "C:\Program Files\nodejs\;" + $env:PATH; node --check booking-script/Code.gs
```
Expected: sin salida (exit code 0). Nota: este chequeo solo valida sintaxis JS — no ejecuta el archivo, así que no falla por `Calendar`/`Utilities` no definidos (son globals de Apps Script, no de Node).

- [ ] **Step 5: Commit**

```bash
git add booking-script/Code.gs
git commit -m "feat: generar enlace de Meet único por reserva vía Calendar API"
```

---

### Task 5: Backend — incluir el enlace de Meet y el mensaje "online" en los correos

**Files:**
- Modify: `booking-script/Code.gs:238-298` (función `sendConfirmationEmail`)

**Interfaces:**
- Consumes: `meetLink: string` producido por `createEventWithMeet` (Task 4), recibido como nuevo parámetro

- [ ] **Step 1: Añadir el parámetro `meetLink` y el mensaje online a ambos correos**

Sustituir la función completa (líneas 238-298):

```js
function sendConfirmationEmail(name, email, date, time, lang, phone, notes) {
  var parts = date.split('-').map(Number);
  var timeParts = time.split(':').map(Number);
  var startTime = new Date(parts[0], parts[1] - 1, parts[2], timeParts[0], timeParts[1], 0);
  var endTime   = new Date(startTime.getTime() + SLOT_MINUTES * 60 * 1000);
  var endStr    = padTwo(endTime.getHours()) + ':' + padTwo(endTime.getMinutes());

  var weekdaysCa = ['Diumenge','Dilluns','Dimarts','Dimecres','Dijous','Divendres','Dissabte'];
  var weekdaysEs = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
  var monthsCa   = ['gener','febrer','març','abril','maig','juny','juliol','agost','setembre','octubre','novembre','desembre'];
  var monthsEs   = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

  var wd = startTime.getDay();
  var d  = parts[2];
  var m  = parts[1] - 1;
  var y  = parts[0];

  var fromAddr = 'info@llavorslogopedia.com';
  var whatsapp = 'https://wa.me/34614337743';

  // Confirmation to patient
  if (lang === 'ca') {
    GmailApp.sendEmail(email, 'Cita confirmada — Llavors Logopèdia',
      'Hola ' + name + ',\n\n' +
      'La teua primera cita amb Àngela Alonso està confirmada.\n\n' +
      '📅 ' + weekdaysCa[wd] + ', ' + d + ' de ' + monthsCa[m] + ' de ' + y + ' a les ' + time + '–' + endStr + '\n' +
      '⏱ Durada: 30 minuts\n\n' +
      'Si necessites canviar o cancel·lar la cita, posa\'t en contacte:\n' +
      '📧 ' + fromAddr + '\n' +
      '💬 WhatsApp: ' + whatsapp + '\n\n' +
      'Fins aviat,\nÀngela Alonso — Llavors Logopèdia',
      { from: fromAddr }
    );
  } else {
    GmailApp.sendEmail(email, 'Cita confirmada — Llavors Logopèdia',
      'Hola ' + name + ',\n\n' +
      'Tu primera cita con Àngela Alonso está confirmada.\n\n' +
      '📅 ' + weekdaysEs[wd] + ', ' + d + ' de ' + monthsEs[m] + ' de ' + y + ' a las ' + time + '–' + endStr + '\n' +
      '⏱ Duración: 30 minutos\n\n' +
      'Si necesitas cambiar o cancelar la cita, contacta:\n' +
      '📧 ' + fromAddr + '\n' +
      '💬 WhatsApp: ' + whatsapp + '\n\n' +
      'Hasta pronto,\nÀngela Alonso — Llavors Logopèdia',
      { from: fromAddr }
    );
  }

  // Notification to Àngela
  GmailApp.sendEmail('logopeda.angela@gmail.com',
    'Nova cita — ' + name + ' · ' + weekdaysCa[wd] + ' ' + d + '/' + (m+1) + ' ' + time,
    'S\'ha reservat una nova primera cita:\n\n' +
    'Nom: ' + name + '\n' +
    'Data: ' + weekdaysCa[wd] + ', ' + d + ' de ' + monthsCa[m] + ' de ' + y + '\n' +
    'Hora: ' + time + '–' + endStr + '\n' +
    'Email: ' + email + '\n' +
    (phone ? 'Telèfon: ' + phone + '\n' : '') +
    (notes ? 'Motiu: ' + notes + '\n' : '') +
    'Idioma preferit: ' + (lang === 'ca' ? 'Valencià' : 'Castellà'),
    { from: fromAddr }
  );
}
```

por:

```js
function sendConfirmationEmail(name, email, date, time, lang, phone, notes, meetLink) {
  var parts = date.split('-').map(Number);
  var timeParts = time.split(':').map(Number);
  var startTime = new Date(parts[0], parts[1] - 1, parts[2], timeParts[0], timeParts[1], 0);
  var endTime   = new Date(startTime.getTime() + SLOT_MINUTES * 60 * 1000);
  var endStr    = padTwo(endTime.getHours()) + ':' + padTwo(endTime.getMinutes());

  var weekdaysCa = ['Diumenge','Dilluns','Dimarts','Dimecres','Dijous','Divendres','Dissabte'];
  var weekdaysEs = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
  var monthsCa   = ['gener','febrer','març','abril','maig','juny','juliol','agost','setembre','octubre','novembre','desembre'];
  var monthsEs   = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

  var wd = startTime.getDay();
  var d  = parts[2];
  var m  = parts[1] - 1;
  var y  = parts[0];

  var fromAddr = 'info@llavorslogopedia.com';
  var whatsapp = 'https://wa.me/34614337743';
  var meetLine = meetLink || '';

  // Confirmation to patient
  if (lang === 'ca') {
    GmailApp.sendEmail(email, 'Cita confirmada — Llavors Logopèdia',
      'Hola ' + name + ',\n\n' +
      'La teua primera cita amb Àngela Alonso està confirmada.\n\n' +
      '📅 ' + weekdaysCa[wd] + ', ' + d + ' de ' + monthsCa[m] + ' de ' + y + ' a les ' + time + '–' + endStr + '\n' +
      '⏱ Durada: 30 minuts\n' +
      '💻 La cita és online, per videotrucada.\n' +
      (meetLine ? '📹 Enllaç de la videotrucada: ' + meetLine + '\n' : '') + '\n' +
      'Si necessites una cita presencial urgent, contacta per WhatsApp: ' + whatsapp + '\n\n' +
      'Si necessites canviar o cancel·lar la cita, posa\'t en contacte:\n' +
      '📧 ' + fromAddr + '\n' +
      '💬 WhatsApp: ' + whatsapp + '\n\n' +
      'Fins aviat,\nÀngela Alonso — Llavors Logopèdia',
      { from: fromAddr }
    );
  } else {
    GmailApp.sendEmail(email, 'Cita confirmada — Llavors Logopèdia',
      'Hola ' + name + ',\n\n' +
      'Tu primera cita con Àngela Alonso está confirmada.\n\n' +
      '📅 ' + weekdaysEs[wd] + ', ' + d + ' de ' + monthsEs[m] + ' de ' + y + ' a las ' + time + '–' + endStr + '\n' +
      '⏱ Duración: 30 minutos\n' +
      '💻 La cita es online, por videollamada.\n' +
      (meetLine ? '📹 Enlace de la videollamada: ' + meetLine + '\n' : '') + '\n' +
      'Si necesitas una cita presencial urgente, contacta por WhatsApp: ' + whatsapp + '\n\n' +
      'Si necesitas cambiar o cancelar la cita, contacta:\n' +
      '📧 ' + fromAddr + '\n' +
      '💬 WhatsApp: ' + whatsapp + '\n\n' +
      'Hasta pronto,\nÀngela Alonso — Llavors Logopèdia',
      { from: fromAddr }
    );
  }

  // Notification to Àngela
  GmailApp.sendEmail('logopeda.angela@gmail.com',
    'Nova cita — ' + name + ' · ' + weekdaysCa[wd] + ' ' + d + '/' + (m+1) + ' ' + time,
    'S\'ha reservat una nova primera cita (online):\n\n' +
    'Nom: ' + name + '\n' +
    'Data: ' + weekdaysCa[wd] + ', ' + d + ' de ' + monthsCa[m] + ' de ' + y + '\n' +
    'Hora: ' + time + '–' + endStr + '\n' +
    'Email: ' + email + '\n' +
    (phone ? 'Telèfon: ' + phone + '\n' : '') +
    (notes ? 'Motiu: ' + notes + '\n' : '') +
    'Idioma preferit: ' + (lang === 'ca' ? 'Valencià' : 'Castellà') + '\n' +
    (meetLine ? 'Enllaç de la videotrucada: ' + meetLine + '\n' : ''),
    { from: fromAddr }
  );
}
```

- [ ] **Step 2: Verificar sintaxis**

Run:
```powershell
$env:PATH = "C:\Program Files\nodejs\;" + $env:PATH; node --check booking-script/Code.gs
```
Expected: sin salida (exit code 0).

- [ ] **Step 3: Commit**

```bash
git add booking-script/Code.gs
git commit -m "feat: incluir enlace de Meet y aviso online en los correos de confirmación"
```

---

### Task 6: Despliegue y verificación manual end-to-end

**Files:** ninguno (despliegue en Google Apps Script + verificación en navegador)

**Interfaces:** ninguna — tarea de verificación, cierra el ciclo de las Tasks 1-5

- [ ] **Step 1: Habilitar el servicio avanzado en Apps Script**

En el editor de Apps Script del proyecto (`script.google.com`, proyecto vinculado a `logopeda.angela@gmail.com`): **Servicios → botón "+" → "Google Calendar API" → Añadir**.

- [ ] **Step 2: Copiar el `Code.gs` actualizado al editor**

Pegar el contenido final de `booking-script/Code.gs` (Tasks 4 y 5) en el archivo `Code.gs` del proyecto de Apps Script, sustituyendo el contenido anterior.

- [ ] **Step 3: Volver a desplegar el Web App**

En el editor: **Implementar → Gestionar implementaciones → editar la implementación activa (icono lápiz) → Nueva versión → Implementar**. Google pedirá **reautorizar** los permisos (nuevo scope de Calendar API) — aceptar con la cuenta de Àngela.

- [ ] **Step 4: Reserva de prueba end-to-end**

Con el frontend corriendo contra la URL desplegada (`PUBLIC_BOOKING_API_URL` apuntando al Web App actualizado), completar una reserva real de prueba usando un email de prueba accesible, y verificar:

- El evento aparece en el calendario principal de Àngela con título `Primera Cita (Online) — <nombre>`, el email de prueba como invitado, y un enlace de Meet adjunto (visible en el propio evento de Google Calendar).
- El correo de confirmación al paciente (probar en **valenciano y castellano**, cambiando el idioma en la web antes de reservar) incluye la línea de "cita online" y el enlace de Meet.
- El correo de notificación a `logopeda.angela@gmail.com` incluye el enlace de Meet.
- Reservar una segunda cita de prueba y confirmar que el enlace de Meet es **distinto** al de la primera (único por sesión).

- [ ] **Step 5: Build de producción**

Run:
```powershell
$env:PATH = "C:\Program Files\nodejs\;" + $env:PATH; npm run build
```
Expected: build completa sin errores, genera `./dist/`.

- [ ] **Step 6: Confirmar con el usuario antes de hacer push**

No hacer `git push` de la rama `booking-online-meet-link` sin confirmación explícita — es una acción visible en el remoto compartido.

---

### Task 7: Backend — avisar en el correo al paciente de que Àngela confirmará la cita

**Files:**
- Modify: `booking-script/Code.gs` (función `sendConfirmationEmail`, solo los dos bloques de correo al paciente — CA y ES)

**Interfaces:**
- No añade parámetros ni cambia la firma de `sendConfirmationEmail`. Solo añade texto literal a los cuerpos de correo del paciente ya existentes.

**Contexto:** Àngela ha detectado que algunos pacientes entienden la reserva como definitiva e inamovible. Se añade un aviso de que ella misma se pondrá en contacto para confirmar, y que la cita puede sufrir cambios por motivos de organización. Solo en el correo al paciente (no en la notificación a Àngela ni en la descripción del evento de calendario — ella ya sabe que gestiona sus propias citas).

- [ ] **Step 1: Añadir el aviso al correo en valenciano**

En `booking-script/Code.gs`, dentro de `sendConfirmationEmail`, en el bloque `if (lang === 'ca') { ... }`, sustituir:

```js
      '⏱ Durada: 30 minuts\n' +
      '💻 La cita és online, per videotrucada.\n' +
      (meetLine ? '📹 Enllaç de la videotrucada: ' + meetLine + '\n' : '') + '\n' +
      'Si necessites una cita presencial urgent, contacta per WhatsApp: ' + whatsapp + '\n\n' +
```

por:

```js
      '⏱ Durada: 30 minuts\n' +
      '💻 La cita és online, per videotrucada.\n' +
      (meetLine ? '📹 Enllaç de la videotrucada: ' + meetLine + '\n' : '') + '\n' +
      '📌 Àngela es posarà en contacte amb tu per confirmar la cita. La cita pot patir canvis per motius d\'organització.\n\n' +
      'Si necessites una cita presencial urgent, contacta per WhatsApp: ' + whatsapp + '\n\n' +
```

- [ ] **Step 2: Añadir el aviso al correo en castellano**

En el bloque `else { ... }` (correo en castellano), sustituir:

```js
      '⏱ Duración: 30 minutos\n' +
      '💻 La cita es online, por videollamada.\n' +
      (meetLine ? '📹 Enlace de la videollamada: ' + meetLine + '\n' : '') + '\n' +
      'Si necesitas una cita presencial urgente, contacta por WhatsApp: ' + whatsapp + '\n\n' +
```

por:

```js
      '⏱ Duración: 30 minutos\n' +
      '💻 La cita es online, por videollamada.\n' +
      (meetLine ? '📹 Enlace de la videollamada: ' + meetLine + '\n' : '') + '\n' +
      '📌 Àngela se pondrá en contacto contigo para confirmar la cita. La cita puede sufrir cambios por motivos de organización.\n\n' +
      'Si necesitas una cita presencial urgente, contacta por WhatsApp: ' + whatsapp + '\n\n' +
```

- [ ] **Step 3: Verificar sintaxis**

Run:
```powershell
$env:PATH = "C:\Program Files\nodejs\;" + $env:PATH; node --check booking-script/Code.gs
```
Expected: sin salida (exit code 0).

- [ ] **Step 4: Commit**

```bash
git add booking-script/Code.gs
git commit -m "feat: avisar al paciente de que Àngela confirmará la cita y que puede cambiar"
```
