import { defineStore } from 'pinia'
import { api } from '../api'

export interface DictItem {
  id: string
  dict_type: string
  dict_id: string
  dict_name: string
  sort_order: number
  is_enabled: number
}

export const useDictStore = defineStore('dict', {
  state: () => ({
    categories: [] as DictItem[],
    assignees: [] as DictItem[],
    allDicts: [] as DictItem[],
    dictTypes: [] as string[],
  }),
  actions: {
    async loadDicts() {
      const res = await api.get<{ data: DictItem[] }>('/dict')
      this.allDicts = res.data
      this.categories = res.data.filter(d => d.dict_type === 'task_category' && d.is_enabled)
      this.assignees = res.data.filter(d => d.dict_type === 'assignee' && d.is_enabled)
    },
    async loadDictTypes() {
      const res = await api.get<{ data: string[] }>('/dict/types')
      this.dictTypes = res.data
    },
    async createDict(item: Partial<DictItem>) {
      const res = await api.post<{ data: DictItem }>('/dict', item)
      await this.loadDicts()
      return res.data
    },
    async updateDict(id: string, item: Partial<DictItem>) {
      await api.put(`/dict/${id}`, item)
      await this.loadDicts()
    },
    async deleteDict(id: string) {
      await api.delete(`/dict/${id}`)
      await this.loadDicts()
    },
  }
})
