// src/pages/ConfessionFormPage.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { addConfession } from '../services/confessions'
import toast from 'react-hot-toast'

export default function ConfessionFormPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    type: 'confession',
    content: '',
    name: '',
    anonymous: false,
    contactEmail: '',
    contactPhone: ''
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.content.trim()) {
      toast.error('Please share your confession or testimony')
      return
    }

    if (!formData.anonymous && !formData.name.trim()) {
      toast.error('Please provide your name or submit anonymously')
      return
    }

    setLoading(true)
    try {
      await addConfession({
        ...formData,
        userId: user?.uid
      })
      
      toast.success('Your confession/testimony has been submitted successfully!')
      navigate('/confessions')
    } catch (error) {
      toast.error('Failed to submit. Please try again.')
      console.error('Error submitting confession:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  return (
    <div className="min-h-screen cross-pattern" style={{ background: 'var(--bg)' }}>
      <div className="max-w-2xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="font-serif text-4xl font-bold mb-4" style={{ color: 'var(--text)' }}>
            Share Your Heart
          </h1>
          <p className="text-lg" style={{ color: 'var(--text-muted)' }}>
            {formData.type === 'confession' 
              ? 'Share your confession in a safe, confidential space'
              : 'Share how God has worked in your life'
            }
          </p>
        </div>

        {/* Form */}
        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Type Selection */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text)' }}>
                I want to share a...
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  className={`p-4 rounded-lg border-2 transition-all ${
                    formData.type === 'confession'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                  onClick={() => setFormData(prev => ({ ...prev, type: 'confession' }))}
                >
                  <div className="text-lg font-medium">Confession</div>
                  <div className="text-sm text-gray-600">Personal confession</div>
                </button>
                <button
                  type="button"
                  className={`p-4 rounded-lg border-2 transition-all ${
                    formData.type === 'testimony'
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                  onClick={() => setFormData(prev => ({ ...prev, type: 'testimony' }))}
                >
                  <div className="text-lg font-medium">Testimony</div>
                  <div className="text-sm text-gray-600">God's work in my life</div>
                </button>
              </div>
            </div>

            {/* Content */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text)' }}>
                {formData.type === 'confession' ? 'Your Confession' : 'Your Testimony'} *
              </label>
              <textarea
                name="content"
                value={formData.content}
                onChange={handleChange}
                rows={6}
                className="w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                style={{ 
                  background: 'var(--bg-subtle)', 
                  borderColor: 'var(--border)',
                  color: 'var(--text)'
                }}
                placeholder={`Share your ${formData.type} here...`}
                required
              />
            </div>

            {/* Name and Anonymous */}
            <div>
              <div className="flex items-center mb-3">
                <input
                  type="checkbox"
                  name="anonymous"
                  checked={formData.anonymous}
                  onChange={handleChange}
                  className="mr-2"
                />
                <label className="text-sm" style={{ color: 'var(--text)' }}>
                  Submit anonymously
                </label>
              </div>
              
              {!formData.anonymous && (
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text)' }}>
                    Your Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    style={{ 
                      background: 'var(--bg-subtle)', 
                      borderColor: 'var(--border)',
                      color: 'var(--text)'
                    }}
                    placeholder="Your name"
                    required={!formData.anonymous}
                  />
                </div>
              )}
            </div>

            {/* Contact Information (Optional) */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text)' }}>
                Contact Information (Optional)
              </label>
              <p className="text-sm mb-3" style={{ color: 'var(--text-muted)' }}>
                If you'd like our pastoral team to follow up with you, please provide your contact information.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text)' }}>
                    Email
                  </label>
                  <input
                    type="email"
                    name="contactEmail"
                    value={formData.contactEmail}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    style={{ 
                      background: 'var(--bg-subtle)', 
                      borderColor: 'var(--border)',
                      color: 'var(--text)'
                    }}
                    placeholder="your.email@example.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text)' }}>
                    Phone
                  </label>
                  <input
                    type="tel"
                    name="contactPhone"
                    value={formData.contactPhone}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    style={{ 
                      background: 'var(--bg-subtle)', 
                      borderColor: 'var(--border)',
                      color: 'var(--text)'
                    }}
                    placeholder="+1234567890"
                  />
                </div>
              </div>
            </div>

            {/* Privacy Notice */}
            <div className="p-4 rounded-lg" style={{ background: 'var(--bg-subtle)' }}>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                <strong>Privacy Notice:</strong> Your {formData.type} will be reviewed by our pastoral team. 
                If approved, it may be shared anonymously to encourage others in their faith journey. 
                All submissions are handled with the utmost care and confidentiality.
              </p>
            </div>

            {/* Submit Button */}
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => navigate('/confessions')}
                className="btn-ghost px-6 py-3"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary px-6 py-3 disabled:opacity-50"
              >
                {loading ? 'Submitting...' : `Submit ${formData.type}`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
