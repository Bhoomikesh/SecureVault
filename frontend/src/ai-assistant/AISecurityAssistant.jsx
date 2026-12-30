
import { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { supabase } from '../lib/supabaseClient'
import './AISecurityAssistant.css'

const welcomeMessage =
  "Hello! I'm SecureVault AI, your cybersecurity assistant.\n\nI can help you understand security scan results, DNS records, website security, secure coding, and cybersecurity concepts.\n\nWhat would you like to explore today?"

function createMessage(role, content) {
  return {
    id: crypto.randomUUID(),
    role,
    content,
    timestamp: Date.now(),
  }
}

function mapDatabaseMessage(message) {
  return {
    id: message.id,
    role: message.role,
    content: message.content,
    timestamp: new Date(message.created_at).getTime(),
  }
}

function MarkdownCodeBlock({ children }) {
  const [copied, setCopied] = useState(false)

  const codeElement = Array.isArray(children)
    ? children[0]
    : children

  const rawCode = codeElement?.props?.children ?? ''

  const code = Array.isArray(rawCode)
    ? rawCode.join('')
    : String(rawCode)

  const language =
    codeElement?.props?.className?.match(/language-(\w+)/)?.[1] ||
    'code'

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <pre className="ai-code-block">
      <div className="ai-code-header">
        <span>{language}</span>
        <button type="button" onClick={handleCopy}>
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      {children}
    </pre>
  )
}

const suggestedQuestions = [
  {
    icon: '🌐',
    title: 'Website Security',
    question: 'What are the most important security checks for a website?',
  },
  {
    icon: '🔐',
    title: 'Password Safety',
    question: 'How can I create and manage strong passwords?',
  },
  {
    icon: '🛡️',
    title: 'Cybersecurity Basics',
    question: 'Explain the top 5 cybersecurity threats beginners should know.',
  },
  {
    icon: '🔎',
    title: 'DNS Security',
    question: 'Explain SPF, DKIM and DMARC in simple terms.',
  },
]

function formatConversationDate(timestamp) {
  if (!timestamp) return ''

  const date = new Date(timestamp)

  if (Number.isNaN(date.getTime())) return ''

  const today = new Date()

  const dateDay = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  )

  const todayDay = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  )

  const difference = Math.round(
    (todayDay - dateDay) / (1000 * 60 * 60 * 24)
  )

  if (difference === 0) return 'Today'
  if (difference === 1) return 'Yesterday'

  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    ...(date.getFullYear() !== today.getFullYear()
      ? { year: 'numeric' }
      : {}),
  })
}

