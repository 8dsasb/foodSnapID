import { useState, useRef } from 'react'
import { analyzeFood } from './api/anthropic'

function App() {
  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef(null)

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) {
      setError('Please upload a valid image file')
      return
    }
    setImage(file)
    setImagePreview(URL.createObjectURL(file))
    setResult(null)
    setError(null)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    handleFile(file)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    handleFile(file)
  }

  const handleSubmit = async () => {
    if (!image) return
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const data = await analyzeFood(imagePreview)
      setResult(data)
    } catch (err) {
      setError(err.message || 'Failed to analyze food')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setImage(null)
    setImagePreview(null)
    setResult(null)
    setError(null)
  }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-center text-gray-800 mb-2">FoodSnap</h1>
        <p className="text-center text-gray-600 mb-8">Upload a photo of your food to identify it and get nutritional info</p>

        {!image ? (
          <div
            className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
              isDragging
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-gray-300 hover:border-gray-400 bg-white'
            }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={handleClick}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <div className="text-gray-500">
              <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-lg font-medium">Drop an image here</p>
              <p className="text-sm mt-1">or click to upload</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <img
                src={imagePreview}
                alt="Food preview"
                className="w-full h-64 object-cover"
              />
              <div className="p-4 flex gap-3">
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-1 bg-indigo-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? 'Analyzing...' : 'Analyze Food'}
                </button>
                <button
                  onClick={handleReset}
                  disabled={loading}
                  className="px-4 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Reset
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            {loading && (
              <div className="bg-white rounded-xl shadow-sm p-8 text-center">
                <div className="animate-spin mx-auto h-8 w-8 border-4 border-indigo-500 border-t-transparent rounded-full mb-4"></div>
                <p className="text-gray-600">Analyzing your food image...</p>
              </div>
            )}

            {result && (
              <ResultCard data={result} />
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function ResultCard({ data }) {
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <div className="p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">{data.name}</h2>
        <p className="text-gray-600 mb-6">{data.description}</p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <NutrientCard label="Calories" value={data.nutrition.calories} unit="kcal" />
          <NutrientCard label="Protein" value={data.nutrition.protein} unit="g" />
          <NutrientCard label="Carbs" value={data.nutrition.carbs} unit="g" />
          <NutrientCard label="Fat" value={data.nutrition.fat} unit="g" />
        </div>

        <p className="text-xs text-gray-400 text-center mt-6">Per 100g serving</p>
      </div>
    </div>
  )
}

function NutrientCard({ label, value, unit }) {
  return (
    <div className="bg-gray-50 rounded-lg p-4 text-center">
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p className="text-2xl font-bold text-gray-800">
        {value}<span className="text-sm font-normal text-gray-500 ml-1">{unit}</span>
      </p>
    </div>
  )
}

export default App