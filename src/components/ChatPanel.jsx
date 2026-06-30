import React, { useEffect, useRef, useState, useCallback } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Send, Mic, MicOff, StopCircle, User, Bot, Zap, ChevronDown, RotateCcw, Copy, Check } from 'lucide-react'
import { useStore } from '../hooks/useStore'
import { usePyAgent } from '../hooks/usePyAgent'
import { markdownComponents } from '../utils/markdown'

// Typing cursor
function Cursor() {
  return <span className="inline-block w-[3px] h-[14px] bg-g-400 ml-0.5 align-middle animate-blink rounded-sm"/>
}

// Status badge
function WsBadge() {
  const { wsStatus } = useStore()
  const cfg = {
    connected:    { cls:'bg-g-500/10 border-g-500/20 text-g-400',    dot:'bg-g-500', label:'Connected' },
    connecting:   { cls:'bg-yellow-500/10 border-yellow-500/20 text-yellow-400', dot:'bg-yellow-500 animate-pulse', label:'Connecting' },
    disconnected: { cls:'bg-slate-700/30 border-slate-600/20 text-slate-500',    dot:'bg-slate-600', label:'Disconnected' },
    error:        { cls:'bg-red-500/10 border-red-500/20 text-red-400',           dot:'bg-red-500',   label:'Error' },
  }[wsStatus] || { cls:'', dot:'bg-slate-600', label:wsStatus }

  return (
    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium ${cfg.cls}`}>
      <div className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`}/>
      {cfg.label}
    </div>
  )
}

