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

export interface PlanInstance {
  id: string
  template_id: string
  instance_date: string
  is_completed: number
  completed_at: string | null
  name: string
  description: string
  assignee: string
  assignee_name: string
  category: string
  preferred_time: string
  schedule_type: string
  is_important: number
}

export const usePlanStore = defineStore('plan', {
  state: () => ({
    plans: [] as FamilyPlan[],
    currentPlan: null as FamilyPlan | null,
    planInstances: [] as PlanInstance[],
    planInstancesTotal: 0,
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
    async loadPlanInstances(id: string, page = 1, pageSize = 50) {
      const res = await api.get<{ data: { instances: PlanInstance[], total: number, page: number, page_size: number } }>(`/plans/${id}/instances?page=${page}&page_size=${pageSize}`)
      this.planInstances = res.data.instances
      this.planInstancesTotal = res.data.total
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
