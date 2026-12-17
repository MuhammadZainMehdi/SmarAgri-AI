import { useState } from 'react'
import {
  AlertCircle,
  BookOpen,
  Loader2,
  MessageSquareText,
  Send,
  Trash2,
} from 'lucide-react'
import StatusBadge from '../components/common/StatusBadge'
import { useAppContext } from '../hooks/useAppContext'
import { chatbotService } from '../services/api'

const SAMPLE_QUESTIONS = [
  'What factors affect soil salinity?',
  'What are the fertilizer recommendations for wheat?',
  'گندم کی فصل کے لیے کھاد کب استعمال کرنی چاہیے؟',
]

function containsUrdu(text) {
  return /[\u0600-\u06FF]/.test(text || '')
}

export default function AgriculturalAssistantPage() {
  const { backendConnected, addActivity } = useAppContext()
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const submitQuestion = async (rawText) => {
    const trimmed = (rawText ?? question).trim()
    if (!trimmed || loading) return

    setError(null)
    setLoading(true)

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      isUrdu: containsUrdu(trimmed),
    }

    setMessages((prev) => [...prev, userMsg])
    if (rawText === undefined) {
      setQuestion('')
    }

    try {
      const response = await chatbotService.askQuestion(trimmed, 5)
      const data = response.data

      const assistantMsg = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: data.answer,
        sources: Array.isArray(data.sources) ? data.sources : [],
        isUrdu: containsUrdu(data.answer),
      }

      setMessages((prev) => [...prev, assistantMsg])
      addActivity({
        module: 'Agricultural Assistant',
        summary: trimmed,
      })
    } catch (err) {
      setError(
        err?.message ||
          'Unable to reach the chatbot API. Verify the FastAPI server is running.',
      )
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    submitQuestion()
  }

  return (
    <div className="space-y-6">
      {/* Top Info Bar */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-800 ring-1 ring-forest-200/70">
            <MessageSquareText className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Bilingual Agricultural RAG Chatbot
            </h2>
            <p className="text-xs text-slate-500">
              Ask questions in English or Urdu. Answers are grounded in the
              SmartAgri ChromaDB knowledge base with source citations.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <StatusBadge
            label={backendConnected ? 'RAG API Ready' : 'API Unreachable'}
            variant={backendConnected ? 'forest' : 'amber'}
          />
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMessages([])
                setError(null)
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </section>

      {/* Error Alert */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <div>
            <p className="font-medium">Request failed</p>
            <p className="mt-0.5 text-xs text-rose-700">{error}</p>
          </div>
        </div>
      )}

      {/* Chat Workspace */}
      <section className="flex flex-col rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        {/* Sample Prompts */}
        <div className="border-b border-slate-100 px-5 py-3.5">
          <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Sample Questions
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {SAMPLE_QUESTIONS.map((sample) => {
              const isSampleUrdu = containsUrdu(sample)
              return (
                <button
                  key={sample}
                  type="button"
                  disabled={loading}
                  dir={isSampleUrdu ? 'rtl' : 'ltr'}
                  onClick={() => submitQuestion(sample)}
                  className="rounded-full border border-forest-200/80 bg-forest-50/60 px-3 py-1.5 text-xs font-medium text-forest-800 transition-colors hover:bg-forest-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {sample}
                </button>
              )
            })}
          </div>
        </div>

        {/* Message Thread */}
        <div className="min-h-80 max-h-[540px] space-y-4 overflow-y-auto p-5">
          {messages.length === 0 && !loading && (
            <div className="flex min-h-64 flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-forest-50 text-forest-700 ring-1 ring-forest-200/70">
                <MessageSquareText className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-800">
                Ask an agricultural question
              </p>
              <p className="mt-1 max-w-md text-xs leading-5 text-slate-500">
                Enter a query in English or Urdu (اردو) below, or click a sample
                question above to query the RAG backend.
              </p>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                dir={msg.isUrdu ? 'rtl' : 'ltr'}
                className={`max-w-3xl rounded-2xl px-4 py-3.5 text-sm leading-6 ${
                  msg.role === 'user'
                    ? 'bg-forest-800 text-white'
                    : 'border border-slate-200/90 bg-slate-50/70 text-slate-800'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.text}</p>

                {msg.role === 'assistant' &&
                  msg.sources &&
                  msg.sources.length > 0 && (
                    <div
                      dir="ltr"
                      className="mt-3.5 border-t border-slate-200/80 pt-3"
                    >
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                        <BookOpen className="h-3.5 w-3.5 text-forest-700" />
                        <span>Sources</span>
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {msg.sources.map((src) => (
                          <span
                            key={`${msg.id}-${src.id}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700"
                          >
                            <span className="font-mono font-semibold text-forest-800">
                              [{src.id}]
                            </span>
                            <span className="max-w-xs truncate">
                              {src.document}
                            </span>
                            <span className="text-slate-400">
                              (p. {src.page})
                            </span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-medium text-slate-600">
                <Loader2 className="h-4 w-4 animate-spin text-forest-700" />
                <span>Retrieving documents &amp; generating answer...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 border-t border-slate-200/80 bg-slate-50/50 p-4 sm:flex-row"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            dir={containsUrdu(question) ? 'rtl' : 'ltr'}
            disabled={loading}
            placeholder="Ask in English or Urdu (e.g., گندم کی فصل کے لیے کھاد کب استعمال کرنی چاہیے؟)..."
            className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-600/20 disabled:bg-slate-100"
          />
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-forest-800 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-forest-900 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span>{loading ? 'Sending...' : 'Send'}</span>
          </button>
        </form>
      </section>
    </div>
  )
}
