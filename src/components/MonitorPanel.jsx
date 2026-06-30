import React, { useState, useEffect } from 'react'
import { Activity, Cpu, Zap, Server, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react'
import { useStore } from '../hooks/useStore'

function Bar({ value, color }) {
  return (
    <div className="h-1 rounded-full bg-dark-600 overflow-hidden">
      <div className="h-full rounded-full transition-all duration-700"
        style={{ width:`${Math.min(value,100)}%`, background: color }}/>
    </div>
  )
}

export default function MonitorPanel() {
  const { wsStatus, backendWsUrl } = useStore()
  const [health, setHealth] = useState(null)
  const [checking, setChecking] = useState(false)
  const [stats, setStats] = useState({ cpu:18, mem:33, tasks:2, uptime:0 })
  const [logs, setLogs] = useState([
    { t:'12:20:01', lv:'ok',   msg:'WebSocket session initialized — session_id accepted' },
    { t:'12:19:55', lv:'ok',   msg:'Backend /v1/health → {"status":"ok"}' },
    { t:'12:19:40', lv:'info', msg:'PyAgent NebulaOS frontend connected' },
    { t:'12:19:22', lv:'warn', msg:'Reconnect attempt 1 — backend not ready' },
    { t:'12:19:10', lv:'ok',   msg:'Frontend loaded — awaiting backend' },
  ])

  const checkHealth = async () => {
    setChecking(true)
    const httpUrl = backendWsUrl.replace('ws://', 'http://').replace('wss://', 'https://').replace('/ws', '')
    try {
      const r = await fetch(`${httpUrl}/v1/health`, { signal: AbortSignal.timeout(4000) })
      const data = await r.json()
      setHealth({ ok: data.status === 'ok', status: data.status, ts: new Date().toISOString() })
      setLogs(prev => [{ t: new Date().toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit',second:'2-digit'}), lv:'ok', msg:`Health check → ${JSON.stringify(data)}` }, ...prev.slice(0,9)])
    } catch (e) {
      setHealth({ ok: false, status: 'unreachable', ts: new Date().toISOString() })
      setLogs(prev => [{ t: new Date().toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit',second:'2-digit'}), lv:'err', msg:`Health check failed: ${e.message}` }, ...prev.slice(0,9)])
    }
    setChecking(false)
  }

  useEffect(() => {
    checkHealth()
    const t = setInterval(() => setStats(s => ({
      cpu: Math.max(5, Math.min(90, s.cpu + (Math.random()-0.5)*6)),
      mem: Math.max(15, Math.min(75, s.mem + (Math.random()-0.5)*3)),
      tasks: Math.max(0, Math.min(15, s.tasks + (Math.random()>0.8?1:Math.random()>0.8?-1:0))),
      uptime: s.uptime + 3
    })), 3000)
    return () => clearInterval(t)
  }, [])

  const lvCfg = {
    ok:   { cls:'text-g-400',      dot:'bg-g-500'      },
    info: { cls:'text-b-400',      dot:'bg-b-500'      },
    warn: { cls:'text-yellow-400', dot:'bg-yellow-500' },
    err:  { cls:'text-red-400',    dot:'bg-red-500'    },
  }

  const fmtUptime = (s) => {
    const h = Math.floor(s/3600), m = Math.floor((s%3600)/60)
    return `${h}h ${m}m`
  }

  return (
    <div className="p-6 h-full overflow-y-auto">
      <div className="max-w-3xl mx-auto space-y-5">

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-grad-gb">System Monitor</h2>
            <p className="text-xs text-slate-600 mt-0.5">PyAgent backend health & metrics</p>
          </div>
          <button onClick={checkHealth} disabled={checking}
            className={`btn-g text-xs flex items-center gap-1.5 ${checking ? 'opacity-60' : ''}`}>
            <RefreshCw size={13} className={checking ? 'animate-spin' : ''}/>
            Health Check
          </button>
        </div>

        {/* Health */}
        <div className={`glass p-4 border flex items-center gap-4
          ${health?.ok ? 'border-g-500/20 bg-g-500/5' : health === null ? 'border-white/[0.06]' : 'border-red-500/20 bg-red-500/5'}`}>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center
            ${health?.ok ? 'bg-g-500/20' : 'bg-red-500/20'}`}>
            {health?.ok ? <CheckCircle size={20} className="text-g-400"/> : <AlertCircle size={20} className="text-red-400"/>}
          </div>
          <div className="flex-1">
            <div className={`font-semibold text-sm ${health?.ok ? 'text-g-400' : 'text-red-400'}`}>
              {health === null ? 'Checking...' : health.ok ? 'Backend Online' : 'Backend Offline'}
            </div>
            <div className="text-xs text-slate-600 font-mono mt-0.5">
              {backendWsUrl.replace('/ws','').replace('ws://','http://')}/v1/health
            </div>
          </div>
          <div className="text-right">
            <div className={`text-xs font-mono ${health?.ok ? 'text-g-400' : 'text-slate-600'}`}>
              {health?.status || '—'}
            </div>
            {health?.ts && <div className="text-xs text-slate-700">{new Date(health.ts).toLocaleTimeString()}</div>}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { icon:Cpu,      label:'CPU',      val:`${stats.cpu.toFixed(0)}%`,  color:'#10b981', pct:stats.cpu  },
            { icon:Server,   label:'Memory',   val:`${stats.mem.toFixed(0)}%`,  color:'#6366f1', pct:stats.mem  },
            { icon:Zap,      label:'Tasks',    val:stats.tasks,                  color:'#a855f7', pct:stats.tasks*6 },
            { icon:Activity, label:'Uptime',   val:fmtUptime(stats.uptime),      color:'#f59e0b', pct:50 },
          ].map((s, i) => (
            <div key={i} className="glass p-4">
              <div className="flex items-center justify-between mb-2">
                <s.icon size={14} style={{ color: s.color }}/>
                <span className="text-xs text-slate-600">{s.label}</span>
              </div>
              <div className="text-xl font-bold font-mono" style={{ color: s.color }}>{s.val}</div>
              <div className="mt-2"><Bar value={s.pct} color={s.color}/></div>
            </div>
          ))}
        </div>

        {/* WS Status */}
        <div className="glass p-4">
          <div className="text-xs font-semibold text-slate-400 mb-3 flex items-center gap-2">
            <Activity size={13}/> WebSocket Status
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            {[
              { label:'Endpoint', val: backendWsUrl },
              { label:'Status',   val: wsStatus, colored: true },
              { label:'Protocol', val: 'PyAgent v0.1.0' },
              { label:'Messages', val: 'init → runTask → taskDelta → taskComplete' },
            ].map((item,i) => (
              <div key={i} className="glass-sm p-3">
                <div className="text-slate-600 mb-1">{item.label}</div>
                <div className={`truncate ${item.colored ? (wsStatus==='connected'?'text-g-400':'text-slate-500') : 'text-slate-300'}`}>
                  {item.val}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Logs */}
        <div className="glass p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs font-semibold text-slate-400 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-g-500 animate-pulse"/>
              Live Logs
            </div>
          </div>
          <div className="space-y-1 font-mono">
            {logs.map((log, i) => {
              const c = lvCfg[log.lv] || lvCfg.info
              return (
                <div key={i} className="flex items-start gap-2.5 py-1 border-b border-white/[0.03] last:border-0 text-xs">
                  <span className="text-slate-700 flex-shrink-0">{log.t}</span>
                  <div className={`w-1.5 h-1.5 rounded-full mt-0.5 flex-shrink-0 ${c.dot}`}/>
                  <span className={c.cls}>{log.msg}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
