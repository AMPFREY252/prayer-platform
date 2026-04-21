// src/pages/AdminConfessionsPage.jsx
import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { subscribeToAllConfessions, updateConfessionStatus, addConfessionResponse, deleteConfession } from '../services/confessions'
import ResponseManager from '../components/ResponseManager'
import toast from 'react-hot-toast'

export default function AdminConfessionsPage() {
  const [confessions, setConfessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [selectedConfession, setSelectedConfession] = useState(null)
  const [showResponseModal, setShowResponseModal] = useState(false)

  useEffect(() => {
    const unsubscribe = subscribeToAllConfessions((data) => {
      setConfessions(data)
      setLoading(false)
    })

    return unsubscribe
  }, [])

  const filteredConfessions = confessions.filter(confession => {
    if (filter === 'all') return true
    return confession.status === filter
  })

  const handleStatusUpdate = async (confessionId, newStatus) => {
    try {
      await updateConfessionStatus(confessionId, newStatus)
      toast.success(`Confession ${newStatus} successfully`)
    } catch (error) {
      toast.error('Failed to update status')
      console.error('Error updating confession status:', error)
    }
  }

  const handleAddResponse = async (confessionId, response) => {
    try {
      await addConfessionResponse(confessionId, response)
      toast.success('Response added successfully')
      setShowResponseModal(false)
      setSelectedConfession(null)
    } catch (error) {
      toast.error('Failed to add response')
      console.error('Error adding response:', error)
    }
  }

  const handleDelete = async (confessionId) => {
    if (!confirm('Are you sure you want to delete this confession? This action cannot be undone.')) {
      return
    }

    try {
      await deleteConfession(confessionId)
      toast.success('Confession deleted successfully')
    } catch (error) {
      toast.error('Failed to delete confession')
      console.error('Error deleting confession:', error)
    }
  }

  const openResponseModal = (confession) => {
    setSelectedConfession(confession)
    setShowResponseModal(true)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-4" style={{ color: 'var(--text)' }}>
          Confessions & Testimonies Management
        </h1>
        
        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6">
          {['all', 'pending', 'approved', 'rejected'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)} 
              ({confessions.filter(c => status === 'all' || c.status === status).length})
            </button>
          ))}
        </div>
      </div>

      {/* Confessions List */}
      <div className="space-y-4">
        {filteredConfessions.length === 0 ? (
          <div className="text-center py-12">
            <p style={{ color: 'var(--text-muted)' }}>
              No {filter === 'all' ? '' : filter} confessions found
            </p>
          </div>
        ) : (
          filteredConfessions.map(confession => (
            <div key={confession.id} className="card p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        confession.type === 'confession'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {confession.type}
                    </span>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        confession.status === 'approved'
                          ? 'bg-green-100 text-green-800'
                          : confession.status === 'rejected'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {confession.status}
                    </span>
                    <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
                      ID: {confession.trackingId}
                    </span>
                  </div>
                  
                  <p className="text-sm mb-2" style={{ color: 'var(--text-muted)' }}>
                    {confession.anonymous ? 'Anonymous' : confession.name || 'No name'}
                    {confession.createdAt && ` - ${format(confession.createdAt.toDate(), 'MMM d, yyyy')}`}
                  </p>
                </div>
                
                <div className="flex gap-2">
                  {confession.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleStatusUpdate(confession.id, 'approved')}
                        className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(confession.id, 'rejected')}
                        className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {confession.status === 'approved' && (
                    <button
                      onClick={() => handleStatusUpdate(confession.id, 'pending')}
                      className="px-3 py-1 bg-yellow-600 text-white text-sm rounded hover:bg-yellow-700"
                    >
                      Unapprove
                    </button>
                  )}
                  <button
                    onClick={() => openResponseModal(confession)}
                    className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                  >
                    Add Response
                  </button>
                  <button
                    onClick={() => handleDelete(confession.id)}
                    className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="mb-4">
                <p style={{ color: 'var(--text)' }}>{confession.content}</p>
              </div>

              {/* Contact Info */}
              {(confession.contactEmail || confession.contactPhone) && (
                <div className="text-sm mb-4 p-3 rounded-lg" style={{ background: 'var(--bg-subtle)' }}>
                  <p className="font-medium mb-1" style={{ color: 'var(--text)' }}>Contact Information:</p>
                  {confession.contactEmail && <p style={{ color: 'var(--text-muted)' }}>Email: {confession.contactEmail}</p>}
                  {confession.contactPhone && <p style={{ color: 'var(--text-muted)' }}>Phone: {confession.contactPhone}</p>}
                </div>
              )}

              {/* Existing Responses */}
              {confession.responses && confession.responses.length > 0 && (
                <div className="mt-4 p-3 rounded-lg" style={{ background: 'var(--bg-subtle)' }}>
                  <p className="font-medium mb-2" style={{ color: 'var(--text)' }}>Pastoral Responses:</p>
                  <div className="space-y-2">
                    {confession.responses.map((response, index) => (
                      <div key={response.id || index} className="text-sm">
                        <p className="font-medium" style={{ color: 'var(--text)' }}>
                          {response.respondedBy}
                        </p>
                        <p style={{ color: 'var(--text-muted)' }}>{response.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Response Modal */}
      {showResponseModal && selectedConfession && (
        <ResponseManager
          confession={selectedConfession}
          onClose={() => {
            setShowResponseModal(false)
            setSelectedConfession(null)
          }}
          onSubmit={handleAddResponse}
        />
      )}
    </div>
  )
}
