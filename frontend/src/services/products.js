import { api } from './api'

/** High placeholder target so preview POST does not trigger alerts before the user sets a real target. */
export const PREVIEW_TARGET_PLACEHOLDER = 9_999_999

export function normalizeProduct(raw) {
  if (!raw) return null
  return {
    id: raw.id,
    trackingId: raw.tracking_id,
    url: raw.url,
    title: raw.title ?? 'Untitled product',
    image_url: raw.image_url,
    current_price: raw.price ?? raw.current_price ?? null,
    target_price: raw.target_price,
    alert_sent: Boolean(raw.alert_sent),
    last_checked: raw.last_checked ?? null,
  }
}

export async function listProducts() {
  const { data } = await api.get('/products')
  return data.map(normalizeProduct)
}

export async function getProduct(productId) {
  const { data } = await api.get(`/products/${productId}`)
  return normalizeProduct(data)
}

export async function getPriceHistory(productId) {
  const { data } = await api.get(`/products/${productId}/history`)
  return data.map((row) => ({
    price: row.price,
    checked_at: row.checked_at,
  }))
}

export async function addProduct(url, targetPrice) {
  const { data } = await api.post('/products', {
    url,
    target_price: targetPrice,
  })
  return normalizeProduct(data.product)
}

export async function fetchProductPreview(url) {
  const { data } = await api.post('/products', {
    url,
    target_price: PREVIEW_TARGET_PLACEHOLDER,
  })
  return normalizeProduct(data.product)
}

export async function updateTargetPrice(productId, targetPrice) {
  const { data } = await api.put(`/products/${productId}/target`, {
    target_price: targetPrice,
  })
  return data
}

export async function deleteProduct(productId) {
  const { data } = await api.delete(`/products/${productId}`)
  return data
}

export async function checkProductNow(productId) {
  const { data } = await api.post(`/products/${productId}/check`)
  return data
}

export async function checkAllProducts() {
  const { data } = await api.post('/products/check')
  return data
}

export async function enrichWithLastChecked(products) {
  const enriched = await Promise.all(
    products.map(async (product) => {
      try {
        const history = await getPriceHistory(product.id)
        const latest = history[history.length - 1]
        return {
          ...product,
          last_checked: latest?.checked_at ?? product.last_checked,
        }
      } catch {
        return product
      }
    }),
  )
  return enriched
}
