import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AddProductForm from '../components/AddProductForm'
import AppShell from '../components/AppShell'
import LoadingSpinner from '../components/LoadingSpinner'
import { useToast } from '../context/ToastContext'
import {
  PREVIEW_TARGET_PLACEHOLDER,
  deleteProduct,
  fetchProductPreview,
  getProduct,
  listProducts,
  updateTargetPrice,
} from '../services/products'
import { isSupportedStoreUrl, isValidHttpUrl, parseApiError } from '../utils/format'

export default function AddProduct() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [step, setStep] = useState('url')
  const [url, setUrl] = useState('')
  const [targetPrice, setTargetPrice] = useState('')
  const [preview, setPreview] = useState(null)
  const [urlError, setUrlError] = useState('')
  const [targetError, setTargetError] = useState('')
  const [generalError, setGeneralError] = useState('')
  const [loading, setLoading] = useState(false)

  const validateUrl = () => {
    if (!url.trim()) {
      setUrlError('Please enter a product URL.')
      return false
    }
    if (!isValidHttpUrl(url.trim())) {
      setUrlError('Invalid URL. Use a full link starting with http:// or https://')
      return false
    }
    if (!isSupportedStoreUrl(url.trim())) {
      setUrlError('Unsupported website. This project currently supports Amazon product URLs.')
      return false
    }
    setUrlError('')
    return true
  }

  const handleCheckProduct = async () => {
    if (!validateUrl()) return
    setLoading(true)
    setGeneralError('')
    try {
      const product = await fetchProductPreview(url.trim())
      setPreview(product)
      if (product.target_price !== PREVIEW_TARGET_PLACEHOLDER) {
        setTargetPrice(String(product.target_price))
      }
      setStep('preview')
    } catch (err) {
      if (err?.response?.status === 409) {
        try {
          const existing = await listProducts()
          const match = existing.find((item) => item.url === url.trim())
          if (match) {
            showToast('You are already tracking this product.', 'error')
            navigate(`/products/${match.id}`)
            return
          }
        } catch {
          // fall through
        }
      }
      setGeneralError(parseApiError(err))
    } finally {
      setLoading(false)
    }
  }

  const handleStartTracking = async () => {
    const parsedTarget = Number(targetPrice)
    if (!parsedTarget || parsedTarget <= 0) {
      setTargetError('Enter a valid target price greater than zero.')
      return
    }
    setTargetError('')
    setLoading(true)
    setGeneralError('')
    try {
      if (preview?.id) {
        await updateTargetPrice(preview.id, parsedTarget)
        const updated = await getProduct(preview.id)
        showToast('Product is now being tracked.')
        navigate(`/products/${updated.id}`)
        setPreview(null)
        return
      }
      setGeneralError('Product preview missing. Please check the URL again.')
      setStep('url')
    } catch (err) {
      setGeneralError(parseApiError(err))
    } finally {
      setLoading(false)
    }
  }

  const handleCancelPreview = async () => {
    if (preview?.id) {
      setLoading(true)
      try {
        await deleteProduct(preview.id)
      } catch {
        // ignore cleanup errors
      } finally {
        setLoading(false)
      }
    }
    setPreview(null)
    setStep('url')
    setTargetPrice('')
    setGeneralError('')
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Track a New Product</h1>
          <p className="mt-2 text-slate-600">Paste a product link, review the details, and set your target price.</p>
        </div>

        <AddProductForm
          step={step}
          url={url}
          onUrlChange={setUrl}
          targetPrice={targetPrice}
          onTargetPriceChange={setTargetPrice}
          preview={preview}
          urlError={urlError}
          targetError={targetError}
          generalError={generalError}
          loading={loading}
          onCheckProduct={handleCheckProduct}
          onStartTracking={handleStartTracking}
          onCancelPreview={handleCancelPreview}
        />
      </div>
    </AppShell>
  )
}
