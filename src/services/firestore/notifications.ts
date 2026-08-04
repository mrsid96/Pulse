import {
  collection, query, where, getDocs, addDoc, updateDoc, doc, orderBy, limit,
} from 'firebase/firestore'
import { db } from '@/services/firebase/config'

export type NotificationType = 'friend_request' | 'challenge_invite' | 'achievement' | 'leaderboard'

export interface AppNotification {
  id: string
  userId: string
  senderId: string
  senderName: string
  type: NotificationType
  title: string
  message: string
  link?: string
  read: boolean
  createdAt: string
}

export async function createNotification(
  data: Omit<AppNotification, 'id' | 'read' | 'createdAt'>,
): Promise<void> {
  await addDoc(collection(db, 'notifications'), {
    ...data,
    read: false,
    createdAt: new Date().toISOString(),
  })
}

export async function getNotifications(userId: string, max = 50): Promise<AppNotification[]> {
  const q = query(
    collection(db, 'notifications'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(max),
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ ...d.data(), id: d.id }) as AppNotification)
}

export async function getUnreadCount(userId: string): Promise<number> {
  const q = query(
    collection(db, 'notifications'),
    where('userId', '==', userId),
    where('read', '==', false),
  )
  const snap = await getDocs(q)
  return snap.size
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  await updateDoc(doc(db, 'notifications', notificationId), { read: true })
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  const q = query(
    collection(db, 'notifications'),
    where('userId', '==', userId),
    where('read', '==', false),
  )
  const snap = await getDocs(q)
  await Promise.all(snap.docs.map((d) => updateDoc(d.ref, { read: true })))
}
