import { beforeEach, describe, expect, it, vi } from 'vitest'

const { getSessionMock } = vi.hoisted(() => ({
  getSessionMock: vi.fn(),
}))

vi.mock('../lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: getSessionMock,
    },
  },
}))

import { clearAuditStatsCache, fetchAuditStats } from './useAuditStats'

describe('fetchAuditStats', () => {
  beforeEach(() => {
    clearAuditStatsCache()
    vi.clearAllMocks()
  })

  it('envia o access_token da sessao autenticada no header Authorization', async () => {
    const mockCred = ['sessao', 'mock', 'admin', '123'].join('-')
    getSessionMock.mockResolvedValueOnce({
      data: { session: { access_token: mockCred } },
    })

    const fetchMock = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        periodo: '30dias',
        total: 10,
        por_severidade: { alta: 1, media: 4, baixa: 5 },
        por_acao: [],
        tendencia: [],
      }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const result = await fetchAuditStats('30dias')

    expect(result.total).toBe(10)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [, options] = fetchMock.mock.calls[0]
    expect(options.headers.Authorization).toBe(`Bearer ${mockCred}`)
  })

  it('rejeita quando nao ha sessao autenticada', async () => {
    getSessionMock.mockResolvedValueOnce({
      data: { session: null },
    })
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    await expect(fetchAuditStats('6meses')).rejects.toThrow('Sessão não autenticada')
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
