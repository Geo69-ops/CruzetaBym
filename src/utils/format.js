const fmt = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })

// 280000 -> "$280.000"
export const formatCOP = (n) => fmt.format(Math.round(Number(n) || 0)).replace(/\s/g, '')

export const stripAccents = (s = '') => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '')
