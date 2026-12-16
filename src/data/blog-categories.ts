// Categorías del blog. Las usan el esquema del blog, el relatedCategory de los
// servicios (src/content.config.ts) y los filtros y rutas de categoría.
export const BLOG_CATEGORIES = ['funcions-orals', 'lactancia-alimentacio', 'comunicacio-llenguatge'] as const

export type BlogCategory = (typeof BLOG_CATEGORIES)[number]

// Meta description de cada página de categoría (70–155 caracteres).
export const BLOG_CATEGORY_DESCRIPTIONS: Record<BlogCategory, { ca: string; es: string }> = {
  'funcions-orals': {
    ca: 'Articles de logopèdia sobre funcions orals en nadons i xiquets: per què baven, el fre lingual (anquiloglòssia) i quan convé consultar.',
    es: 'Artículos de logopedia sobre funciones orales en bebés y niños: por qué babean, el frenillo lingual (anquiloglosia) y cuándo conviene consultar.',
  },
  'lactancia-alimentacio': {
    ca: 'Lactància materna, introducció dels sòlids i alimentació del nadó explicades per una logopeda i assessora de lactància a València.',
    es: 'Lactancia materna, introducción de sólidos y alimentación del bebé explicadas por una logopeda y asesora de lactancia en Valencia.',
  },
  'comunicacio-llenguatge': {
    ca: 'Desenvolupament del llenguatge en xiquets menuts: quan comencen a parlar, quins senyals cal vigilar i com acompanyar-los des de casa.',
    es: 'Desarrollo del lenguaje en niños pequeños: cuándo empiezan a hablar, qué señales vigilar y cómo acompañarlos desde casa.',
  },
}
