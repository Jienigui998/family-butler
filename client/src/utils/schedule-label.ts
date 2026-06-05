const weekDayNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

export function formatScheduleLabel(type: string, configStr?: string | null): string {
  if (!configStr) {
    const map: Record<string, string> = {
      daily: '每天',
      weekly_n: '每N周',
      weekly_days: '每周几天',
      once: '一次性',
      monthly: '每月',
    }
    return map[type] || type
  }
  try {
    const cfg = JSON.parse(configStr)
    switch (type) {
      case 'daily': {
        const interval = cfg.interval || 1
        return interval === 1 ? '每天' : `每${interval}天`
      }
      case 'weekly_n': {
        const interval = cfg.interval || 2
        return `每${interval}周`
      }
      case 'weekly_days': {
        const days: number[] = cfg.days || []
        if (days.length === 0) return '每周几天'
        return `每周${days.map((d: number) => weekDayNames[d - 1] || '').join('')}`
      }
      case 'once':
        return '一次性'
      case 'monthly': {
        const day = cfg.day_of_month || 1
        return `每月${day}号`
      }
      default:
        return type
    }
  } catch {
    return type
  }
}
