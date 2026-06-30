import React from 'react'
import { Shield, Search, Code2, MessageSquare, Network, Activity, Settings, Zap, ChevronRight, Bot } from 'lucide-react'
import { useStore } from '../hooks/useStore'

const iconMap = { shield: Shield, search: Search, code2: Code2, bot: Bot }

const colorConfig = {
  green:  { dot:'bg-g-500',  text:'text-g-400',  bg:'bg-g-500/10',  border:'border-g-500/20',  glow:'0 0 12px #10b98120' },
  blue:   { dot:'bg-b-500',  text:'text-b-400',  bg:'bg-b-500/10',  border:'border-b-500/20',  glow:'0 0 12px #6366f120' },
  purple: { dot:'bg-p-500',  text:'text-p-400',  bg:'bg-p-500/10',  border:'border-p-500/20',  glow:'0 0 12px #a855f720' },
}

const navItems = [
  { id:'chat',     icon:MessageSquare, label:'Chat' },
  { id:'mcp',      icon:Network,       label:'MCP Tools' },
  { id:'monitor',  icon:Activity,      label:'Monitor' },
  { id:'settings', icon:Settings,      label:'Settings' },
]

export default function Sidebar({ view, setView }) {
  const { agents, activeAgentId, setActiveAgent, wsStatus } = useStore()

  const statusDot = {
    connected:    'bg-g-500 shadow-[0_0_6px_#10b981]',
    connecting:   'bg-yellow-500 animate-pulse',
    disconnected: 'bg-slate-600',
    error:        'bg-red-500',
  }[wsStatus] || 'bg-slate-600'

  return (
    <div className="w-56 h-full flex flex-col border-r border-white/[0.04] bg-dark-800/60 backdrop-blur-xl">

      {/* Logo */}
      <div className="p-4 border-b border-white/[0.04]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-g-500/20 border border-g-500/30 flex items-center justify-center glow-green">
            <Zap size={16} className="text-g-400"/>
          </div>
          <div>
            <div className="text-sm font-bold text-grad-gb leading-none">PyAgent</div>
            <div className="text-xs text-slate-600 mt-0.5 flex items-center gap-1.5">
              <div className={`w-1.5 h-1.5 rounded-full ${statusDot}`}/>
              <span className="capitalize">{wsStatus}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Agents */}
      <div className="p-3 border-b border-white/[0.04]">
        <div className="text-xs text-slate-600 uppercase tracking-wider px-2 mb-2 font-semibold">Agents</div>
        {agents.map(agent => {
          const c = colorConfig[agent.color]
          const Icon = iconMap[agent.icon] || Bot
          const active = activeAgentId === agent.id
          return (
            <button key={agent.id}
              onClick={() => { setActiveAgent(agent.id); setView('chat') }}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl mb-1 transition-all duration-200 text-left
                ${active
                  ? `${c.bg} border ${c.border}`
                  : 'hover:bg-white/[0.03] border border-transparent'}`}
              style={active ? { boxShadow: c.glow } : {}}>
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0
                ${active ? c.bg : 'bg-white/[0.04]'}`}>
                <Icon size={14} className={active ? c.text : 'text-slate-500'}/>
              </div>
              <div className="flex-1 min-w-0">
                <div className={`text-xs font-medium leading-none truncate ${active ? c.text : 'text-slate-400'}`}>
                  {agent.name}
                </div>
                <div className="text-xs text-slate-600 mt-0.5 truncate">{agent.desc}</div>
              </div>
              {active && <ChevronRight size={12} className={c.text}/>}
            </button>
          )
        })}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5">
        {navItems.map(item => (
          <button key={item.id} onClick={() => setView(item.id)}
            className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-sm transition-all duration-200
              ${view === item.id
                ? 'bg-white/[0.05] border border-white/[0.08] text-slate-200'
                : 'text-slate-500 hover:text-slate-300 hover:bg-white/[0.03] border border-transparent'}`}>
            <item.icon size={14}/>
            <span className="text-xs">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-white/[0.04]">
        <div className="text-xs text-slate-600 text-center font-mono">NebulaOS v1.0.0</div>
        <div className="text-xs text-slate-700 text-center mt-0.5">UndiFineD/PyAgent</div>
      </div>
    </div>
  )
}
