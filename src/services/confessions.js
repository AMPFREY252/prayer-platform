// src/services/confessions.js
// Confessions and Testimonies Service
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, orderBy, where, serverTimestamp, onSnapshot, arrayUnion, getDoc } from 'firebase/firestore'
import { db } from './firebase'

const COLLECTION = 'confessions'

// Generate unique tracking ID
const generateTrackingId = () => {
  return 'CFN' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 5).toUpperCase()
}

// Add confession or testimony
export const addConfession = async ({ type, content, anonymous, name, contactEmail, contactPhone, userId }) => {
  const trackingId = generateTrackingId()
  
  console.log('Submitting confession:', { type, content: content.substring(0, 50) + '...', anonymous, name, trackingId })
  
  const docRef = await addDoc(collection(db, COLLECTION), {
    type, // 'confession' or 'testimony'
    content,
    anonymous,
    name: anonymous ? '' : (name || ''),
    status: 'pending', // pending, approved, rejected
    createdAt: serverTimestamp(),
    trackingId,
    contactEmail: contactEmail || null,
    contactPhone: contactPhone || null,
    userId: userId || null,
    responses: [],
    approvedAt: null,
    approvedBy: null,
    prayers: [] // Array of prayer messages
  })
  
  console.log('Confession submitted successfully:', { id: docRef.id, trackingId, status: 'pending' })
  return { id: docRef.id, trackingId }
}

// Get all confessions/testimonies (for admin)
export const getAllConfessions = async () => {
  const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'))
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

// Get approved confessions/testimonies (for users)
export const getApprovedConfessions = async () => {
  const q = query(
    collection(db, COLLECTION), 
    where('status', '==', 'approved'),
    orderBy('approvedAt', 'desc')
  )
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

// Subscribe to all confessions (admin real-time)
export const subscribeToAllConfessions = (callback) => {
  // Read all confessions (pending and approved) for admin
  const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'))
  
  return onSnapshot(q, (snapshot) => {
    const confessions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    callback(confessions)
  }, (error) => {
    console.error('Error subscribing to confessions:', error)
    callback([])
  })
}

// Subscribe to approved confessions (public real-time)
export const subscribeToApprovedConfessions = (callback) => {
  // Only read approved confessions for public
  const q = query(
    collection(db, COLLECTION), 
    where('status', '==', 'approved'),
    orderBy('approvedAt', 'desc')
  )
  
  return onSnapshot(q, (snapshot) => {
    const confessions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    callback(confessions)
  }, (error) => {
    console.error('Error subscribing to approved confessions:', error)
    callback([])
  })
}

// Update confession status
export const updateConfessionStatus = async (confessionId, status) => {
  const confessionRef = doc(db, COLLECTION, confessionId)
  const updateData = { 
    status,
    updatedAt: serverTimestamp()
  }
  
  // Add approvedAt timestamp if approving
  if (status === 'approved') {
    updateData.approvedAt = serverTimestamp()
  }
  
  await updateDoc(confessionRef, updateData)
  console.log(`Confession ${confessionId} status updated to: ${status}`)
}

// Add pastoral response to confession
export const addConfessionResponse = async (confessionId, response) => {
  const confessionRef = doc(db, COLLECTION, confessionId)
  const responseData = {
    ...response,
    createdAt: serverTimestamp()
  }
  
  await updateDoc(confessionRef, {
    responses: arrayUnion(responseData)
  })
  
  console.log(`Response added to confession ${confessionId}`)
}

// Delete confession
export const deleteConfession = async (confessionId) => {
  const confessionRef = doc(db, COLLECTION, confessionId)
  await deleteDoc(confessionRef)
  console.log(`Confession ${confessionId} deleted`)
}

// Send prayer message to confession
export const sendPrayerMessage = async (confessionId, message, fromUserId, fromUserName) => {
  const confessionRef = doc(db, COLLECTION, confessionId)
  const prayerData = {
    id: Date.now().toString(), // Simple unique ID
    message,
    fromUserId,
    fromUserName,
    sentAt: serverTimestamp()
  }
  
  await updateDoc(confessionRef, {
    prayers: arrayUnion(prayerData)
  })
  
  console.log(`Prayer sent to confession ${confessionId}`)
}

// Get single confession by ID
export const getConfessionById = async (confessionId) => {
  const confessionRef = doc(db, COLLECTION, confessionId)
  const confessionDoc = await getDoc(confessionRef)
  
  if (confessionDoc.exists()) {
    return { id: confessionDoc.id, ...confessionDoc.data() }
  } else {
    throw new Error('Confession not found')
  }
}
