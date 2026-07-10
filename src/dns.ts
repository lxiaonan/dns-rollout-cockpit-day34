export type RecordType = 'A' | 'AAAA' | 'CNAME' | 'MX' | 'TXT' | 'NS'
export type ResolverResult = { resolver: string; values: string[]; ttl: number | null; status: 'match' | 'drift' | 'error'; latency: number; error?: string }

export const normalizeAnswer = (value: string) => value.trim().replace(/^"|"$/g, '').replace(/\.$/, '')

export function compareAnswers(values: string[], expected: string) {
  const targets = expected.split(',').map(normalizeAnswer).filter(Boolean)
  if (!targets.length) return values.length > 0
  return targets.every((target) => values.map(normalizeAnswer).includes(target))
}

export function buildReport(domain: string, type: RecordType, expected: string, results: ResolverResult[], lang: 'zh' | 'en') {
  const passed = results.filter((item) => item.status === 'match').length
  const heading = lang === 'zh' ? '# DNS 变更验收报告' : '# DNS rollout acceptance report'
  return `${heading}\n\n- Domain: ${domain}\n- Type: ${type}\n- Expected: ${expected || 'any answer'}\n- Passed: ${passed}/${results.length}\n- Checked: ${new Date().toISOString()}\n\n| Resolver | Status | TTL | Answer |\n|---|---|---:|---|\n${results.map((r) => `| ${r.resolver} | ${r.status} | ${r.ttl ?? '-'} | ${r.values.join('<br>') || r.error || '-'} |`).join('\n')}\n`
}
