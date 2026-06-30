# PyAgent NebulaOS — Frontend

واجهة احترافية لـ [UndiFineD/PyAgent](https://github.com/UndiFineD/PyAgent) backend.

## Features
- ✅ WebSocket connection to PyAgent backend (full protocol: `init → runTask → taskDelta → taskComplete`)
- ✅ Real-time streaming responses with Markdown rendering
- ✅ Voice input (Arabic + English) via Web Speech API
- ✅ MCP server management panel
- ✅ System monitor with health check (`/v1/health`)
- ✅ Glassmorphism UI — green/blue/purple palette
- ✅ Cancel running tasks (`control → cancel`)

## Quick Start

```bash
# 1. Start PyAgent backend
cd PyAgent
pip install -r backend/requirements.txt
python -m backend
# → ws://127.0.0.1:8000/ws

# 2. Run this frontend
cd pyagent-frontend
npm install
npm run dev
# → http://localhost:5173
```

## WebSocket Protocol
```
Client → init      { session_id, client_info }
Client → runTask   { task_id, task, payload.prompt }
Client → control   { task_id, action: "cancel" }
Client → speechTranscript { transcript, is_final }

Backend → initAck       { session_id }
Backend → taskStarted   { task_id, started_at }
Backend → taskDelta     { task_id, delta }
Backend → taskComplete  { task_id, result, status }
Backend → taskError     { task_id, error, code }
```

## Build
```bash
npm run build
# → dist/ folder ready for any static host
```
