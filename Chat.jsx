import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import {
  getMyConversations, createDM, createGroupChat,
  getConvoMessages, sendConvoMessage, deleteConvoMessage,
  subscribeToConvo, getAllUsers
} from '../lib/supabase'
import './Chat.css'

function timeStr(ts) {
  const d = new Date(ts)
  const now = new Date()
  const diff = (now - d) / 1000
  if (diff < 60) return 'just now'
  if (diff < 3600) return Math.floor(diff / 60) + 'm ago'
  if (d.toDateString() === now.toDateString())
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

export default function Chat() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  const [convos, setConvos] = useState([])
  const [activeConvo, setActiveConvo] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loadingConvos, setLoadingConvos] = useState(true)
  const [loadingMsgs, setLoadingMsgs] = useState(false)
  const [modal, setModal] = useState(null)
  const [allUsers, setAllUsers] = useState([])
  const [selectedUsers, setSelectedUsers] = useState([])
  const [groupName, setGroupName] = useState('')
  const [userSearch, setUserSearch] = useState('')

  const bottomRef = useRef(null)
  const inputRef = useRef(null)
  const channelRef = useRef(null)

  useEffect(() => { if (!user) navigate('/auth') }, [user])

  useEffect(() => {
    if (user) loadConvos()
  }, [user])

  useEffect(() => {
    if (!activeConvo) return
    setLoadingMsgs(true)
    getConvoMessages(activeConvo.id).then(msgs => {
      setMessages(msgs)
      setLoadingMsgs(false)
    })
    if (channelRef.current) channelRef.current.unsubscribe()
    channelRef.current = subscribeToConvo(activeConvo.id, newMsg => {
      setMessages(prev => prev.find(m => m.id === newMsg.id) ? prev : [...prev, newMsg])
    })
    return () => channelRef.current?.unsubscribe()
  }, [activeConvo?.id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function loadConvos() {
    setLoadingConvos(true)
    const data = await getMyConversations(user.id).catch(() => [])
    setConvos(data)
    setLoadingConvos(false)
  }

  async function openModal(type) {
    setModal(type)
    setSelectedUsers([])
    setGroupName('')
    setUserSearch('')
    if (!allUsers.length) {
      const users = await getAllUsers().catch(() => [])
      setAllUsers(users.filter(u => u.id !== user.id))
    }
  }

  async function startDM() {
    if (!selectedUsers.length) return
    const convo = await createDM(user.id, selectedUsers[0]).catch(() => null)
    if (!convo) return
    setModal(null)
    await loadConvos()
    setActiveConvo(convo)
  }

  async function startGroup() {
    if (!groupName.trim() || !selectedUsers.length) return
    const convo = await createGroupChat(groupName.trim(), user.id, selectedUsers).catch(() => null)
    if (!convo) return
    setModal(null)
    await loadConvos()
    setActiveConvo(convo)
  }

  async function handleSend() {
    const text = input.trim()
    if (!text || !activeConvo || !user || !profile) return
    setInput('')
    await sendConvoMessage(activeConvo.id, user.id, profile.username, text)
      .catch(() => setInput(text))
    inputRef.current?.focus()
  }

  async function handleDelete(msgId) {
    await deleteConvoMessage(msgId).catch(() => {})
    setMessages(prev => prev.filter(m => m.id !== msgId))
  }

  function convoLabel(c) {
    if (c.is_group) return c.name
    const other = c.members?.find(m => m.user_id !== user.id)
    return other?.profiles?.username || 'Unknown'
  }

  const filteredUsers = allUsers.filter(u =>
    u.username.toLowerCase().includes(userSearch.toLowerCase())
  )

  if (!user) return null

  return (
    <div className="page chat-page">
      {/* SIDEBAR */}
      <div className="chat-sidebar">
        <div className="chat-sidebar-header">
          <h2>Messages</h2>
          <div className="chat-new-btns">
            <button className="new-btn" onClick={() => openModal('dm')}>+ DM</button>
            <button className="new-btn" onClick={() => openModal('group')}>+ Group</button>
          </div>
        </div>

        <div className="chat-list">
          {loadingConvos && <p className="chat-list-empty">Loading...</p>}
          {!loadingConvos && convos.length === 0 && (
            <p className="chat-list-empty">No chats yet — start a DM or group!</p>
          )}
          {convos.map(c => (
            <button
              key={c.id}
              className={`chat-list-item ${activeConvo?.id === c.id ? 'active' : ''}`}
              onClick={() => setActiveConvo(c)}
            >
              <span className="chat-list-icon">{c.is_group ? '👥' : '💬'}</span>
              <div className="chat-list-info">
                <span className="chat-list-name">{convoLabel(c)}</span>
                {c.is_group && (
                  <span className="chat-list-sub">{c.members?.length || 0} members</span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* MAIN */}
      <div className="chat-main">
        {!activeConvo ? (
          <div className="chat-placeholder">
            <span className="chat-placeholder-icon">💬</span>
            <h3>Select a conversation</h3>
            <p>Or start a new one below.</p>
            <div style={{ display: 'flex', gap: '0.7rem', marginTop: '0.5rem' }}>
              <button className="btn btn-primary" onClick={() => openModal('dm')}>New DM</button>
              <button className="btn btn-ghost" onClick={() => openModal('group')}>New Group</button>
            </div>
          </div>
        ) : (
          <>
            <div className="chat-header">
              <span>{c => c.is_group ? '👥' : '💬'}</span>
              <div>
                <div className="chat-header-name">{convoLabel(activeConvo)}</div>
                {activeConvo.is_group && (
                  <div className="chat-header-sub">
                    {activeConvo.members?.map(m => m.profiles?.username).filter(Boolean).join(', ')}
                  </div>
                )}
              </div>
            </div>

            <div className="chat-messages">
              {loadingMsgs && <p className="chat-msgs-state">Loading messages...</p>}
              {!loadingMsgs && messages.length === 0 && (
                <p className="chat-msgs-state">No messages yet — say hello!</p>
              )}
              {messages.map(msg => {
                const isOwn = msg.user_id === user.id
                return (
                  <div key={msg.id} className={`chat-msg ${isOwn ? 'own' : ''}`}>
                    <div className="chat-msg-meta">
                      <span className="chat-msg-author">{isOwn ? 'You' : msg.username}</span>
                      <span className="chat-msg-time">{timeStr(msg.created_at)}</span>
                    </div>
                    <div className="chat-msg-row">
                      <div className="chat-msg-bubble">{msg.content}</div>
                      {isOwn && (
                        <button className="chat-msg-del" onClick={() => handleDelete(msg.id)}>×</button>
                      )}
                    </div>
                  </div>
                )
              })}
              <div ref={bottomRef} />
            </div>

            <div className="chat-input-bar">
              <input
                ref={inputRef}
                className="input chat-input"
                placeholder="Type a message..."
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
                }}
                maxLength={500}
              />
              <button
                className="btn btn-primary chat-send-btn"
                onClick={handleSend}
                disabled={!input.trim()}
              >Send</button>
            </div>
          </>
        )}
      </div>

      {/* MODAL */}
      {modal && (
        <div className="chat-modal-overlay" onClick={() => setModal(null)}>
          <div className="chat-modal" onClick={e => e.stopPropagation()}>
            <div className="chat-modal-header">
              <h3>{modal === 'dm' ? 'New Direct Message' : 'New Group Chat'}</h3>
              <button className="chat-modal-close" onClick={() => setModal(null)}>×</button>
            </div>

            {modal === 'group' && (
              <input
                className="input"
                placeholder="Group name..."
                value={groupName}
                onChange={e => setGroupName(e.target.value)}
                style={{ marginBottom: '0.8rem' }}
                autoFocus
              />
            )}

            <input
              className="input"
              placeholder="Search users..."
              value={userSearch}
              onChange={e => setUserSearch(e.target.value)}
              style={{ marginBottom: '0.6rem' }}
              autoFocus={modal === 'dm'}
            />

            <div className="chat-user-list">
              {filteredUsers.map(u => (
                <label key={u.id} className="chat-user-row">
                  <input
                    type={modal === 'dm' ? 'radio' : 'checkbox'}
                    name="user"
                    checked={selectedUsers.includes(u.id)}
                    onChange={() => {
                      if (modal === 'dm') setSelectedUsers([u.id])
                      else setSelectedUsers(prev =>
                        prev.includes(u.id) ? prev.filter(id => id !== u.id) : [...prev, u.id]
                      )
                    }}
                  />
                  <div className="chat-user-avatar-sm">{u.username[0].toUpperCase()}</div>
                  <span>{u.username}</span>
                </label>
              ))}
              {filteredUsers.length === 0 && (
                <p className="chat-user-empty">No users found</p>
              )}
            </div>

            <div className="chat-modal-footer">
              <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={modal === 'dm' ? startDM : startGroup}
                disabled={!selectedUsers.length || (modal === 'group' && !groupName.trim())}
              >
                {modal === 'dm' ? 'Open Chat' : 'Create Group'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
