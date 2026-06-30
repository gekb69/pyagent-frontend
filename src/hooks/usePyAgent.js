/**
 * usePyAgent — WebSocket hook for PyAgent backend protocol
 *
 * Protocol (from UndiFineD/PyAgent backend/models.py):
 *   Client → Backend:  init | runTask | control | speechTranscript | signal
 *   Backend → Client:  initAck | taskStarted | taskDelta | taskComplete | taskError | actionRequest
 */
import { useEffect, useRef, useCallback, useState } from 'react'
import { useStore } from './useStore'

const generateId = () => Math.random().toString(36).slice(2, 11)

export function usePyAgent(backendUrl = null) {
  const wsRef = useRef(null)
  const sessionId = useRef(generateId())
  const reconnectTimer = useRef(null)
  const activeTaskRef = useRef(null)

  const {
    setWsStatus, addMessage, updateStreamingMessage,
    finalizeStreamingMessage, setTaskRunning, backendWsUrl
  } = useStore()

  const url = backendUrl || backendWsUrl || 'ws://127.0.0.1:8000/ws'

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return
    setWsStatus('connecting')

    const ws = new WebSocket(url)
    wsRef.current = ws

    ws.onopen = () => {
      setWsStatus('connected')
      // Send init message per protocol
      ws.send(JSON.stringify({
        type: 'init',
        session_id: sessionId.current,
        client_info: { ua: navigator.userAgent, app: 'NebulaOS-Frontend', ver: '1.0.0' }
      }))
    }

    ws.onmessage = (e) => {
      let msg
      try { msg = JSON.parse(e.data) } catch { return }

      switch (msg.type) {
        case 'initAck':
          console.log('✅ PyAgent connected — session:', sessionId.current)
          break

        case 'taskStarted':
          setTaskRunning(true)
          addMessage({
            id: msg.task_id,
            role: 'agent',
            content: '',
            streaming: true,
            taskId: msg.task_id,
            startedAt: msg.started_at
          })
          break

        case 'taskDelta':
          updateStreamingMessage(msg.task_id, msg.delta)
          break

        case 'taskComplete':
          finalizeStreamingMessage(msg.task_id)
          setTaskRunning(false)
          activeTaskRef.current = null
          break

        case 'taskError':
          finalizeStreamingMessage(msg.task_id, `❌ Error [${msg.code}]: ${msg.error}`)
          setTaskRunning(false)
          activeTaskRef.current = null
          break

        case 'actionRequest':
          // Handle UI actions requested by backend
          console.log('actionRequest:', msg.action, msg.params)
          break

        default:
          console.log('Unknown message type:', msg.type)
      }
    }

    ws.onerror = () => setWsStatus('error')
    ws.onclose = () => {
      setWsStatus('disconnected')
      setTaskRunning(false)
      reconnectTimer.current = setTimeout(() => connect(), 3000)
    }
  }, [url])

  const disconnect = useCallback(() => {
    clearTimeout(reconnectTimer.current)
    wsRef.current?.close()
    setWsStatus('disconnected')
  }, [])

  const runTask = useCallback((taskText, payload = {}) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return false
    const taskId = generateId()
    activeTaskRef.current = taskId
    wsRef.current.send(JSON.stringify({
      type: 'runTask',
      task_id: taskId,
      task: 'generateText',
      payload: { prompt: taskText, ...payload }
    }))
    return taskId
  }, [])

  const cancelTask = useCallback(() => {
    if (!activeTaskRef.current || !wsRef.current) return
    wsRef.current.send(JSON.stringify({
      type: 'control',
      task_id: activeTaskRef.current,
      action: 'cancel'
    }))
  }, [])

  const sendVoice = useCallback((transcript, isFinal = true) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return
    wsRef.current.send(JSON.stringify({
      type: 'speechTranscript',
      task_id: activeTaskRef.current,
      transcript,
      is_final: isFinal
    }))
  }, [])

  useEffect(() => {
    connect()
    return () => {
      clearTimeout(reconnectTimer.current)
      wsRef.current?.close()
    }
  }, [url])

  return { connect, disconnect, runTask, cancelTask, sendVoice }
}
