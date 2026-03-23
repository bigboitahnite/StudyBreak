import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export async function signUp(email, password, username) {
  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) throw error
  if (data.user) {
    await supabase.from('profiles').insert({
      id: data.user.id, username, created_at: new Date().toISOString(),
    })
  }
  return data
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function getProfile(userId) {
  const { data, error } = await supabase
    .from('profiles').select('*').eq('id', userId).single()
  if (error) throw error
  return data
}

export async function saveGameScore(userId, gameId, score) {
  const { error } = await supabase.from('scores').upsert({
    user_id: userId, game_id: gameId, score,
    played_at: new Date().toISOString(),
  }, { onConflict: 'user_id,game_id' })
  if (error) throw error
}

// ── FAVORITES ────────────────────────────────────────────────────
export async function getFavorites(userId) {
  const { data, error } = await supabase
    .from('favorites').select('game_id').eq('user_id', userId)
  if (error) throw error
  return data.map(r => r.game_id)
}

export async function addFavorite(userId, gameId) {
  const { error } = await supabase.from('favorites')
    .insert({ user_id: userId, game_id: gameId })
  if (error) throw error
}

export async function removeFavorite(userId, gameId) {
  const { error } = await supabase.from('favorites')
    .delete().eq('user_id', userId).eq('game_id', gameId)
  if (error) throw error
}

// ── CHAT ─────────────────────────────────────────────────────────
export async function getMessages(room = 'general', limit = 60) {
  const { data, error } = await supabase
    .from('messages').select('*')
    .eq('room', room)
    .order('created_at', { ascending: true })
    .limit(limit)
  if (error) throw error
  return data
}

export async function sendMessage(userId, username, content, room = 'general') {
  const { error } = await supabase.from('messages')
    .insert({ user_id: userId, username, content, room })
  if (error) throw error
}

export async function deleteMessage(messageId) {
  const { error } = await supabase.from('messages').delete().eq('id', messageId)
  if (error) throw error
}

export function subscribeToMessages(room = 'general', callback) {
  return supabase.channel(`room:${room}`)
    .on('postgres_changes', {
      event: 'INSERT', schema: 'public', table: 'messages',
      filter: `room=eq.${room}`
    }, payload => callback(payload.new))
    .subscribe()
}

// ── CONVERSATIONS (DMs + GROUP CHATS) ────────────────────────────

export async function getAllUsers() {
  const { data, error } = await supabase
    .from('profiles').select('id, username').order('username')
  if (error) throw error
  return data
}

export async function getMyConversations(userId) {
  // Get all conversation IDs the user is part of
  const { data: memberRows, error: mErr } = await supabase
    .from('conversation_members').select('conversation_id').eq('user_id', userId)
  if (mErr) throw mErr
  if (!memberRows.length) return []

  const ids = memberRows.map(r => r.conversation_id)

  const { data: convos, error: cErr } = await supabase
    .from('conversations').select('*').in('id', ids).order('created_at', { ascending: false })
  if (cErr) throw cErr

  // For each conversation, get members
  const { data: allMembers, error: amErr } = await supabase
    .from('conversation_members')
    .select('conversation_id, user_id, profiles(username)')
    .in('conversation_id', ids)
  if (amErr) throw amErr

  return convos.map(c => ({
    ...c,
    members: allMembers.filter(m => m.conversation_id === c.id)
  }))
}

export async function createDM(myId, otherUserId) {
  // Check if DM already exists between these two
  const { data: myConvos } = await supabase
    .from('conversation_members').select('conversation_id').eq('user_id', myId)
  const { data: theirConvos } = await supabase
    .from('conversation_members').select('conversation_id').eq('user_id', otherUserId)

  if (myConvos && theirConvos) {
    const myIds = myConvos.map(r => r.conversation_id)
    const theirIds = theirConvos.map(r => r.conversation_id)
    const shared = myIds.filter(id => theirIds.includes(id))

    if (shared.length) {
      const { data: existing } = await supabase
        .from('conversations').select('*').in('id', shared).eq('is_group', false)
      if (existing?.length) return existing[0]
    }
  }

  // Create new DM
  const { data: convo, error } = await supabase
    .from('conversations').insert({ is_group: false, created_by: myId }).select().single()
  if (error) throw error

  await supabase.from('conversation_members').insert([
    { conversation_id: convo.id, user_id: myId },
    { conversation_id: convo.id, user_id: otherUserId },
  ])
  return convo
}

export async function createGroupChat(name, creatorId, memberIds) {
  const { data: convo, error } = await supabase
    .from('conversations').insert({ name, is_group: true, created_by: creatorId }).select().single()
  if (error) throw error

  const all = [...new Set([creatorId, ...memberIds])]
  await supabase.from('conversation_members').insert(
    all.map(uid => ({ conversation_id: convo.id, user_id: uid }))
  )
  return convo
}

export async function getConvoMessages(conversationId, limit = 80) {
  const { data, error } = await supabase
    .from('messages').select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })
    .limit(limit)
  if (error) throw error
  return data
}

export async function sendConvoMessage(conversationId, userId, username, content) {
  const { error } = await supabase.from('messages')
    .insert({ conversation_id: conversationId, user_id: userId, username, content })
  if (error) throw error
}

export async function deleteConvoMessage(messageId) {
  const { error } = await supabase.from('messages').delete().eq('id', messageId)
  if (error) throw error
}

export function subscribeToConvo(conversationId, callback) {
  return supabase.channel(`convo:${conversationId}`)
    .on('postgres_changes', {
      event: 'INSERT', schema: 'public', table: 'messages',
      filter: `conversation_id=eq.${conversationId}`
    }, payload => callback(payload.new))
    .subscribe()
}
