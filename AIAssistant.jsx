import { useState, useRef, useEffect } from 'react'
import './AIAssistant.css'

const EXAMPLE_PROMPTS = [
  'Explain how photosynthesis works',
  'What caused World War I?',
  'Help me outline an essay on climate change',
  'Summarize the attached document',
  'Solve this math problem step by step',
]

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function AIAssistant() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [attachments, setAttachments] = useState([]) // { name, type, base64, size }
  const [dragging, setDragging] = useState(false)
  const bottomRef = useRef(null)
  const fileRef = useRef(null)
  const textareaRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  async function handleFiles(fileList) {
    const allowed = ['application/pdf', 'image/png', 'image/jpeg', 'image/gif', 'image/webp',
      'text/plain', 'text/markdown', 'text/csv']
    const newFiles = []
    for (const file of Array.from(fileList)) {
      if (!allowed.some(t => file.type === t || (t === 'text/plain' && file.name.endsWith('.txt')))) {
        alert(`Unsupported file type: ${file.name}. Use PDF, images, or text files.`)
        continue
      }
      if (file.size > 10 * 1024 * 1024) { alert(`${file.name} is too large (max 10MB).`); continue }
      const base64 = await fileToBase64(file)
      newFiles.push({ name: file.name, type: file.type, base64, size: file.size })
    }
    setAttachments(prev => [...prev, ...newFiles])
  }

  function onDrop(e) {
    e.preventDefault(); setDragging(false)
    handleFiles(e.dataTransfer.files)
  }

  function removeAttachment(i) {
    setAttachments(prev => prev.filter((_, idx) => idx !== i))
  }

  async function sendMessage() {
    const text = input.trim()
    if ((!text && attachments.length === 0) || loading) return

    const userMsg = {
      role: 'user',
      content: text,
      attachments: attachments.map(a => ({ name: a.name, type: a.type, size: a.size })),
    }
    setMessages(prev => [...prev, userMsg])
    const currentAttachments = [...attachments]
    setInput('')
    setAttachments([])
    setLoading(true)

    try {
      const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY

      // Build message history for API
      const apiMessages = []
      for (const m of [...messages, userMsg]) {
        if (m.role === 'assistant') {
          apiMessages.push({ role: 'assistant', content: m.content })
        } else {
          // user message — may have attachments on the current one
          const contentBlocks = []
          if (m === userMsg && currentAttachments.length > 0) {
            for (const att of currentAttachments) {
              if (att.type === 'application/pdf') {
                contentBlocks.push({
                  type: 'document',
                  source: { type: 'base64', media_type: 'application/pdf', data: att.base64 },
                  title: att.name,
                })
              } else if (att.type.startsWith('image/')) {
                contentBlocks.push({
                  type: 'image',
                  source: { type: 'base64', media_type: att.type, data: att.base64 },
                })
              } else {
                // plain text / csv / md — decode and send as text block
                const decoded = atob(att.base64)
                contentBlocks.push({
                  type: 'text',
                  text: `[File: ${att.name}]\n\n${decoded}`,
                })
              }
            }
          }
          if (m.content) contentBlocks.push({ type: 'text', text: m.content })
          apiMessages.push({ role: 'user', content: contentBlocks })
        }
      }

      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1500,
          system: 'You are a helpful academic assistant for students. Be clear, accurate, and educational. When given documents or files, reference them directly in your response. Format responses with markdown.',
          messages: apiMessages,
        }),
      })

      const data = await res.json()
      const reply = data.content?.[0]?.text || 'Sorry, I could not generate a response.'
      setMessages(prev => [...prev, { role: 'assistant', content: reply }])
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: '⚠️ Error connecting to AI. Check your API key in `.env`.' }])
    }
    setLoading(false)
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  function formatSize(bytes) {
    return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)}KB` : `${(bytes / 1024 / 1024).toFixed(1)}MB`
  }

  function getFileIcon(type) {
    if (type === 'application/pdf') return '📄'
    if (type.startsWith('image/')) return '🖼️'
    return '📝'
  }

  return (
    <div className="page ai-page">
      <div className="ai-main"
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        {dragging && (
          <div className="drop-overlay">
            <div className="drop-box">📎 Drop files here</div>
          </div>
        )}

        <div className="chat-header">
          <div className="chat-header-left">
            <span className="chat-header-icon">🤖</span>
            <div>
              <h2>AI Assistant</h2>
              <span className="chat-header-sub">Powered by Claude · Ask anything, attach documents</span>
            </div>
          </div>
          {messages.length > 0 && (
            <button className="clear-btn" onClick={() => setMessages([])}>🗑️ Clear</button>
          )}
        </div>

        <div className="chat-messages">
          {messages.length === 0 && (
            <div className="chat-empty">
              <div className="empty-icon">✨</div>
              <h3>Ask me anything</h3>
              <p>Type a question, upload a PDF or document, or try one of these:</p>
              <div className="example-chips">
                {EXAMPLE_PROMPTS.map(ex => (
                  <button key={ex} className="chip" onClick={() => { setInput(ex); textareaRef.current?.focus() }}>{ex}</button>
                ))}
              </div>
              <div className="upload-hint">
                <span>📎</span> Drag & drop a PDF, image, or text file — or click the attach button below
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`message ${msg.role}`}>
              <div className="msg-avatar">{msg.role === 'user' ? '👤' : '🤖'}</div>
              <div className="msg-bubble">
                {msg.attachments?.length > 0 && (
                  <div className="msg-attachments">
                    {msg.attachments.map((a, j) => (
                      <span key={j} className="msg-file-pill">
                        {getFileIcon(a.type)} {a.name} <span className="file-size">({formatSize(a.size)})</span>
                      </span>
                    ))}
                  </div>
                )}
                {msg.content && (
                  <div className="msg-text" dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }} />
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="message assistant">
              <div className="msg-avatar">🤖</div>
              <div className="msg-bubble">
                <div className="typing-dots"><span /><span /><span /></div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="chat-input-area">
          {attachments.length > 0 && (
            <div className="attachments-preview">
              {attachments.map((a, i) => (
                <div key={i} className="attach-pill">
                  {getFileIcon(a.type)}
                  <span className="attach-name">{a.name}</span>
                  <span className="attach-size">{formatSize(a.size)}</span>
                  <button className="attach-remove" onClick={() => removeAttachment(i)}>×</button>
                </div>
              ))}
            </div>
          )}
          <div className="input-row">
            <button
              className="attach-btn"
              onClick={() => fileRef.current?.click()}
              title="Attach PDF, image, or text file"
            >📎</button>
            <input
              ref={fileRef}
              type="file"
              multiple
              accept=".pdf,.png,.jpg,.jpeg,.gif,.webp,.txt,.md,.csv"
              style={{ display: 'none' }}
              onChange={e => { handleFiles(e.target.files); e.target.value = '' }}
            />
            <textarea
              ref={textareaRef}
              className="input chat-textarea"
              placeholder="Ask anything... (Enter to send, Shift+Enter for newline)"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              rows={2}
            />
            <button
              className="send-btn"
              onClick={sendMessage}
              disabled={loading || (!input.trim() && attachments.length === 0)}
            >
              {loading ? '…' : '↑'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function renderMarkdown(text) {
  return text
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/^### (.+)$/gm, '<h4>$1</h4>')
    .replace(/^## (.+)$/gm, '<h3>$1</h3>')
    .replace(/^# (.+)$/gm, '<h2>$1</h2>')
    .replace(/^\- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>[\s\S]*?<\/li>)/g, '<ul>$1</ul>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(?!<[hulo])(.+)$/gm, '<p>$1</p>')
    .replace(/<p><\/p>/g, '')
}
