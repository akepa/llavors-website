// Categorías del blog. Las usan el esquema del blog, el relatedCategory de los
// servicios (src/content.config.ts) y los filtros y rutas de categoría.
export const BLOG_CATEGORIES = ['funcions-orals', 'lactancia-alimentacio', 'comunicacio-llenguatge'] as const

export type BlogCategory = (typeof BLOG_CATEGORIES)[number]

// Meta description de cada página de categoría (70–155 caracteres).
export const BLOG_CATEGORY_DESCRIPTIONS: Record<BlogCategory, { ca: string; es: string }> = {
  'funcions-orals': {
    ca: 'Articles de logopèdia sobre funcions orals: bavament, respiració per la boca, deglució i fre lingual. Pautes per a famílies amb nadons i xiquets.',
    es: 'Artículos de logopedia sobre funciones orales: babeo, respiración bucal, deglución y frenillo lingual. Pautas para familias con bebés y niños.',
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
