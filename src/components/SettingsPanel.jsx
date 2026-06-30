import React, { useState } from 'react'
import { Settings, Eye, EyeOff, Save, Cpu, Globe, Key, Info, ExternalLink } from 'lucide-react'
import { useStore } from '../hooks/useStore'

export default function SettingsPanel() {
  const { backendWsUrl, setBackendWsUrl, nvApiKey, setNvApiKey } = useStore()
  const [showKey, setShowKey] = useState(false)
  const [saved, setSaved] = useState(false)

  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2000) }

  return (
    <div className="p-6 h-full overflow-y-auto">
      <div className="max-w-xl mx-auto space-y-5">

        <div>
          <h2 className="text-lg font-bold text-grad-gb">Settings</h2>
          <p className="text-xs text-slate-600 mt-0.5">PyAgent NebulaOS configuration</p>
        </div>

        {/* Backend */}
        <div className="glass p-5 space-y-4 border border-g-500/10">
          <div className="flex items-center gap-2 mb-1">
            <Globe size={14} className="text-g-400"/>
            <span className="text-sm font-semibold text-slate-200">PyAgent Backend</span>
            <a href="https://github.com/UndiFineD/PyAgent" target="_blank" rel="noreferrer"
              className="ml-auto text-xs text-b-400 hover:text-b-300 flex items-center gap-1">
              GitHub <ExternalLink size={10}/>
            </a>
          </div>
          <div>
            <label className="text-xs text-slate-500 block mb-1.5">WebSocket URL</label>
            <input value={backendWsUrl} onChange={e => setBackendWsUrl(e.target.value)}
              placeholder="ws://127.0.0.1:8000/ws"
              className="input w-full text-xs font-mono"/>
          </div>
          <div className="glass-sm p-3 border border-b-500/10">
            <div className="text-xs text-slate-500 font-mono space-y-1">
              <div className="text-b-400 font-semibold mb-1.5">Quick Start:</div>
              <div className="text-slate-400">cd PyAgent</div>
              <div className="text-slate-400">pip install -r backend/requirements.txt</div>
              <div className="text-g-400">python -m backend</div>
              <div className="text-slate-600">→ Listening on ws://127.0.0.1:8000/ws</div>
            </div>
          </div>
        </div>

        {/* NVIDIA */}
        <div className="glass p-5 space-y-4 border border-p-500/10">
          <div className="flex items-center gap-2 mb-1">
            <Cpu size={14} className="text-p-400"/>
            <span className="text-sm font-semibold text-slate-200">NVIDIA NIM API</span>
          </div>
          <div>
            <label className="text-xs text-slate-500 block mb-1.5">API Key</label>
            <div className="relative">
              <input type={showKey ? 'text' : 'password'}
                value={nvApiKey} onChange={e => setNvApiKey(e.target.value)}
                placeholder="nvapi-••••••••"
                className="input w-full text-xs font-mono pr-10"/>
              <button onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400">
                {showKey ? <EyeOff size={13}/> : <Eye size={13}/>}
              </button>
            </div>
          </div>
        </div>

        {/* Models */}
        <div className="glass p-5 border border-b-500/10">
          <div className="flex items-center gap-2 mb-3">
            <Cpu size={14} className="text-b-400"/>
            <span className="text-sm font-semibold text-slate-200">Default Models</span>
          </div>
          <div className="space-y-2">
            {[
              { agent:'SecurityAgent', model:'deepseek-ai/deepseek-v4-pro' },
              { agent:'ResearchAgent', model:'moonshotai/kimi-k2.6'         },
              { agent:'CodeAgent',     model:'minimaxai/minimax-m3'          },
            ].map(item => (
              <div key={item.agent} className="flex items-center justify-between glass-sm p-3">
                <span className="text-xs text-slate-400">{item.agent}</span>
                <span className="tag-p text-xs font-mono">{item.model}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="glass-sm p-4 border border-white/[0.06]">
          <div className="flex items-start gap-2 text-xs text-slate-500">
            <Info size={13} className="flex-shrink-0 mt-0.5 text-b-400"/>
            <div>
              هذا الـ frontend مصمم للعمل مع <span className="text-b-400 font-mono">UndiFineD/PyAgent</span> backend مباشرةً عبر WebSocket.
              شغّل الـ backend محلياً ثم الـ frontend يتصل تلقائياً.
            </div>
          </div>
        </div>

        <button onClick={save}
          className={`btn-g w-full flex items-center justify-center gap-2 py-2.5 ${saved ? '!bg-g-500/30 !border-g-500/50' : ''}`}>
          <Save size={14}/>
          {saved ? '✅ Saved!' : 'Save Settings'}
        </button>
      </div>
    </div>
  )
}
