import { createRouter, createWebHistory } from 'vue-router'
import ChatView from '@/pages/ChatView.vue'
import AgentChatView from '@/pages/AgentChatView.vue'
import NotFound from '@/pages/NotFound.vue'

const routes = [
  {
    path: '/',
    name: 'Knowledge',
    component: ChatView,
    meta: { mode: 'knowledge', title: '知识问答' },
  },
  {
    path: '/agent',
    name: 'Agent',
    component: AgentChatView,
    meta: { mode: 'agent', title: '智能助手' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFound,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
