export function matchesProductQuery(product, query) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  if (!terms.length) return true
  const searchableText = `${product.name} ${product.category} ${product.description}`.toLowerCase()
  return terms.every((term) => searchableText.includes(term))
}
