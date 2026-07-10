import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Activity, Check, Clipboard, Download, Globe2, History, Languages, Play, Plus, RefreshCw, ShieldCheck, Trash2, WifiOff } from 'lucide-react'
import { buildReport, compareAnswers, type RecordType, type ResolverResult } from './dns'
import './styles.css'

type Change = { id: string; domain: string; type: RecordType; expected: string; label: string }
type Snapshot = { id: string; at: string; change: Change; results: ResolverResult[] }
const resolvers = [
  { name: 'Cloudflare', url: 'https://cloudflare-dns.com/dns-query' },
  { name: 'Google', url: 'https://dns.google/resolve' },
]
const sample: Change[] = [
  { id: 'primary', domain: 'example.com', type: 'A', expected: '', label: 'Website origin' },
  { id: 'mail', domain: 'gmail.com', type: 'MX', expected: '', label: 'Mail route' },
]
const copy = {
  zh: { title: 'DNS 变更验收台', subtitle: '查询真实解析器，在切流前发现漂移。', changes: '变更清单', add: '新增记录', run: '执行验收', running: '正在查询', domain: '域名', expected: '期望值（多个用逗号）', results: '实时解析矩阵', resolver: '解析器', answer: '当前答案', latency: '延迟', checks: '发布门禁', readiness: '本轮就绪度', snapshot: '保存快照', export: '导出报告', history: '快照历史', empty: '执行查询后显示解析结果', pass: '一致', drift: '漂移', error: '错误', any: '未设期望：有答案即通过', poll: '自动轮询', delete: '删除', intro: '输入准备发布的 DNS 记录。结果来自 Cloudflare 与 Google DoH，不经过本站服务器。' },
  en: { title: 'DNS Rollout Cockpit', subtitle: 'Query real resolvers. Catch drift before cutover.', changes: 'Change set', add: 'Add record', run: 'Run acceptance', running: 'Querying', domain: 'Domain', expected: 'Expected value (comma-separated)', results: 'Live resolution matrix', resolver: 'Resolver', answer: 'Current answer', latency: 'Latency', checks: 'Release gates', readiness: 'Run readiness', snapshot: 'Save snapshot', export: 'Export report', history: 'Snapshot history', empty: 'Run a query to see resolver results', pass: 'match', drift: 'drift', error: 'error', any: 'No expectation: any answer passes', poll: 'Auto poll', delete: 'Delete', intro: 'Enter the DNS record you plan to ship. Results come from Cloudflare and Google DoH; no site server is involved.' },
}

