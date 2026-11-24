# Pipeline editorial — Llavors Logopèdia

Procesos de generación de contenido para el blog "Mamà Informada".

## Estructura

```
pipeline/
  articles/            ← proceso de texto (Slice 8.3)
    README.md          ← documentación del flujo editorial
    blog-article-template.mdx
  blog-image/          ← proceso de imagen (Slice 8.4)
    SKILL.md           ← skill: genera el prompt de imagen
    master-prompt.md   ← restricciones fijas (guía de estilo)
    reference/
      style-ref.jpg    ← referencia de estilo (tras la primera imagen aprobada)
      angela/          ← fotos de referencia de Àngela (opcional)
  scripts/             ← utilidades mecánicas (futuro)
```

## Texto → `pipeline/articles/`

Cubre el flujo completo desde que Àngela redacta un artículo hasta que queda publicado en la web. Incluye la plantilla de frontmatter, naming, checklist SEO y el paso a paso.

## Imágenes → `pipeline/blog-image/`

Generación semiautomática de imágenes destacadas con Nano Banana PRO. Flujo: Claude genera el prompt → humano genera en Nano Banana → Claude integra la imagen en el repo.

Invocar con `/blog-image` en Claude Code.
