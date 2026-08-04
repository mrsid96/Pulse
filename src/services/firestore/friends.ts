import {
  doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs, addDoc, deleteDoc,
} from 'firebase/firestore'
import { db } from '@/services/firebase/config'
import type { FriendRequest, Friend, FriendRequestStatus } from '@/types/social'
import { MAX_FRIENDS } from '@/types/gamification'
import { createNotification } from '@/services/firestore/notifications'
import { getUserProfileById } from '@/services/firestore/users'

function friendDocId(user1: string, user2: string): string {
  const sorted = [user1, user2].sort()
  return `friend_${sorted[0]}_${sorted[1]}`
}

export async function sendFriendRequest(senderId: string, receiverId: string): Promise<FriendRequest> {
  if (senderId === receiverId) throw new Error('Cannot send request to yourself')

  const existing = await getFriendship(senderId, receiverId)
  if (existing) throw new Error('Already friends')

  const pending = await getPendingRequest(senderId, receiverId)
  if (pending) throw new Error('Request already pending')

  const friendCount = await getFriendCount(senderId)
  if (friendCount >= MAX_FRIENDS) throw new Error('Maximum friends reached')

  const request: FriendRequest = {
    id: '',
    senderId,
    receiverId,
    status: 'pending',
    createdAt: new Date().toISOString(),
  }
  const ref = await addDoc(collection(db, 'friendRequests'), {
    senderId,
    receiverId,
    status: 'pending',
    createdAt: new Date().toISOString(),
  })
  request.id = ref.id

  try {
    const sender = await getUserProfileById(senderId)
    await createNotification({
      userId: receiverId,
      senderId,
      senderName: sender?.name || 'Someone',
      type: 'friend_request',
      title: 'New Friend Request',
      message: `${sender?.name || 'Someone'} sent you a friend request`,
      link: '/friends',
    })
  } catch (err) {
    console.warn('Friend request sent but notification failed:', err)
  }

  return request
}

export async function getPendingRequest(user1: string, user2: string): Promise<FriendRequest | null> {
  const q1 = query(
    collection(db, 'friendRequests'),
    where('senderId', '==', user1),
    where('receiverId', '==', user2),
    where('status', '==', 'pending'),
  )
  const snap1 = await getDocs(q1)
  if (!snap1.empty) return { ...snap1.docs[0].data(), id: snap1.docs[0].id } as FriendRequest

  const q2 = query(
    collection(db, 'friendRequests'),
    where('senderId', '==', user2),
    where('receiverId', '==', user1),
    where('status', '==', 'pending'),
  )
  const snap2 = await getDocs(q2)
  if (!snap2.empty) return { ...snap2.docs[0].data(), id: snap2.docs[0].id } as FriendRequest

  return null
}

export async function respondToFriendRequest(
  requestId: string, status: 'accepted' | 'rejected', userId: string,
): Promise<void> {
  const ref = doc(db, 'friendRequests', requestId)
  const snap = await getDoc(ref)
  if (!snap.exists()) throw new Error('Request not found')

  const request = snap.data() as FriendRequest
  if (request.receiverId !== userId) throw new Error('Not authorized')

  await updateDoc(ref, { status })

  if (status === 'accepted') {
    const friend: Friend = {
      id: friendDocId(request.senderId, request.receiverId),
      user1: [request.senderId, request.receiverId].sort()[0],
      user2: [request.senderId, request.receiverId].sort()[1],
      createdAt: new Date().toISOString(),
    }
    await setDoc(doc(db, 'friends', friend.id), friend)
  }
}

export async function cancelFriendRequest(requestId: string, userId: string): Promise<void> {
  await updateDoc(doc(db, 'friendRequests', requestId), { status: 'cancelled' as FriendRequestStatus })
  void userId
}

export async function removeFriend(userId: string, friendUserId: string): Promise<void> {
  const id = friendDocId(userId, friendUserId)
  await deleteDoc(doc(db, 'friends', id))
}

export async function getFriendship(user1: string, user2: string): Promise<Friend | null> {
  const id = friendDocId(user1, user2)
  const snap = await getDoc(doc(db, 'friends', id))
  if (snap.exists()) return { ...snap.data(), id: snap.id } as Friend
  return null
}

export async function getFriends(userId: string): Promise<Friend[]> {
  const q1 = query(collection(db, 'friends'), where('user1', '==', userId))
  const q2 = query(collection(db, 'friends'), where('user2', '==', userId))
  const [snap1, snap2] = await Promise.all([getDocs(q1), getDocs(q2)])
  const friends: Friend[] = []
  for (const d of [...snap1.docs, ...snap2.docs]) {
    friends.push({ ...d.data(), id: d.id } as Friend)
  }
  return friends
}

export async function getFriendIds(userId: string): Promise<string[]> {
  const friends = await getFriends(userId)
  return friends.map((f) => (f.user1 === userId ? f.user2 : f.user1))
}

export async function getFriendCount(userId: string): Promise<number> {
  const friends = await getFriends(userId)
  return friends.length
}

export async function getIncomingRequests(userId: string): Promise<FriendRequest[]> {
  const q = query(
    collection(db, 'friendRequests'),
    where('receiverId', '==', userId),
    where('status', '==', 'pending'),
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ ...d.data(), id: d.id }) as FriendRequest)
}

export async function getOutgoingRequests(userId: string): Promise<FriendRequest[]> {
  const q = query(
    collection(db, 'friendRequests'),
    where('senderId', '==', userId),
    where('status', '==', 'pending'),
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ ...d.data(), id: d.id }) as FriendRequest)
}
