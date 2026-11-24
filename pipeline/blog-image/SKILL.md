---
name: blog-image
description: Use when generating a hero image prompt for a blog article. Reads the article MDX, derives a scene description, and outputs a ready-to-paste prompt for Nano Banana PRO.
---

# Blog Image — Generación de prompts para imágenes hero

Genera el prompt de imagen para Nano Banana PRO a partir del contenido de un artículo del blog.

## Flujo

1. **Identificar el artículo.** El usuario indica un `translationKey` o un nombre de archivo. Leer la versión VAL del artículo en `src/data/blog/ca/`.
2. **Leer el contenido completo.** Extraer tema, categoría, puntos clave y tono del artículo.
3. **Componer la escena.** Derivar una escena doméstica/cotidiana concreta que conecte visualmente con el tema del artículo. NO repetir el título; NO ilustrar literalmente el contenido clínico. Buscar una imagen evocadora que una madre reconozca como "esto es mi día a día".
4. **Ensamblar el prompt.** Combinar el bloque fijo de `pipeline/blog-image/master-prompt.md` + la escena específica (ver formato abajo).
5. **Presentar al usuario.** Mostrar el prompt completo listo para pegar, más las instrucciones de qué adjuntar.

## Formato del prompt final

```
[CONTENIDO ÍNTEGRO de master-prompt.md — bloque "Bloque para pegar"]

SCENE (specific to this article)
[Descripción de la escena en 2-4 frases en inglés. Concreta, visual, fotográfica.]
```

## Instrucciones para el usuario (mostrar siempre)

Después del prompt, indicar:

> **Instrucciones para Nano Banana PRO:**
> 1. Pega el prompt completo de arriba.
> 2. Adjunta `pipeline/blog-image/reference/style-ref.jpg` como imagen de referencia de estilo.
>    - Si es la primera imagen (no existe `style-ref.jpg`), genera sin referencia. Cuando la apruebes, guárdala como `style-ref.jpg`.
> 3. Genera en modo horizontal/landscape.
> 4. Descarga la imagen aprobada.

## Después de generar

Cuando el usuario tenga la imagen descargada:

1. Colocar la imagen en `src/data/blog/_images/<translationKey>.jpg` (o `.png`/`.webp` según formato).
2. Añadir al frontmatter de AMBAS versiones (VAL y ES) del artículo:
   ```yaml
   heroImage: ../_images/<translationKey>.jpg
   ```
3. Verificar con `npm run build` que la imagen se procesa correctamente.

## Guía para componer escenas

**Por categoría (orientativo, no limitante):**

| Categoría | Escenas típicas |
|---|---|
| `funcions-orals` | Mordedores, cucharas de silicona, biberones sobre mesa de madera, babero limpio doblado, juguetes de dentición |
| `lactancia-alimentacio` | Cojín de lactancia sobre sofá, plato BLW con trocitos de fruta, tronas con babero, vasito de aprendizaje |
| `comunicacio-llenguatge` | Libros infantiles ilustrados abiertos, cubos con letras, peluche junto a un libro, rincón de lectura acogedor |

**Principios:**
- Objetos reales y cotidianos, no genéricos ni de stock.
- Siempre en contexto doméstico (casa, nunca consulta).
- Textura y materia: madera, tela, cerámica. Evitar plástico brillante.
- El objeto protagonista debe conectar con el tema del artículo de forma reconocible pero no literal.
