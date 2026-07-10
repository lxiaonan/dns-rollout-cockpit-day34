import { describe, expect, it } from 'vitest'
import { compareAnswers, normalizeAnswer } from './dns'

describe('DNS answer normalization', () => {
  it('normalizes quoted TXT and trailing dots', () => expect(normalizeAnswer('"hello."')).toBe('hello'))
  it('compares comma-separated expected answers', () => expect(compareAnswers(['1.1.1.1', '8.8.8.8'], '8.8.8.8, 1.1.1.1')).toBe(true))
})
