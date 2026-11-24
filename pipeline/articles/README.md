# Proceso editorial — Artículos del blog

Guía paso a paso para publicar un artículo en "Mamà Informada".

---

## 1. Formato esperado del texto de Àngela

Àngela envía el texto del artículo en cualquier formato (Word, Google Docs, mensaje, etc.) con esta información:

- **Título** en valenciano y castellano.
- **Texto completo** en valenciano (variedad valenciana). La traducción a castellano la puede aportar ella o se traduce a partir del valenciano.
- **Categoría** (una de las tres):
  - `funcions-orals` — Funcions orals / Funciones orales
  - `lactancia-alimentacio` — Lactància i Alimentació / Lactancia y Alimentación
  - `comunicacio-llenguatge` — Comunicació i Llenguatge / Comunicación y Lenguaje
- **Excerpt** (1-2 frases de resumen) en ambos idiomas, o uno del que derivar el otro.
- **Idea de imagen destacada** (opcional): qué se vería en la imagen de portada.

No necesita preocuparse por el formato técnico — eso lo montamos nosotros.

---

## 2. Preparar los archivos

### 2.1 Naming del archivo

```
src/data/blog/ca/YYYY-MM-DD-slug-en-valencia.mdx
src/data/blog/es/YYYY-MM-DD-slug-en-castellano.mdx
```

- La fecha es la de publicación (formato `YYYY-MM-DD`).
- El slug del archivo coincide con el campo `slug` del frontmatter.
- Usar guiones, sin acentos ni carácteres especiales.

Ejemplos reales:

| VAL | ES |
|---|---|
| `2026-04-16-per-que-el-meu-fill-bava.mdx` | `2026-04-16-por-que-mi-hijo-babea.mdx` |
| `2026-05-28-anquiloglossia-fre-lingual-curt-nadons.mdx` | `2026-05-28-anquiloglosia-frenillo-lingual-corto-bebes.mdx` |

### 2.2 Frontmatter

Usar la plantilla de `blog-article-template.mdx` como punto de partida. Campos:

| Campo | Obligatorio | Descripción |
|---|---|---|
| `translationKey` | Sí | Clave compartida VAL/ES. En valenciano, sin acentos. Ej: `bavament-infantil` |
| `title` | Sí | Título completo del artículo, entre comillas |
| `slug` | Sí | Slug URL en el idioma del artículo, sin acentos |
| `description` | Sí | Meta description para SEO (150-160 caracteres ideal) |
| `excerpt` | Sí | Resumen para la tarjeta del listado (1-2 frases) |
| `category` | Sí | Una de: `funcions-orals`, `lactancia-alimentacio`, `comunicacio-llenguatge` |
| `publishedAt` | Sí | Fecha de publicación (`YYYY-MM-DD`) |
| `updatedAt` | No | Fecha de última actualización, si se modifica después |
| `heroImageAlt` | Sí | Texto alternativo de la imagen destacada, en el idioma del artículo |
| `draft` | Sí | `true` para borrador (no se publica), `false` para publicado |
| `readingTime` | Sí | Minutos de lectura estimados (entero). Regla: nº de palabras ÷ 200, redondeado |

### 2.3 Cuerpo del artículo

El cuerpo se escribe en HTML dentro del `.mdx`. Etiquetas habituales:

```html
<h2>Sección principal</h2>
<p>Párrafo de texto.</p>

<h3>Subsección</h3>

<ul>
  <li><strong>Negrita</strong> para términos clave.</li>
  <li>Listas para enumerar puntos.</li>
</ul>

<ol>
  <li>Listas numeradas para pasos.</li>
</ol>

<blockquote><p>Cita o frase destacada.</p></blockquote>
```

### 2.4 Componentes MDX especiales

Disponibles sin importar (registrados globalmente):

**Callout** — caja destacada con variantes `info`, `attention`, `tip`:

```mdx
<Callout type="info">
  Texto informativo destacado.
</Callout>

<Callout type="attention">
  Algo importante a tener en cuenta.
</Callout>

<Callout type="tip">
  Consejo práctico para las familias.
</Callout>
```

**Figure** — imagen con caption y alt obligatorio:

```mdx
<Figure src="ruta-imagen.jpg" alt="Descripción de la imagen" caption="Pie de imagen opcional" />
```

---

## 3. Checklist SEO por artículo

Antes de hacer `draft: false`, verificar:

- [ ] `title` es descriptivo y contiene la keyword principal (máx. ~60 caracteres)
- [ ] `description` resume el artículo con keyword, 150-160 caracteres
- [ ] `slug` contiene la keyword principal en el idioma del artículo
- [ ] `heroImageAlt` describe la imagen, no repite el título
- [ ] `category` es una de las tres claves válidas
- [ ] `translationKey` es idéntico en la versión VAL y ES
- [ ] `publishedAt` tiene la fecha correcta
- [ ] `readingTime` se ha calculado (palabras ÷ 200)
- [ ] El artículo tiene al menos un `<h2>`
- [ ] `excerpt` es un buen gancho para la tarjeta del listado
- [ ] El artículo VAL usa variedad valenciana (no catalán central)

---

## 4. Paso a paso — Publicar un artículo

1. **Recibir el texto** de Àngela (cualquier formato).
2. **Crear los dos archivos** `.mdx` (VAL + ES) en `src/data/blog/ca/` y `src/data/blog/es/` siguiendo el naming y la plantilla.
3. **Rellenar el frontmatter** con todos los campos.
4. **Formatear el cuerpo** en HTML. Añadir `<Callout>` o `<Figure>` si aplica.
5. **Poner `draft: true`** para revisar en local.
6. **Verificar en local** (`npm run dev`): comprobar que el artículo se ve bien en el listado y en la página individual, en ambos idiomas.
7. **Pasar la checklist SEO**.
8. **Cambiar a `draft: false`**.
9. **Commit + push a `master`** → el deploy a GitHub Pages es automático.

Tiempo objetivo: **< 30 minutos** desde que Àngela pasa el texto hasta que está publicado.

---

## 5. Publicar solo en un idioma

Si Àngela solo tiene listo un idioma, se puede publicar solo esa versión. El sistema gestiona correctamente la ausencia de pareja:

- No se emiten `hreflang` para el idioma que falta.
- El selector de idioma del header lleva al listado del blog del otro idioma (no a un 404).

Cuando llegue la versión en el otro idioma, se crea el archivo con el mismo `translationKey` y el emparejamiento es automático.

---

## 6. Actualizar un artículo existente

1. Editar el archivo `.mdx` correspondiente.
2. Añadir o actualizar `updatedAt: YYYY-MM-DD` en el frontmatter.
3. Commit + push.
