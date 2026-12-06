import { getFirebaseStorage } from './firebase'

export async function uploadProductImage(file) {
  const [{ getDownloadURL, ref, uploadBytes }, storage] = await Promise.all([import('firebase/storage'), getFirebaseStorage()])
  if (!(file instanceof File) || !file.type.startsWith('image/')) throw new Error('Choose a valid image file.')
  const imageRef = ref(storage, `products/${crypto.randomUUID()}-${file.name}`)
  const result = await uploadBytes(imageRef, file, { contentType: file.type })
  return getDownloadURL(result.ref)
}
