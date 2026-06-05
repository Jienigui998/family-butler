import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: () => import('../views/HomePage.vue') },
    { path: '/chores', name: 'chores', component: () => import('../views/ChoresPage.vue'), children: [
      { path: 'checklist', name: 'chores-checklist', component: () => import('../views/ChoresChecklist.vue') },
      { path: 'calendar', name: 'chores-calendar', component: () => import('../views/ChoresCalendar.vue') },
      { path: 'overdue', name: 'chores-overdue', component: () => import('../views/ChoresOverdue.vue') },
    ]},
    { path: '/plans', name: 'plans', component: () => import('../views/PlanList.vue') },
    { path: '/plans/:id', name: 'plan-detail', component: () => import('../views/PlanDetail.vue') },
    { path: '/calendar', name: 'calendar', component: () => import('../views/GlobalCalendar.vue') },
    { path: '/config/dict', name: 'dict', component: () => import('../views/DictManage.vue') },
  ]
})

export default router
