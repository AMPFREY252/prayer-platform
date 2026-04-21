// src/pages/ConfessionsPage.jsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { subscribeToApprovedConfessions, sendPrayerMessage } from '../services/confessions'
import { format } from 'date-fns'
import EmptyState from '../components/EmptyState'
import PrayerModal from '../components/PrayerModal'
import toast from 'react-hot-toast'

export default function ConfessionsPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [confessions, setConfessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [expandedConfession, setExpandedConfession] = useState(null)
  const [showPrayerModal, setShowPrayerModal] = useState(false)
  const [selectedConfession, setSelectedConfession] = useState(null)

  useEffect(() => {
    const unsubscribe = subscribeToApprovedConfessions((data) => {
      setConfessions(data)
      setLoading(false)
    })
    return unsubscribe
  }, [])

  const handleSendPrayer = (confession) => {
    if (!user) {
      toast.error('Please login to send a prayer')
      navigate('/user/login')
      return
    }
    setSelectedConfession(confession)
    setShowPrayerModal(true)
  }

  const handlePrayerSent = async (confessionId, message, userId, userName) => {
    try {
      await sendPrayerMessage(confessionId, message, userId, userName)
      setShowPrayerModal(false)
      setSelectedConfession(null)
      toast.success('Prayer sent successfully!')
    } catch (error) {
      toast.error('Failed to send prayer')
    }
  }

  const toggleExpanded = (id) => {
    setExpandedConfession(expandedConfession === id ? null : id)
  }

  const filteredConfessions = confessions.filter(c => 
    filter === 'all' || c.type === filter
  )

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{ borderColor: 'var(--accent)' }}></div>
          <p style={{ color: 'var(--text-muted)' }}>Loading confessions...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="font-serif text-4xl font-bold mb-4" style={{ color: 'var(--text)' }}>
            Confessions & Testimonies
          </h1>
          <p className="text-lg" style={{ color: 'var(--text-muted)' }}>
            Share your journey and support others in faith
          </p>
        </div>

        {/* Submit Button */}
        <div className="text-center mb-12">
          <button
            onClick={() => navigate('/')}
            className="btn-ghost px-6 py-3"
          >
            Back to Main Page
          </button>
          <button
            onClick={() => navigate('/confession-form')}
            className="btn-primary px-6 py-3"
          >
            Share Your Story
          </button>
          {user && (
            <button
              onClick={() => navigate('/dashboard')}
              className="btn-ghost px-6 py-3"
            >
              Back to Dashboard
            </button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="flex justify-center border-b mb-8" style={{ borderColor: 'var(--border)' }}>
          {['all', 'confession', 'testimony'].map(type => (
            <button
              key={type}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                filter === type
                  ? { borderBottomColor: 'var(--accent)', color: 'var(--accent)' }
                  : { borderBottomColor: 'transparent', color: 'var(--text-muted)' }
              }`}
              onClick={() => setFilter(type)}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)} ({confessions.filter(c => type === 'all' || c.type === type).length})
            </button>
          ))}
        </div>

        {/* Confessions List */}
        <div className="space-y-6">
          {filteredConfessions.length === 0 ? (
            <EmptyState
              icon={
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"/>
                </svg>
              }
              title="No Confessions Yet"
              description="Be the first to share your confession or testimony to encourage others."
            >
              <button
                onClick={() => navigate('/confession-form')}
                className="btn-primary"
              >
                Share Your Story
              </button>
            </EmptyState>
          ) : (
            filteredConfessions.map(confession => (
              <div key={confession.id} className="card p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className="px-2 py-1 rounded-full text-xs font-medium"
                        style={{
                          background: confession.type === 'confession' ? 'var(--accent-bg)' : 'var(--success-bg)',
                          color: confession.type === 'confession' ? 'var(--accent)' : 'var(--success)'
                        }}
                      >
                        {confession.type}
                      </span>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        ID: {confession.trackingId}
                      </span>
                    </div>
                    <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                      {confession.anonymous ? 'Anonymous' : confession.name || 'No name'}
                      {confession.approvedAt && ` - ${format(confession.approvedAt.toDate(), 'MMM d, yyyy')}`}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleExpanded(confession.id)}
                    className="btn-ghost text-xs py-1.5 px-3"
                  >
                    {expandedConfession === confession.id ? 'Show Less' : 'Read More'}
                  </button>
                </div>

                <div className="mb-4">
                  <p 
                    className={`text-sm leading-relaxed transition-all ${
                      expandedConfession === confession.id ? '' : 'line-clamp-3'
                    }`}
                    style={{ color: 'var(--text)' }}
                  >
                    {confession.content}
                  </p>
                </div>

                {expandedConfession === confession.id && confession.responses && confession.responses.length > 0 && (
                  <div className="mt-4 p-4 rounded-lg" style={{ background: 'var(--bg-subtle)' }}>
                    <p className="text-xs font-medium mb-3" style={{ color: 'var(--text)' }}>
                      Pastoral Response
                    </p>
                    <div className="space-y-3">
                      {confession.responses.map((response, index) => (
                        <div key={response.id || index} className="text-sm">
                          <p className="font-medium mb-1" style={{ color: 'var(--text)' }}>
                            {response.respondedBy}
                          </p>
                          <p className="leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                            {response.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Prayer Section */}
                <div className="mt-4 p-4 rounded-lg" style={{ background: 'var(--bg-subtle)' }}>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>
                        Prayers Sent
                      </p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {(confession.prayers || []).length} {(confession.prayers || []).length === 1 ? 'prayer has' : 'prayers have'} been sent
                      </p>
                    </div>
                    <button
                      onClick={() => handleSendPrayer(confession)}
                      className="btn-primary text-xs py-2 px-4"
                    >
                      Send Prayer
                    </button>
                  </div>

                  {/* Display Prayer Messages */}
                  {(confession.prayers || []).length > 0 && (
                    <div className="space-y-3">
                      <p className="text-xs font-medium" style={{ color: 'var(--text)' }}>
                        Community Prayers:
                      </p>
                      {(confession.prayers || []).slice().reverse().map((prayer, index) => (
                        <div key={prayer.id || index} className="p-3 rounded-lg border-l-4" style={{ 
                          background: 'var(--bg-card)', 
                          borderColor: 'var(--accent)',
                          borderStyle: 'solid'
                        }}>
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>
                                {prayer.fromUserName}
                              </p>
                              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                                {(() => {
                                  try {
                                    const date = prayer.sentAt instanceof Date ? prayer.sentAt : new Date(prayer.sentAt)
                                    if (isNaN(date.getTime())) {
                                      return 'Recently'
                                    }
                                    return format(date, 'MMM d, yyyy \'at\' h:mm a')
                                  } catch (error) {
                                    return 'Recently'
                                  }
                                })()}
                              </p>
                            </div>
                            <span className="text-xs px-2 py-1 rounded-full" style={{ 
                              background: 'var(--accent-bg)', 
                              color: 'var(--accent)' 
                            }}>
                              Prayer
                            </span>
                          </div>
                          <p className="text-sm leading-relaxed italic" style={{ color: 'var(--text-muted)' }}>
                            "{prayer.message}"
                          </p>
                        </div>
                      ))}
                      
                      {(confession.prayers || []).length > 3 && (
                        <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>
                          And {(confession.prayers || []).length - 3} more prayers...
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer CTA */}
        <div className="mt-12 text-center">
          <div className="card p-8">
            <h2 className="font-serif text-2xl font-bold mb-4" style={{ color: 'var(--text)' }}>
              Share Your Story
            </h2>
            <p className="text-lg mb-6" style={{ color: 'var(--text-muted)' }}>
              Your confession or testimony could encourage someone else on their faith journey.
            </p>
            <button
              onClick={() => navigate('/confession-form')}
              className="btn-primary px-6 py-3"
            >
              Share Your Story
            </button>
          </div>
        </div>
      </div>

      {/* Prayer Modal */}
      <PrayerModal
        isOpen={showPrayerModal}
        onClose={() => setShowPrayerModal(false)}
        confession={selectedConfession}
        user={user}
        onPrayerSent={handlePrayerSent}
      />
    </div>
  )
}
