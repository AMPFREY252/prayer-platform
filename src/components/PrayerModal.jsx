// src/components/PrayerModal.jsx
import { useState } from 'react'
import toast from 'react-hot-toast'

export default function PrayerModal({ isOpen, onClose, confession, user, onPrayerSent }) {
  const [prayerMessage, setPrayerMessage] = useState('')
  const [sending, setSending] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!prayerMessage.trim()) {
      toast.error('Please write a prayer message')
      return
    }

    if (!user) {
      toast.error('Please login to send a prayer')
      return
    }

    setSending(true)
    try {
      await onPrayerSent(confession.id, prayerMessage, user.uid, user.displayName || user.email)
      toast.success('Prayer sent successfully!')
      setPrayerMessage('')
    } catch (error) {
      toast.error('Failed to send prayer')
    } finally {
      setSending(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full p-6" style={{ background: 'var(--bg-card)' }}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold" style={{ color: 'var(--text)' }}>
            Send a Prayer
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            style={{ color: 'var(--text-muted)' }}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="mb-4">
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Send a prayer of support for this {confession.type}:
          </p>
          <p className="font-medium mt-2" style={{ color: 'var(--text)' }}>
            "{confession.content.substring(0, 100)}{confession.content.length > 100 ? '...' : ''}"
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text)' }}>
              Your Prayer Message *
            </label>
            <textarea
              value={prayerMessage}
              onChange={(e) => setPrayerMessage(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              style={{ 
                background: 'var(--bg-subtle)', 
                borderColor: 'var(--border)',
                color: 'var(--text)'
              }}
              placeholder="Write your prayer message here..."
              required
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50"
              style={{ 
                borderColor: 'var(--border)',
                color: 'var(--text)'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sending}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {sending ? 'Sending...' : 'Send Prayer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
