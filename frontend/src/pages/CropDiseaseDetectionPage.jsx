import { useEffect, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ImageUp,
  Leaf,
  Loader2,
  X,
} from 'lucide-react'
import StatusBadge from '../components/common/StatusBadge'
import { useAppContext } from '../hooks/useAppContext'
import { diseaseService } from '../services/api'

function formatClassLabel(label) {
  return (label || '').replaceAll('_', ' ')
}

export default function CropDiseaseDetectionPage() {
  const { addActivity } = useAppContext()
  const [crops, setCrops] = useState([])
  const [cropsLoading, setCropsLoading] = useState(true)
  const [selectedCrop, setSelectedCrop] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [predicting, setPredicting] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true

    async function loadCrops() {
      setCropsLoading(true)
      try {
        const response = await diseaseService.getSupportedCrops()
        const list = response.data?.crops || []
        if (active) {
          setCrops(list)
          if (list.length > 0) {
            setSelectedCrop(list[0].id)
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err?.message ||
              'Failed to load supported crop models from backend.',
          )
        }
      } finally {
        if (active) {
          setCropsLoading(false)
        }
      }
    }

    loadCrops()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    setResult(null)
    setError(null)
  }

  const clearSelection = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    setSelectedFile(null)
    setPreviewUrl(null)
    setResult(null)
    setError(null)
  }

  const handleAnalyze = async (event) => {
    event.preventDefault()
    if (!selectedCrop || !selectedFile || predicting) return

    setPredicting(true)
    setError(null)
    setResult(null)

    try {
      const response = await diseaseService.predictDisease(
        selectedCrop,
        selectedFile,
      )
      const data = response.data
      setResult(data)
      addActivity({
        module: 'Crop Disease Detection',
        summary: `${data.crop}: ${formatClassLabel(data.predicted_class)} (${data.confidence_percentage}%)`,
      })
    } catch (err) {
      setError(
        err?.message ||
          'Prediction failed. Ensure the uploaded file is a valid image.',
      )
    } finally {
      setPredicting(false)
    }
  }

  const sortedProbabilities = result?.class_probabilities
    ? Object.entries(result.class_probabilities).sort((a, b) => b[1] - a[1])
    : []

  const isHealthy =
    result?.predicted_class?.toLowerCase() === 'healthy'

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-800 ring-1 ring-forest-200/70">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              ConvNeXt Crop Disease Classifier
            </h2>
            <p className="text-xs text-slate-500">
              Select a crop and upload a leaf image to run CPU inference on the
              configured PyTorch model.
            </p>
          </div>
        </div>

        <StatusBadge
          label={
            cropsLoading
              ? 'Loading Crops...'
              : crops.length > 0
                ? `${crops.length} Crops Available`
                : 'Models Unavailable'
          }
          variant={crops.length > 0 ? 'forest' : 'amber'}
        />
      </section>

      {/* Error Alert */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <div>
            <p className="font-medium">Analysis Error</p>
            <p className="mt-0.5 text-xs text-rose-700">{error}</p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Upload & Crop Selection Form */}
        <form
          onSubmit={handleAnalyze}
          className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-6"
        >
          <div>
            <label
              htmlFor="crop-select"
              className="block text-xs font-semibold tracking-wide text-slate-600 uppercase"
            >
              1. Select Crop
            </label>
            <select
              id="crop-select"
              value={selectedCrop}
              onChange={(e) => {
                setSelectedCrop(e.target.value)
                setResult(null)
              }}
              disabled={cropsLoading || crops.length === 0 || predicting}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-600/20 disabled:bg-slate-100"
            >
              {crops.length === 0 ? (
                <option value="">No crop models loaded</option>
              ) : (
                crops.map((crop) => (
                  <option key={crop.id} value={crop.id}>
                    {crop.display_name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <span className="block text-xs font-semibold tracking-wide text-slate-600 uppercase">
              2. Upload Leaf Image
            </span>

            {!selectedFile ? (
              <label
                htmlFor="leaf-image-input"
                className="mt-2 flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 p-6 text-center transition-colors hover:border-forest-400 hover:bg-forest-50/40"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-forest-700 shadow-2xs ring-1 ring-slate-200">
                  <ImageUp className="h-6 w-6" />
                </div>
                <p className="mt-3 text-sm font-medium text-slate-800">
                  Click to choose a crop leaf image
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  PNG, JPG, or JPEG images supported
                </p>
                <input
                  id="leaf-image-input"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            ) : (
              <div className="relative mt-2 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Uploaded crop leaf preview"
                    className="h-60 w-full object-contain bg-slate-100"
                  />
                ) : (
                  <div className="flex h-40 items-center justify-center text-xs text-slate-500">
                    Preview unavailable for this file type
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-white px-3.5 py-2.5">
                  <span className="truncate text-xs font-medium text-slate-700">
                    {selectedFile.name}
                  </span>
                  <button
                    type="button"
                    onClick={clearSelection}
                    disabled={predicting}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={!selectedCrop || !selectedFile || predicting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest-800 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-forest-900 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {predicting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Analyzing Leaf Image...</span>
              </>
            ) : (
              <>
                <Leaf className="h-4 w-4" />
                <span>Run Disease Prediction</span>
              </>
            )}
          </button>
        </form>

        {/* Results Panel */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-6">
          <h3 className="text-base font-semibold text-slate-900">
            Diagnosis Result
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Model prediction and class probability breakdown
          </p>

          {!result && !predicting && (
            <div className="mt-6 flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center">
              <Leaf className="h-8 w-8 text-slate-300" />
              <p className="mt-3 text-sm font-medium text-slate-700">
                No prediction run yet
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-500">
                Choose a crop and upload an image to view real model confidence
                scores.
              </p>
            </div>
          )}

          {predicting && (
            <div className="mt-6 flex min-h-64 flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-6 text-center">
              <Loader2 className="h-7 w-7 animate-spin text-forest-700" />
              <p className="mt-3 text-sm font-medium text-slate-700">
                Running ConvNeXt inference on CPU...
              </p>
              <p className="mt-1 text-xs text-slate-500">
                First prediction for a crop loads its weights into memory.
              </p>
            </div>
          )}

          {result && (
            <div className="mt-5 space-y-5">
              <div
                className={`rounded-xl border p-4 ${
                  isHealthy
                    ? 'border-emerald-200 bg-emerald-50/70'
                    : 'border-amber-200 bg-amber-50/70'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2
                      className={`h-5 w-5 ${
                        isHealthy ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    />
                    <span className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
                      {result.crop} Diagnosis
                    </span>
                  </div>
                  <span className="rounded-full bg-white px-2.5 py-1 font-mono text-xs font-bold text-slate-800 ring-1 ring-slate-200">
                    {result.confidence_percentage}% confidence
                  </span>
                </div>

                <p className="mt-2 text-xl font-bold text-slate-900">
                  {formatClassLabel(result.predicted_class)}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Class Probabilities
                </h4>
                <div className="mt-3 max-h-64 space-y-2.5 overflow-y-auto pr-1">
                  {sortedProbabilities.map(([className, prob]) => {
                    const pct = (prob * 100).toFixed(2)
                    const isTop = className === result.predicted_class
                    return (
                      <div key={className}>
                        <div className="flex items-center justify-between text-xs">
                          <span
                            className={
                              isTop
                                ? 'font-semibold text-forest-900'
                                : 'text-slate-600'
                            }
                          >
                            {formatClassLabel(className)}
                          </span>
                          <span className="font-mono text-slate-700">
                            {pct}%
                          </span>
                        </div>
                        <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isTop ? 'bg-forest-700' : 'bg-slate-300'
                            }`}
                            style={{ width: `${Math.max(1, Number(pct))}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