function App() {
  const [lang, setLang] = useState<'zh' | 'en'>('zh')
  const [changes, setChanges] = useState<Change[]>(() => JSON.parse(localStorage.getItem('dns-changes') || 'null') || sample)
  const [activeId, setActiveId] = useState(changes[0]?.id || '')
  const [results, setResults] = useState<ResolverResult[]>([])
  const [snapshots, setSnapshots] = useState<Snapshot[]>(() => JSON.parse(localStorage.getItem('dns-snapshots') || '[]'))
  const [loading, setLoading] = useState(false)
  const [polling, setPolling] = useState(false)
  const t = copy[lang]
  const active = changes.find((item) => item.id === activeId) || changes[0]
  useEffect(() => localStorage.setItem('dns-changes', JSON.stringify(changes)), [changes])
  useEffect(() => localStorage.setItem('dns-snapshots', JSON.stringify(snapshots)), [snapshots])

  const run = async () => {
    if (!active?.domain) return
    setLoading(true)
    const next = await Promise.all(resolvers.map(async (resolver): Promise<ResolverResult> => {
      const started = performance.now()
      try {
        const url = `${resolver.url}?name=${encodeURIComponent(active.domain)}&type=${active.type}`
        const response = await fetch(url, { headers: { accept: 'application/dns-json' }, signal: AbortSignal.timeout(8000) })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const data = await response.json() as { Answer?: Array<{ data: string; TTL: number }>; Comment?: string }
        const answers = data.Answer?.map((item) => item.data) || []
        return { resolver: resolver.name, values: answers, ttl: data.Answer?.[0]?.TTL ?? null, latency: Math.round(performance.now() - started), status: compareAnswers(answers, active.expected) ? 'match' : 'drift' }
      } catch (error) {
        return { resolver: resolver.name, values: [], ttl: null, latency: Math.round(performance.now() - started), status: 'error', error: error instanceof Error ? error.message : 'Query failed' }
      }
    }))
    setResults(next)
    setLoading(false)
  }
  useEffect(() => { if (!polling) return; const timer = window.setInterval(run, 15000); return () => clearInterval(timer) })
  const score = results.length ? Math.round(results.filter((r) => r.status === 'match').length / results.length * 100) : 0
  const statusLabel = { match: t.pass, drift: t.drift, error: t.error }
  const gates = useMemo(() => [
    { label: lang === 'zh' ? '至少一个解析器响应' : 'At least one resolver responds', ok: results.some((r) => r.status !== 'error') },
    { label: lang === 'zh' ? '解析器答案一致' : 'Resolvers agree', ok: results.length > 1 && new Set(results.map((r) => r.values.join('|'))).size === 1 },
    { label: active?.expected ? (lang === 'zh' ? '命中期望值' : 'Expected value reached') : t.any, ok: results.length > 0 && results.every((r) => r.status === 'match') },
  ], [results, active?.expected, lang, t.any])
  const update = (field: keyof Change, value: string) => setChanges((list) => list.map((item) => item.id === active.id ? { ...item, [field]: value } : item))
  const add = () => { const item = { id: crypto.randomUUID(), domain: '', type: 'A' as RecordType, expected: '', label: lang === 'zh' ? '新变更' : 'New change' }; setChanges((list) => [...list, item]); setActiveId(item.id); setResults([]) }
  const remove = (id: string) => { const next = changes.filter((item) => item.id !== id); setChanges(next); if (id === activeId) setActiveId(next[0]?.id || '') }
  const download = () => { if (!active) return; const blob = new Blob([buildReport(active.domain, active.type, active.expected, results, lang)], { type: 'text/markdown' }); const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `dns-${active.domain || 'report'}.md`; link.click(); URL.revokeObjectURL(link.href) }
  const save = () => active && results.length && setSnapshots((list) => [{ id: crypto.randomUUID(), at: new Date().toISOString(), change: { ...active }, results }, ...list].slice(0, 12))

  return <div className="app-shell">
    <header><div className="brand"><Globe2 size={21}/><strong>DNS//RC</strong><span>DAY 34</span></div><div className="headline"><h1>{t.title}</h1><p>{t.subtitle}</p></div><button className="icon-text" onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')} title="Language"><Languages size={16}/>{lang === 'zh' ? 'EN' : '中文'}</button></header>
    <div className="notice"><ShieldCheck size={15}/><span>{t.intro}</span></div>
    <main>
      <aside className="change-rail"><div className="section-title"><span>01 / {t.changes}</span><button className="icon" onClick={add} title={t.add}><Plus size={17}/></button></div>
        <div className="change-list">{changes.map((item, index) => <button key={item.id} onClick={() => { setActiveId(item.id); setResults([]) }} className={`change-item ${item.id === active?.id ? 'active' : ''}`}><span className="change-index">{String(index + 1).padStart(2, '0')}</span><span><b>{item.label}</b><small>{item.domain || 'domain.tld'} · {item.type}</small></span><i/></button>)}</div>
        <div className="history-title"><History size={15}/>{t.history}<span>{snapshots.length}</span></div>
        <div className="history-list">{snapshots.slice(0, 5).map((s) => <button key={s.id} onClick={() => { setChanges((list) => list.some(i => i.id === s.change.id) ? list : [s.change, ...list]); setActiveId(s.change.id); setResults(s.results) }}><b>{s.change.domain}</b><small>{new Date(s.at).toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US')}</small></button>)}</div>
      </aside>
      <section className="workspace">
        {active ? <><div className="record-editor"><div><label>{lang === 'zh' ? '变更标签' : 'Change label'}</label><input value={active.label} onChange={(e) => update('label', e.target.value)}/></div><div className="domain-field"><label>{t.domain}</label><input value={active.domain} onChange={(e) => update('domain', e.target.value.trim())} placeholder="example.com"/></div><div><label>TYPE</label><select value={active.type} onChange={(e) => update('type', e.target.value)}>{['A','AAAA','CNAME','MX','TXT','NS'].map(x => <option key={x}>{x}</option>)}</select></div><div className="expected-field"><label>{t.expected}</label><input value={active.expected} onChange={(e) => update('expected', e.target.value)} placeholder={t.any}/></div><button className="icon danger" onClick={() => remove(active.id)} title={t.delete}><Trash2 size={17}/></button></div>
          <div className="action-strip"><button className="run-button" onClick={run} disabled={loading || !active.domain}>{loading ? <RefreshCw className="spin" size={18}/> : <Play size={18}/>} {loading ? t.running : t.run}</button><label className="toggle"><input type="checkbox" checked={polling} onChange={(e) => setPolling(e.target.checked)}/><span/>{t.poll}</label><div className="pulse-line"><Activity size={15}/><span>{results.length ? `${results.length}/${resolvers.length} resolvers` : 'STANDBY'}</span></div></div>
          <div className="matrix"><div className="section-title"><span>02 / {t.results}</span><small>{new Date().toLocaleTimeString()}</small></div><div className="table-head"><span>{t.resolver}</span><span>STATUS</span><span>{t.answer}</span><span>TTL</span><span>{t.latency}</span></div>{results.length ? results.map((r) => <div className="result-row" key={r.resolver}><b>{r.resolver}</b><span className={`status ${r.status}`}>{r.status === 'match' ? <Check size={14}/> : r.status === 'error' ? <WifiOff size={14}/> : <Activity size={14}/>} {statusLabel[r.status]}</span><code title={r.values.join(', ')}>{r.values.join(', ') || r.error || '-'}</code><span>{r.ttl ?? '-'}</span><span>{r.latency}ms</span></div>) : <div className="empty-state"><div className="radar"><i/><i/><i/></div><p>{t.empty}</p></div>}</div>
        </> : <div className="empty-state"><p>{t.add}</p></div>}
      </section>
      <aside className="inspector"><div className="section-title"><span>03 / {t.checks}</span></div><div className="score"><div className="score-ring" style={{'--score': `${score * 3.6}deg`} as React.CSSProperties}><strong>{score}</strong><span>%</span></div><div><b>{t.readiness}</b><small>{score === 100 ? 'GO' : 'HOLD'}</small></div></div><div className="gates">{gates.map((gate) => <div key={gate.label} className={gate.ok ? 'ok' : ''}><span>{gate.ok ? <Check size={15}/> : '—'}</span><p>{gate.label}</p></div>)}</div><div className="inspector-actions"><button onClick={save} disabled={!results.length}><Clipboard size={16}/>{t.snapshot}</button><button onClick={download} disabled={!results.length}><Download size={16}/>{t.export}</button></div><div className="legend"><span><i className="green"/>MATCH</span><span><i className="amber"/>DRIFT</span><span><i className="red"/>ERROR</span></div></aside>
    </main>
  </div>
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>)
