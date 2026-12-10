import { describe, expect, it } from 'vitest'
import { dataFrom, errorMessage } from './api'

describe('API response utilities', () => {
  it('normalizes array and wrapped array responses', () => {
    expect(dataFrom({ data: [{ id: 1 }] })).toEqual([{ id: 1 }])
    expect(dataFrom({ data: { tickets: [{ id: 2 }] } })).toEqual([{ id: 2 }])
  })

  it('returns safe errors for authorization and network failures', () => {
    expect(errorMessage({ response: { status: 401 } })).toContain('session')
    expect(errorMessage({ response: { status: 403 } })).toContain('permission')
    expect(errorMessage({})).toContain('Cannot reach')
  })
})
