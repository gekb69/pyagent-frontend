import React, { useState } from 'react'
import Sidebar from './components/Sidebar'
import ChatPanel from './components/ChatPanel'
import MCPPanel from './components/MCPPanel'
import MonitorPanel from './components/MonitorPanel'
import SettingsPanel from './components/SettingsPanel'

// Ambient background glows
function BG() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      <div className="absolute -top-32 -left-32 w-[600px] h-[600px] bg-g-500/[0.03] rounded-full blur-[120px]"/>
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-b-500/[0.03] rounded-full blur-[100px]"/>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-p-500/[0.02] rounded-full blur-[80px]"/>
    </div>
  )
}

export default function App() {
  const [view, setView] = useState('chat')

  const panels = {
    chat:     <ChatPanel/>,
    mcp:      <MCPPanel/>,
    monitor:  <MonitorPanel/>,
    settings: <SettingsPanel/>,
  }

  return (
    <div className="flex h-screen overflow-hidden bg-dark-900 relative">
      <BG/>
      <Sidebar view={view} setView={setView}/>
      <main className="flex-1 overflow-hidden relative">
        {panels[view] || <ChatPanel/>}
      </main>
    </div>
  )
}
