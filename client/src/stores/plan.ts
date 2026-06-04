import { defineStore } from 'pinia'
import { api } from '../api'

export interface FamilyPlan {
  id: string
  name: string
  description: string
  due_date: string | null
  status: string
  task_count: number
  task_done_count: number
  tasks?: any[]
}

export const usePlanStore = defineStore('plan', {
  state: () => ({
    plans: [] as FamilyPlan[],
    currentPlan: null as FamilyPlan | null,
  }),
  actions: {
    async loadPlans() {
      const res = await api.get<{ data: FamilyPlan[] }>('/plans')
      this.plans = res.data
    },
    async loadPlanDetail(id: string) {
      const res = await api.get<{ data: FamilyPlan }>(`/plans/${id}`)
      this.currentPlan = res.data
    },
    async createPlan(plan: Partial<FamilyPlan>) {
      await api.post('/plans', plan)
      await this.loadPlans()
    },
    async updatePlan(id: string, plan: Partial<FamilyPlan>) {
      await api.put(`/plans/${id}`, plan)
      await this.loadPlans()
    },
    async deletePlan(id: string, deleteTasks = false) {
      await api.delete(`/plans/${id}?delete_tasks=${deleteTasks}`)
      await this.loadPlans()
    },
  }
})
