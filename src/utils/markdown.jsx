import React, { useState } from 'react'
import { Copy, Check, Terminal } from 'lucide-react'

function CodeBlock({ children, className }) {
  const [copied, setCopied] = useState(false)
  const lang = (className || '').replace('language-', '') || 'code'
  const code = String(children).replace(/\n$/, '')

  const copy = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="my-3 rounded-xl overflow-hidden border border-white/[0.08]">
      <div className="flex items-center justify-between px-4 py-2 bg-dark-700/60 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <Terminal size={12} className="text-b-400"/>
          <span className="text-xs font-mono text-slate-500">{lang}</span>
        </div>
        <button onClick={copy} className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition-colors">
          {copied ? <Check size={12} className="text-g-400"/> : <Copy size={12}/>}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto bg-dark-900/70">
        <code className="text-xs font-mono text-slate-300 leading-relaxed">{code}</code>
      </pre>
    </div>
  )
}

export const markdownComponents = {
  code: ({ node, inline, className, children, ...props }) => {
    if (inline) {
      return <code className="px-1.5 py-0.5 rounded bg-white/[0.07] text-g-400 text-xs font-mono">{children}</code>
    }
    return <CodeBlock className={className}>{children}</CodeBlock>
  },
  h1: ({ children }) => <h1 className="text-xl font-bold text-grad-gb mt-4 mb-2">{children}</h1>,
  h2: ({ children }) => <h2 className="text-base font-bold text-g-400 mt-3 mb-1.5">{children}</h2>,
  h3: ({ children }) => <h3 className="text-sm font-semibold text-b-400 mt-2 mb-1">{children}</h3>,
  p:  ({ children }) => <p className="text-sm text-slate-300 leading-relaxed mb-2">{children}</p>,
  li: ({ children }) => <li className="text-sm text-slate-300 leading-relaxed pl-1 mb-0.5 before:content-['▸'] before:mr-2 before:text-g-500 before:text-xs list-none">{children}</li>,
  ul: ({ children }) => <ul className="space-y-0.5 mb-2">{children}</ul>,
  ol: ({ children }) => <ol className="space-y-0.5 mb-2 list-decimal list-inside [&_li:before]:hidden [&_li]:text-slate-300 [&_li]:text-sm">{children}</ol>,
  strong: ({ children }) => <strong className="font-semibold text-slate-200">{children}</strong>,
  em: ({ children }) => <em className="italic text-slate-400">{children}</em>,
  blockquote: ({ children }) => <blockquote className="pl-4 border-l-2 border-g-500/40 text-slate-400 italic my-2">{children}</blockquote>,
  a: ({ href, children }) => <a href={href} target="_blank" rel="noreferrer" className="text-b-400 hover:text-b-300 underline underline-offset-2">{children}</a>,
  table: ({ children }) => <div className="overflow-x-auto my-2"><table className="text-xs border-collapse w-full">{children}</table></div>,
  th: ({ children }) => <th className="px-3 py-2 text-left text-slate-400 font-semibold border border-white/[0.08] bg-white/[0.03]">{children}</th>,
  td: ({ children }) => <td className="px-3 py-2 text-slate-300 border border-white/[0.06]">{children}</td>,
  hr: () => <hr className="border-white/[0.06] my-3"/>,
}