function AISecurityAssistant() {
  const [messages, setMessages] = useState([
    createMessage('assistant', welcomeMessage),
  ])

  const [conversations, setConversations] = useState([])
  const [selectedConversationId, setSelectedConversationId] = useState(null)
  const [user, setUser] = useState(null)

  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [historyLoading, setHistoryLoading] = useState(true)
  const [conversationLoading, setConversationLoading] = useState(false)
  const [error, setError] = useState('')
  const [historySearch, setHistorySearch] = useState('')

  const filteredConversations = conversations.filter((conversation) =>
  conversation.title
    .toLowerCase()
    .includes(historySearch.trim().toLowerCase())
)

  const messagesEndRef = useRef(null)
  const isSendingRef = useRef(false)

  // Load authenticated user and conversation history.
  useEffect(() => {
    let mounted = true

    async function initializeAssistant() {
      try {
        const { data, error: userError } =
          await supabase.auth.getUser()

        if (userError) throw userError

        if (!data.user) {
          throw new Error('Please log in to use SecureVault AI.')
        }

        if (!mounted) return

        setUser(data.user)

        const { data: conversationData, error: conversationError } =
          await supabase
            .from('ai_conversations')
            .select('id, title, created_at, updated_at')
            .eq('user_id', data.user.id)
            .order('updated_at', { ascending: false })

        if (conversationError) throw conversationError

        if (mounted) {
          setConversations(conversationData || [])
        }
      } catch (err) {
        console.error('Unable to initialize AI Assistant:', err)

        if (mounted) {
          setError(err.message || 'Unable to load conversation history.')
        }
      } finally {
        if (mounted) {
          setHistoryLoading(false)
        }
      }
    }

    initializeAssistant()

    return () => {
      mounted = false
    }
  }, [])

  // Keep the latest message visible.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    })
  }, [messages, loading])

  async function refreshConversations() {
    if (!user) return

    const { data, error: fetchError } = await supabase
      .from('ai_conversations')
      .select('id, title, created_at, updated_at')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })

    if (fetchError) throw fetchError

    setConversations(data || [])
  }

  // Start a fresh, unsaved conversation.
  function handleNewConversation() {
    if (loading || conversationLoading) return

    setSelectedConversationId(null)

    setMessages([
      createMessage('assistant', welcomeMessage),
    ])

    setInput('')
    setError('')
  }

  // Open an existing conversation.
  async function openConversation(conversationId) {
    if (
      loading ||
      conversationLoading ||
      conversationId === selectedConversationId
    ) {
      return
    }

    setConversationLoading(true)
    setError('')

    try {
      const { data, error: messagesError } = await supabase
        .from('ai_messages')
        .select('id, role, content, created_at')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true })

      if (messagesError) throw messagesError

      setMessages((data || []).map(mapDatabaseMessage))
      setSelectedConversationId(conversationId)
      setInput('')
    } catch (err) {
      console.error('Unable to open conversation:', err)
      setError(err.message || 'Unable to open this conversation.')
    } finally {
      setConversationLoading(false)
    }
  }

  // Rename a saved conversation.
  async function renameConversation(conversation) {
    if (loading || conversationLoading || !user) return

    const newTitle = window.prompt(
      'Enter a new conversation name:',
      conversation.title
    )

    if (newTitle === null) return

    const trimmedTitle = newTitle.trim()

    if (!trimmedTitle) {
      setError('Conversation name cannot be empty.')
      return
    }

    if (trimmedTitle.length > 100) {
      setError('Conversation name cannot exceed 100 characters.')
      return
    }

    try {
      setError('')

      const { error: updateError } = await supabase
        .from('ai_conversations')
        .update({ title: trimmedTitle })
        .eq('id', conversation.id)
        .eq('user_id', user.id)

      if (updateError) throw updateError

      setConversations((previous) =>
        previous.map((item) =>
          item.id === conversation.id
            ? { ...item, title: trimmedTitle }
            : item
        )
      )
    } catch (err) {
      console.error('Unable to rename conversation:', err)
      setError(err.message || 'Unable to rename conversation.')
    }
  }

  // Delete a saved conversation and its messages.
  async function deleteConversation(conversationId) {
    if (loading || conversationLoading || !user) return

    const confirmed = window.confirm(
      'Delete this conversation permanently? Its messages will also be deleted.'
    )

    if (!confirmed) return

    try {
      setError('')

      const { error: deleteError } = await supabase
        .from('ai_conversations')
        .delete()
        .eq('id', conversationId)
        .eq('user_id', user.id)

      if (deleteError) throw deleteError

      setConversations((previous) =>
        previous.filter((item) => item.id !== conversationId)
      )

      if (selectedConversationId === conversationId) {
        setSelectedConversationId(null)

        setMessages([
          createMessage(
            'assistant',
            'Conversation deleted. Start a new conversation whenever you are ready!'
          ),
        ])
      }
    } catch (err) {
      console.error('Unable to delete conversation:', err)
      setError(err.message || 'Unable to delete conversation.')
    }
  }

  async function handleSendMessage(event) {
    event.preventDefault()

    const userMessage = input.trim()

    if (
      !userMessage ||
      loading ||
      conversationLoading ||
      isSendingRef.current
    ) {
      return
    }

    if (userMessage.length > 4000) {
      setError('Your message cannot exceed 4000 characters.')
      return
    }

    if (!user) {
      setError('Please log in again to continue.')
      return
    }

    isSendingRef.current = true

    const previousMessages = messages
      .slice(-12)
      .map(({ role, content }) => ({
        role,
        content: content.slice(0, 2000),
      }))

    const userMessageObject = createMessage('user', userMessage)

    setMessages((previous) => [
      ...previous,
      userMessageObject,
    ])

    setInput('')
    setError('')
    setLoading(true)

    let conversationId = selectedConversationId

    try {
      // Create a database conversation for the first message.
      if (!conversationId) {
        const title =
          userMessage.length > 50
            ? `${userMessage.slice(0, 47)}...`
            : userMessage

        const { data: newConversation, error: createError } =
          await supabase
            .from('ai_conversations')
            .insert({
              user_id: user.id,
              title,
            })
            .select('id, title, created_at, updated_at')
            .single()

        if (createError) throw createError

        conversationId = newConversation.id

        setSelectedConversationId(conversationId)

        setConversations((previous) => [
          newConversation,
          ...previous,
        ])
      }

      // Save the user's message.
      const { error: userSaveError } = await supabase
        .from('ai_messages')
        .insert({
          conversation_id: conversationId,
          role: 'user',
          content: userMessage,
        })

      if (userSaveError) throw userSaveError

      // Request an AI response using the existing Edge Function.
      const { data, error: functionError } =
        await supabase.functions.invoke(
          'ai-security-assistant',
          {
            body: {
              message: userMessage,
              history: previousMessages,
            },
          }
        )

      if (functionError) throw functionError

      if (!data?.success || !data?.reply) {
        throw new Error(
          data?.message || 'Unable to get an AI response.'
        )
      }

      // Save the AI response.
      const { error: assistantSaveError } = await supabase
        .from('ai_messages')
        .insert({
          conversation_id: conversationId,
          role: 'assistant',
          content: data.reply,
        })

      if (assistantSaveError) {
        throw new Error(
          `AI responded, but the response could not be saved: ${assistantSaveError.message}`
        )
      }

      setMessages((previous) => [
        ...previous,
        createMessage('assistant', data.reply),
      ])

      await refreshConversations()
    } catch (err) {
      console.error('AI Assistant error:', err)

      setError(
        err.message || 'Something went wrong. Please try again.'
      )

      // Refresh history because the user message may already be saved.
      try {
        await refreshConversations()
      } catch (refreshError) {
        console.error('Unable to refresh conversations:', refreshError)
      }
    } finally {
      isSendingRef.current = false
      setLoading(false)
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleSendMessage(event)
    }
  }

  return (
    <section className="ai-assistant">
      <div className="ai-assistant-header">
        <div>
          <div className="ai-assistant-title">
            <span className="ai-assistant-icon">✦</span>
            <h2>SecureVault AI</h2>
            <span className="ai-assistant-status">
              AI Assistant
            </span>
          </div>

          <p>
            Your intelligent cybersecurity companion.
          </p>
        </div>

        <button
          type="button"
          className="ai-clear-button"
          onClick={handleNewConversation}
          disabled={loading || conversationLoading}
        >
          + New chat
        </button>
      </div>

      <div className="ai-workspace">
        {/* Conversation history sidebar */}
        <aside className="ai-history-sidebar">
          <div className="ai-history-header">
            <span>YOUR CONVERSATIONS</span>
            <span>{conversations.length}</span>
          </div>

          <input
  type="search"
  className="ai-history-search"
  placeholder="Search conversations..."
  value={historySearch}
  onChange={(event) => setHistorySearch(event.target.value)}
  aria-label="Search conversations"
/>

<button
  type="button"
  className="ai-new-chat-button"
  onClick={handleNewConversation}
  disabled={loading || conversationLoading}
>
  <span>＋</span>
  New conversation
</button>

          <div className="ai-history-list">
            {historyLoading ? (
              <p className="ai-history-empty">
                Loading conversations...
              </p>
              ) : conversations.length === 0 ? (
  <p className="ai-history-empty">
    Your saved conversations will appear here.
  </p>
) : filteredConversations.length === 0 ? (
  <p className="ai-history-empty">
    No matching conversations found.
  </p>
) : (
  filteredConversations.map((conversation) => (
                <div
                  key={conversation.id}
                  className={`ai-history-item ${
                    selectedConversationId === conversation.id
                      ? 'active'
                      : ''
                  }`}
                >
                  <button
                    type="button"
                    className="ai-history-select"
                    onClick={() =>
                      openConversation(conversation.id)
                    }
                    disabled={loading || conversationLoading}
                    title={conversation.title}
                  >
                    <span className="ai-history-icon">◷</span>

                    <div className="ai-history-title-wrapper">
  <span className="ai-history-title">
    {conversation.title}
  </span>

  <span className="ai-history-date">
    {formatConversationDate(conversation.updated_at)}
  </span>
</div>
                  </button>

                  <div className="ai-history-actions">
                    <button
                      type="button"
                      title="Rename conversation"
                      aria-label={`Rename ${conversation.title}`}
                      onClick={() =>
                        renameConversation(conversation)
                      }
                      disabled={loading || conversationLoading}
                    >
                      ✎
                    </button>

                    <button
                      type="button"
                      title="Delete conversation"
                      aria-label={`Delete ${conversation.title}`}
                      onClick={() =>
                        deleteConversation(conversation.id)
                      }
                      disabled={loading || conversationLoading}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Chat area */}
        <div className="ai-chat-container">
          <div className="ai-messages">
            {conversationLoading && (
              <div className="ai-conversation-loading">
                Loading conversation...
              </div>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={`ai-message ai-message-${message.role}`}
              >
                <div className="ai-message-avatar">
                  {message.role === 'assistant' ? '✦' : 'U'}
                </div>

                <div className="ai-message-content">
                  <span className="ai-message-sender">
                    {message.role === 'assistant'
                      ? 'SecureVault AI'
                      : 'You'}
                  </span>

                  <span className="ai-message-time">
                    {new Date(message.timestamp).toLocaleTimeString(
                      [],
                      {
                        hour: '2-digit',
                        minute: '2-digit',
                      }
                    )}
                  </span>

                  {message.role === 'assistant' ? (
                    <div className="ai-markdown">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          pre: MarkdownCodeBlock,
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <p className="ai-user-text">
                      {message.content}
                    </p>
                  )}
                </div>
              </div>
            ))}

            {messages.length === 1 &&
              !loading &&
              !conversationLoading && (
                <div className="ai-suggestions">
                  <div className="ai-suggestions-heading">
                    <span>✦</span>
                    <p>Explore what SecureVault AI can help with</p>
                  </div>

                  <div className="ai-suggestions-grid">
                    {suggestedQuestions.map((suggestion) => (
                      <button
                        key={suggestion.title}
                        type="button"
                        className="ai-suggestion-card"
                        onClick={() =>
                          setInput(suggestion.question)
                        }
                      >
                        <span className="ai-suggestion-icon">
                          {suggestion.icon}
                        </span>

                        <span className="ai-suggestion-title">
                          {suggestion.title}
                        </span>

                        <span className="ai-suggestion-question">
                          {suggestion.question}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

            {loading && (
              <div className="ai-message ai-message-assistant">
                <div className="ai-message-avatar">✦</div>

                <div className="ai-message-content">
                  <span className="ai-message-sender">
                    SecureVault AI
                  </span>

                  <div className="ai-typing">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {error && (
            <div className="ai-error-message" role="alert">
              {error}
            </div>
          )}

          <form
            className="ai-input-form"
            onSubmit={handleSendMessage}
          >
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask SecureVault AI anything about cybersecurity..."
              maxLength={4000}
              rows={2}
              disabled={loading || conversationLoading || historyLoading}
            />

            <div className="ai-input-footer">
              <span>
                {input.length}/4000 · Enter to send · Shift + Enter for a new line
              </span>

              <button
                type="submit"
                disabled={
                  !input.trim() ||
                  loading ||
                  conversationLoading ||
                  historyLoading
                }
              >
                {loading ? 'Sending...' : 'Send ↑'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="ai-assistant-disclaimer">
        AI responses may contain errors. Verify important
        security recommendations before applying them.
      </div>
    </section>
  )
}

export default AISecurityAssistant
