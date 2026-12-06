import { getFirebaseFirestore } from './firebase'

export async function createCustomerOrder(userId, order) {
  const [{ addDoc, collection, serverTimestamp }, firestore] = await Promise.all([import('firebase/firestore'), getFirebaseFirestore()])
  if (!userId) throw new Error('Sign in before saving an order to Firestore.')
  return addDoc(collection(firestore, 'orders'), { ...order, userId, createdAt: serverTimestamp() })
}

export async function getCustomerOrders(userId) {
  const [{ collection, getDocs, query, where }, firestore] = await Promise.all([import('firebase/firestore'), getFirebaseFirestore()])
  if (!userId) throw new Error('Sign in before requesting customer orders.')
  const result = await getDocs(query(collection(firestore, 'orders'), where('userId', '==', userId)))
  return result.docs.map((document) => ({ id: document.id, ...document.data() }))
}
