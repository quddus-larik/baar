const CART_COOKIE = "cart_items"
const CART_MAX_AGE = 60 * 60 * 24 * 30

function readCartCookie() {
  if (typeof document === "undefined") return []
  const cookie = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${CART_COOKIE}=`))
  if (!cookie) return []
  const raw = cookie.slice(CART_COOKIE.length + 1)
  if (!raw) return []
  try {
    const parsed = JSON.parse(decodeURIComponent(raw))
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeCartCookie(items) {
  if (typeof document === "undefined") return
  const value = encodeURIComponent(JSON.stringify(items))
  document.cookie = `${CART_COOKIE}=${value}; path=/; max-age=${CART_MAX_AGE}`
}

function getCartItems() {
  return readCartCookie()
}

function setCartItems(items) {
  const safeItems = Array.isArray(items) ? items : []
  writeCartCookie(safeItems)
  return safeItems
}

function addToCart(item) {
  const items = readCartCookie()
  const existing = items.find((entry) => entry.id === item.id)
  const maxQty =
    typeof item.maxQty === "number" && Number.isFinite(item.maxQty)
      ? Math.max(0, Math.floor(item.maxQty))
      : null
  if (existing) {
    const nextQty = Math.max(1, Number(existing.qty || 0) + Number(item.qty || 1))
    existing.qty = maxQty === null ? nextQty : Math.min(nextQty, maxQty)
  } else {
    const nextQty = Math.max(1, Number(item.qty || 1))
    items.push({
      id: item.id,
      qty: maxQty === null ? nextQty : Math.min(nextQty, maxQty),
    })
  }
  writeCartCookie(items)
  return items
}

function updateCartQty(id, qty) {
  const items = readCartCookie()
  const next = items
    .map((entry) =>
      entry.id === id ? { ...entry, qty: Math.max(1, Number(qty || 1)) } : entry
    )
    .filter((entry) => entry.qty > 0)
  writeCartCookie(next)
  return next
}

function removeFromCart(id) {
  const items = readCartCookie().filter((entry) => entry.id !== id)
  writeCartCookie(items)
  return items
}

function clearCart() {
  writeCartCookie([])
  return []
}

export {
  getCartItems,
  setCartItems,
  addToCart,
  updateCartQty,
  removeFromCart,
  clearCart,
}