// Single message bubble
function Message({ msg }) {
  const [copied, setCopied] = useState(false)
  const isUser = msg.role === 'user'

  const copyMsg = () => {
    navigator.clipboard.writeText(msg.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className={`flex gap-3 animate-slide-up group ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 mt-1
        ${isUser
          ? 'bg-b-500/20 border border-b-500/30'
          : 'bg-g-500/20 border border-g-500/30'}`}>
        {isUser
          ? <User size={13} className="text-b-400"/>
          : <Bot size={13} className="text-g-400"/>}
      </div>

      {/* Bubble */}
      <div className={`flex-1 max-w-[88%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        <div className={`relative px-4 py-3 rounded-2xl
          ${isUser
            ? 'bg-b-500/15 border border-b-500/20 rounded-tr-sm text-right'
            : 'bg-white/[0.03] border border-white/[0.07] rounded-tl-sm'}`}>
          {isUser ? (
            <p className="text-sm text-slate-200">{msg.content}</p>
          ) : (
            <div className="prose prose-invert max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                {msg.content}
              </ReactMarkdown>
              {msg.streaming && <Cursor/>}
            </div>
          )}

          {/* Copy button */}
          {!msg.streaming && msg.content && (
            <button onClick={copyMsg}
              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity
                p-1 rounded-lg hover:bg-white/10 text-slate-500 hover:text-slate-300">
              {copied ? <Check size={12} className="text-g-400"/> : <Copy size={12}/>}
            </button>
          )}
        </div>

        <div className="text-xs text-slate-700 px-1 mt-1">
          {new Date(msg.ts || Date.now()).toLocaleTimeString('en', { hour:'2-digit', minute:'2-digit' })}
        </div>
      </div>
    </div>
  )
}

// Quick prompt suggestions
const SUGGESTIONS = [
  'ابحث عن أحدث ثغرات OWASP LLM Top 10',
  'اكتب Nuclei template للـ XSS',
  'فحص أمني لهذا الكود',
  'ما أفضل Bug Bounty platforms؟',
]

export default function ChatPanel() {
  const { getMessages, activeAgentId, agents, taskRunning, wsStatus, clearConversation } = useStore()
  const { runTask, cancelTask, sendVoice, connect } = usePyAgent()

  const [input, setInput] = useState('')
  const [listening, setListening] = useState(false)
  const [showScrollBtn, setShowScrollBtn] = useState(false)
  const bottomRef = useRef(null)
  const textRef = useRef(null)
  const scrollRef = useRef(null)

  const messages = getMessages()
  const agent = agents.find(a => a.id === activeAgentId)

  // Auto scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Scroll detection
  const handleScroll = () => {
    if (!scrollRef.current) return
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current
    setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 200)
  }

  const submit = useCallback(() => {
    if (!input.trim() || taskRunning) return
    const { addMessage } = useStore.getState()
    addMessage({ id: Date.now().toString(), role: 'user', content: input.trim(), ts: Date.now() })
    runTask(input.trim())
    setInput('')
    if (textRef.current) textRef.current.style.height = '46px'
  }, [input, taskRunning, runTask])

  const toggleVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return
    if (listening) { setListening(false); return }
    const rec = new SR()
    rec.lang = 'ar-IQ'
    rec.interimResults = true
    rec.onresult = (e) => {
      const t = Array.from(e.results).map(r => r[0].transcript).join('')
      setInput(t)
      if (e.results[e.results.length - 1].isFinal) sendVoice(t, true)
    }
    rec.onend = () => setListening(false)
    rec.start()
    setListening(true)
  }

  const agentColors = { green:'text-g-400', blue:'text-b-400', purple:'text-p-400' }

  return (
    <div className="flex flex-col h-full">

      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-3 border-b border-white/[0.04] bg-dark-800/40">
        <div className="flex-1 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-g-500/20 border border-g-500/30 flex items-center justify-center">
            <Bot size={16} className="text-g-400"/>
          </div>
          <div>
            <div className={`text-sm font-semibold ${agentColors[agent?.color] || 'text-slate-200'}`}>
              {agent?.name || 'PyAgent'}
            </div>
            <div className="text-xs text-slate-600 font-mono">{agent?.model}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <WsBadge/>
          {wsStatus !== 'connected' && (
            <button onClick={connect} className="btn-g text-xs py-1 px-2.5">
              Reconnect
            </button>
          )}
          <button onClick={clearConversation} className="p-1.5 rounded-lg text-slate-600 hover:text-slate-400 hover:bg-white/5 transition-colors">
            <RotateCcw size={13}/>
          </button>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-5 py-4 space-y-4 relative">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-5 animate-fade-in">
            <div className="w-14 h-14 rounded-2xl bg-g-500/15 border border-g-500/25 flex items-center justify-center glow-green">
              <Zap size={26} className="text-g-400"/>
            </div>
            <div className="text-center">
              <div className="text-base font-bold text-grad-gb">PyAgent Backend جاهز</div>
              <div className="text-xs text-slate-600 mt-1 font-mono">WebSocket ws://127.0.0.1:8000/ws</div>
            </div>
            <div className="grid grid-cols-2 gap-2 w-full max-w-sm">
              {SUGGESTIONS.map((s, i) => (
                <button key={i} onClick={() => setInput(s)}
                  className="glass-sm p-3 text-xs text-slate-500 hover:text-slate-300 text-right hover:border-white/[0.12] transition-all">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map(m => <Message key={m.id} msg={m}/>)}
        <div ref={bottomRef}/>

        {/* Scroll to bottom btn */}
        {showScrollBtn && (
          <button onClick={() => bottomRef.current?.scrollIntoView({ behavior:'smooth' })}
            className="absolute bottom-4 right-4 p-2 rounded-xl glass-sm border border-white/[0.08] text-slate-400 hover:text-slate-200 transition-all">
            <ChevronDown size={16}/>
          </button>
        )}
      </div>

      {/* Input */}
      <div className="px-5 py-4 border-t border-white/[0.04] bg-dark-800/40">
        <div className="flex gap-3 items-end">
          <div className="flex-1 relative">
            <textarea
              ref={textRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit() } }}
              disabled={taskRunning}
              placeholder={wsStatus === 'connected' ? 'أرسل أمراً أو سؤالاً... (Enter)' : 'في انتظار الاتصال بـ PyAgent...'}
              rows={1}
              className="input w-full resize-none pr-11 disabled:opacity-50"
              style={{ minHeight:'46px', maxHeight:'120px', height:'46px' }}
              onInput={e => {
                e.target.style.height = '46px'
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
              }}
            />
            <button onClick={toggleVoice}
              className={`absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg flex items-center justify-center transition-all
                ${listening ? 'text-red-400 bg-red-500/20 animate-pulse' : 'text-slate-600 hover:text-slate-400 hover:bg-white/5'}`}>
              {listening ? <MicOff size={13}/> : <Mic size={13}/>}
            </button>
          </div>

          {taskRunning ? (
            <button onClick={cancelTask}
              className="h-[46px] w-[46px] flex items-center justify-center rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30 transition-all flex-shrink-0">
              <StopCircle size={18}/>
            </button>
          ) : (
            <button onClick={submit} disabled={!input.trim() || wsStatus !== 'connected'}
              className="h-[46px] w-[46px] flex items-center justify-center rounded-xl btn-g flex-shrink-0">
              <Send size={16}/>
            </button>
          )}
        </div>
        <div className="flex items-center justify-between mt-1.5 px-1">
          <span className="text-xs text-slate-700">Shift+Enter سطر جديد</span>
          <span className="text-xs text-slate-700 font-mono">{listening ? '🎙 يستمع...' : wsStatus === 'connected' ? '⚡ Live' : '○ Offline'}</span>
        </div>
      </div>
    </div>
  )
}
