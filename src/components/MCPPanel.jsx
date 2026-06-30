import React, { useState } from 'react'
import { Network, Plus, Trash2, RefreshCw, CheckCircle, XCircle, Clock, Zap } from 'lucide-react'
import { useStore } from '../hooks/useStore'

const statusCfg = {
  connected:    { dot:'bg-g-500 shadow-[0_0_6px_#10b981]', text:'text-g-400',     bg:'bg-g-500/5',  border:'border-g-500/15', label:'Connected'    },
  disconnected: { dot:'bg-red-500',                          text:'text-red-400',   bg:'bg-red-500/5',border:'border-red-500/15',label:'Disconnected' },
  pending:      { dot:'bg-yellow-500 animate-pulse',         text:'text-yellow-400',bg:'bg-yellow-500/5',border:'border-yellow-500/15',label:'Pending' },
}

export default function MCPPanel() {
  const { mcpServers } = useStore()
  const [servers, setServers] = useState(mcpServers)
  const [newUrl, setNewUrl] = useState('')
  const [testing, setTesting] = useState(null)

  const test = async (id) => {
    setTesting(id)
    await new Promise(r => setTimeout(r, 1200))
    setServers(s => s.map(x => x.id === id ? { ...x, status: Math.random() > 0.25 ? 'connected' : 'disconnected' } : x))
    setTesting(null)
  }

  const add = () => {
    if (!newUrl.trim()) return
    const name = newUrl.split('.')[0].replace(/^https?:\/\//, '')
    setServers(s => [...s, { id: Date.now(), name, url: newUrl.trim(), status: 'pending', tools: 0 }])
    setNewUrl('')
  }

  const remove = (id) => setServers(s => s.filter(x => x.id !== id))

  const connected = servers.filter(s => s.status === 'connected').length

  return (
    <div className="p-6 h-full overflow-y-auto">
      <div className="max-w-2xl mx-auto space-y-5">

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-grad-gb">MCP Servers</h2>
            <p className="text-xs text-slate-600 mt-0.5">Model Context Protocol connections</p>
          </div>
          <div className="tag-g flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-g-500"/>
            {connected}/{servers.length} online
          </div>
        </div>

        {/* PyAgent WS Config */}
        <div className="glass p-4 border border-g-500/10">
          <div className="flex items-center gap-2 mb-3">
            <Zap size={14} className="text-g-400"/>
            <span className="text-sm font-semibold text-slate-200">PyAgent Backend</span>
          </div>
          <div className="flex gap-2">
            <input
              defaultValue={useStore.getState().backendWsUrl}
              onChange={e => useStore.getState().setBackendWsUrl(e.target.value)}
              placeholder="ws://127.0.0.1:8000/ws"
              className="input flex-1 text-xs font-mono"
            />
            <button className="btn-g text-xs">Save</button>
          </div>
          <p className="text-xs text-slate-600 mt-2 font-mono">WebSocket endpoint for UndiFineD/PyAgent backend</p>
        </div>

        {/* Servers */}
        <div className="space-y-2">
          {servers.map(srv => {
            const c = statusCfg[srv.status] || statusCfg.pending
            return (
              <div key={srv.id} className={`glass p-4 flex items-center gap-4 ${c.bg} border ${c.border}`}>
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${c.dot}`}/>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-200">{srv.name}</span>
                    <span className={`tag ${c.bg} ${c.border} ${c.text} text-xs`}>{c.label}</span>
                    {srv.tools > 0 && <span className="tag-b text-xs">{srv.tools} tools</span>}
                  </div>
                  <div className="text-xs text-slate-600 font-mono truncate mt-0.5">{srv.url}</div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => test(srv.id)}
                    className={`p-1.5 rounded-lg hover:bg-white/5 text-slate-600 hover:text-slate-400 transition-all ${testing === srv.id ? 'animate-spin' : ''}`}>
                    <RefreshCw size={13}/>
                  </button>
                  <button onClick={() => remove(srv.id)}
                    className="p-1.5 rounded-lg hover:bg-red-500/10 text-slate-600 hover:text-red-400 transition-all">
                    <Trash2 size={13}/>
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        {/* Add */}
        <div className="flex gap-2">
          <input value={newUrl} onChange={e => setNewUrl(e.target.value)}
            placeholder="https://new-mcp.example.com/mcp"
            onKeyDown={e => e.key === 'Enter' && add()}
            className="input flex-1 text-xs font-mono"/>
          <button onClick={add} className="btn-g flex items-center gap-1.5 text-xs">
            <Plus size={13}/> Add
          </button>
        </div>
      </div>
    </div>
  )
}
