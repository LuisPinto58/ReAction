import { createRouter, createWebHistory } from 'vue-router'
import { useUsersStore } from '@/stores/users'
import LoginView from '@/views/LoginView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: { name: 'login' } },
    { path: '/login', name: 'login', component: LoginView, meta: { guestOnly: true } },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/views/RegisterView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: () => import('@/views/ForgotPasswordView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/hub',
      name: 'hub',
      component: () => import('@/views/HubView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/missions',
      name: 'missions',
      component: () => import('@/views/MissionsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('@/views/ProfileView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/manage',
      name: 'manage',
      component: () => import('@/views/HubSetupView.vue'),
      meta: { requiresAuth: true, requiresAdmin: true },
    },
    // rota antiga
    { path: '/hub-setup', redirect: { name: 'manage' } },
    {
      path: '/notifications',
      name: 'notifications',
      component: () => import('@/views/NotificationsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/heat-map',
      name: 'heat-map',
      component: () => import('@/views/HeatMapView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/swaps',
      name: 'swaps',
      component: () => import('@/views/SwapsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/swaps/inbox',
      name: 'swaps-inbox',
      component: () => import('@/views/SwapsInboxView.vue'),
      meta: { requiresAuth: true },
    },
    // qualquer endereço que não exista
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFoundView.vue') },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  const users = useUsersStore()

  if (to.meta.requiresAuth && !users.isUserLogged) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.meta.requiresAdmin && !users.isUserAdmin) {
    return { name: 'hub' }
  }
  if (to.meta.guestOnly && users.isUserLogged) {
    return { name: 'hub' }
  }
})

export default router
