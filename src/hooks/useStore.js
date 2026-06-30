import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const DEFAULT_WS = 'ws://127.0.0.1:8000/ws'

export const useStore = create(
  persist(
    (set, get) => ({
      // Connection
      wsStatus: 'disconnected',  // connecting | connected | disconnected | error
      backendWsUrl: DEFAULT_WS,
      setWsStatus: (s) => set({ wsStatus: s }),
      setBackendWsUrl: (u) => set({ backendWsUrl: u }),

      // Conversations — keyed by agentId
      conversations: {},
      activeConvId: 'default',

      getMessages: () => {
        const { conversations, activeConvId } = get()
        return conversations[activeConvId] || []
      },

      addMessage: (msg) => set(state => {
        const id = state.activeConvId
        const prev = state.conversations[id] || []
        return { conversations: { ...state.conversations, [id]: [...prev, msg] } }
      }),

      updateStreamingMessage: (taskId, delta) => set(state => {
        const id = state.activeConvId
        const msgs = (state.conversations[id] || []).map(m =>
          m.taskId === taskId && m.streaming
            ? { ...m, content: m.content + delta }
            : m
        )
        return { conversations: { ...state.conversations, [id]: msgs } }
      }),

      finalizeStreamingMessage: (taskId, overrideContent = null) => set(state => {
        const id = state.activeConvId
        const msgs = (state.conversations[id] || []).map(m =>
          m.taskId === taskId
            ? { ...m, streaming: false, content: overrideContent ?? m.content }
            : m
        )
        return { conversations: { ...state.conversations, [id]: msgs } }
      }),

      clearConversation: () => set(state => ({
        conversations: { ...state.conversations, [state.activeConvId]: [] }
      })),

      // Task state
      taskRunning: false,
      setTaskRunning: (v) => set({ taskRunning: v }),

      // Agents list
      agents: [
        { id:'security', name:'SecurityAgent', model:'deepseek-ai/deepseek-v4-pro',  color:'green',  icon:'shield',  desc:'أمن معلومات وBug Bounty' },
        { id:'research', name:'ResearchAgent', model:'moonshotai/kimi-k2.6',          color:'blue',   icon:'search',  desc:'بحث وتحليل عميق' },
        { id:'code',     name:'CodeAgent',     model:'minimaxai/minimax-m3',           color:'purple', icon:'code2',   desc:'كتابة وتحليل الكود' },
      ],
      activeAgentId: 'security',
      setActiveAgent: (id) => set({ activeAgentId: id, activeConvId: id }),

      // Settings
      nvApiKey: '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',
      setNvApiKey: (k) => set({ nvApiKey: k }),

      // MCP Servers
      mcpServers: [
        { id:1, name:'Supabase',  url:'mcp.supabase.com',    status:'connected',    tools:20 },
        { id:2, name:'Context7',  url:'mcp.context7.com',    status:'connected',    tools:8  },
        { id:3, name:'Exa',       url:'mcp.exa.ai',          status:'connected',    tools:5  },
        { id:4, name:'Senzing',   url:'mcp.senzing.com',     status:'connected',    tools:12 },
        { id:5, name:'Phone MCP', url:'phone-mcp.workers.dev', status:'pending',    tools:3  },
      ],

      // Theme
      theme: 'dark',
    }),
    {
      name: 'pyagent-store',
      partialize: (s) => ({
        backendWsUrl: s.backendWsUrl,
        activeAgentId: s.activeAgentId,
        activeConvId: s.activeConvId,
        conversations: s.conversations,
        nvApiKey: s.nvApiKey,
        mcpServers: s.mcpServers,
      })
    }
  )
)
