const arrayFields = new Set(["images", "features"])
const jsonFields = new Set(["prices", "details"])
const detailsKeys = [
  "color",
  "material",
  "size",
  "type",
  "design",
  "warranty",
  "customization",
  "protection",
]
const allowedImageTypes = new Set(["image/jpeg"])

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
}

function toNumberOrString(value) {
  if (value === null || value === undefined) return ""
  if (typeof value === "number" || typeof value === "boolean") return value
  const trimmed = String(value).trim()
  if (trimmed === "") return ""
  if (trimmed === "true") return true
  if (trimmed === "false") return false
  const asNumber = Number(trimmed)
  return Number.isNaN(asNumber) ? trimmed : asNumber
}

function buildStringArray(values) {
  return values.map((v) => v.trim()).filter(Boolean)
}

function buildPriceObjects(rows) {
  const items = rows
    .map((row) => ({
      price: toNumberOrString(row.price),
      pcs: toNumberOrString(row.pcs),
    }))
    .filter((row) => row.price !== "" || row.pcs !== "")
  if (!items.length) return null
  return items.length === 1 ? items[0] : items
}

function buildDetailsObject(row) {
  const obj = {}
  detailsKeys.forEach((key) => {
    const value = toNumberOrString(row[key] ?? "")
    if (value !== "") {
      obj[key] = value
    }
  })
  return Object.keys(obj).length ? obj : null
}

function isValidJpeg(file) {
  if (!file) return false
  if (allowedImageTypes.has(file.type)) return true
  const name = file.name.toLowerCase()
  return name.endsWith(".jpg") || name.endsWith(".jpeg")
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error("Failed to read image file."))
    reader.readAsDataURL(file)
  })
}

function normalizePricesToRows(prices) {
  if (!prices) return [{ price: "", pcs: "" }]
  if (Array.isArray(prices)) {
    return prices.map((item) => ({
      price: item?.price ?? "",
      pcs: item?.pcs ?? "",
    }))
  }
  if (typeof prices === "object") {
    return [{ price: prices.price ?? "", pcs: prices.pcs ?? "" }]
  }
  return [{ price: "", pcs: "" }]
}

function normalizeDetails(details) {
  return detailsKeys.reduce((acc, key) => {
    acc[key] = details?.[key] ?? ""
    return acc
  }, {})
}

function normalizeFeatures(features) {
  if (!Array.isArray(features) || !features.length) return [""]
  return features
}

export {
  arrayFields,
  jsonFields,
  detailsKeys,
  allowedImageTypes,
  slugify,
  toNumberOrString,
  buildStringArray,
  buildPriceObjects,
  buildDetailsObject,
  isValidJpeg,
  readFileAsDataUrl,
  normalizePricesToRows,
  normalizeDetails,
  normalizeFeatures,
}
