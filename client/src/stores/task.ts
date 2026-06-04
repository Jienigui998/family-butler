import { defineStore } from 'pinia'
import { api } from '../api'

export interface TaskTemplate {
  id: string
  name: string
  description: string
  assignee: string
  category: string
  is_important: number
  plan_id: string | null
  schedule_type: string
  schedule_config: string
  start_date: string
  end_date: string | null
  preferred_time: string
  is_active: number
}

export interface DailyInstance {
  id: string
  template_id: string
  instance_date: string
  is_completed: number
  completed_at: string | null
  skipped: number
  name: string
  description: string
  assignee: string
  category: string
  preferred_time: string
  schedule_type: string
  is_important: number
  plan_id: string | null
}

export const useTaskStore = defineStore('task', {
  state: () => ({
    templates: [] as TaskTemplate[],
    instances: [] as DailyInstance[],
    todaySummary: { tasks: [] as DailyInstance[], total: 0, done: 0 },
    importantItems: [] as any[],
    calendarData: [] as DailyInstance[],
  }),
  actions: {
    async loadTodaySummary() {
      const res = await api.get<{ data: { tasks: DailyInstance[], total: number, done: number } }>('/tasks/today-summary')
      this.todaySummary = res.data
    },
    async loadImportant() {
      const res = await api.get<{ data: any[] }>('/tasks/important')
      this.importantItems = res.data
    },
    async loadInstances(startDate: string, endDate: string) {
      const res = await api.get<{ data: DailyInstance[] }>(`/tasks/instances?start_date=${startDate}&end_date=${endDate}`)
      this.instances = res.data
    },
    async loadInstancesPage(page: number, pageSize = 10) {
      const res = await api.get<{ data: DailyInstance[], start_date: string, end_date: string }>(`/tasks/instances?page=${page}&page_size=${pageSize}`)
      this.instances = res.data
      return { startDate: res.start_date, endDate: res.end_date }
    },
    async loadTemplates() {
      const res = await api.get<{ data: TaskTemplate[] }>('/tasks/templates')
      this.templates = res.data
    },
    async loadCalendar(year: number, month: number, assignee?: string) {
      let url = `/tasks/calendar?year=${year}&month=${month}`
      if (assignee) url += `&assignee=${assignee}`
      const res = await api.get<{ data: DailyInstance[] }>(url)
      this.calendarData = res.data
    },
    async createTemplate(tpl: Partial<TaskTemplate>) {
      await api.post('/tasks/templates', tpl)
    },
    async updateTemplate(id: string, tpl: Partial<TaskTemplate>) {
      await api.put(`/tasks/templates/${id}`, tpl)
    },
    async deleteTemplate(id: string, keepHistory = true) {
      await api.delete(`/tasks/templates/${id}?keep_history=${keepHistory}`)
    },
    async toggleInstance(id: string) {
      await api.patch(`/tasks/instances/${id}/toggle`)
    },
  }
})
