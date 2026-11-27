interface AuditCardsProps {
  total: number;
  porSeveridade: { alta: number; media: number; baixa: number };
}

export function AuditCards({ total, porSeveridade }: AuditCardsProps) {
  const cards = [
    { label: 'Total', value: total, color: 'var(--primary)' },
    { label: 'Alta', value: porSeveridade.alta, color: 'var(--danger)' },
    { label: 'Média', value: porSeveridade.media, color: 'var(--warning-text)' },
    { label: 'Baixa', value: porSeveridade.baixa, color: 'var(--success)' },
  ]

  const container = document.createElement('div')
  container.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:1rem;margin-bottom:1.5rem'

  cards.forEach((card) => {
    const cardEl = document.createElement('div')
    cardEl.style.cssText = `background:var(--white);padding:1rem;border-radius:var(--radius-lg);box-shadow:var(--shadow-sm);border:1px solid var(--border);text-align:center`

    const valueEl = document.createElement('div')
    valueEl.style.cssText = `font-size:2rem;font-weight:800;font-variant-numeric:tabular-nums;color:${card.color}`
    valueEl.textContent = String(card.value)
    cardEl.appendChild(valueEl)

    const labelEl = document.createElement('div')
    labelEl.style.cssText = 'font-size:0.75rem;color:var(--text-muted);text-transform:uppercase;font-weight:600'
    labelEl.textContent = card.label
    cardEl.appendChild(labelEl)

    container.appendChild(cardEl)
  })

  return container
}
