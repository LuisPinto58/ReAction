import { createRouter, createWebHistory } from 'vue-router'
import { useUsersStore } from '@/stores/users'
import LoginView from '@/views/LoginView.vue'
import RegisterView from '@/views/RegisterView.vue'
import ForgotPasswordView from '@/views/ForgotPasswordView.vue'
import HubView from '@/views/HubView.vue'
import MissionsView from '@/views/MissionsView.vue'
import ProfileView from '@/views/ProfileView.vue'
import HubSetupView from '@/views/HubSetupView.vue'
import NotificationsView from '@/views/NotificationsView.vue'
import HeatMapView from '@/views/HeatMapView.vue'
import SwapsView from '@/views/SwapsView.vue'
import SwapsInboxView from '@/views/SwapsInboxView.vue'
import RankingView from '@/views/RankingView.vue'
import NotFoundView from '@/views/NotFoundView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: { name: 'login' } },
    { path: '/login', name: 'login', component: LoginView, meta: { guestOnly: true } },
    {
      path: '/register',
      name: 'register',
      component: RegisterView,
      meta: { guestOnly: true },
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: ForgotPasswordView,
      meta: { guestOnly: true },
    },
    {
      path: '/hub',
      name: 'hub',
      component: HubView,
      meta: { requiresAuth: true },
    },
    {
      path: '/missions',
      name: 'missions',
      component: MissionsView,
      meta: { requiresAuth: true },
    },
    {
      path: '/profile',
      name: 'profile',
      component: ProfileView,
      meta: { requiresAuth: true },
    },
    {
      path: '/manage',
      name: 'manage',
      component: HubSetupView,
      meta: { requiresAuth: true, requiresAdmin: true },
    },
    // rota antiga
    { path: '/hub-setup', redirect: { name: 'manage' } },
    {
      path: '/notifications',
      name: 'notifications',
      component: NotificationsView,
      meta: { requiresAuth: true },
    },
    {
      path: '/heat-map',
      name: 'heat-map',
      component: HeatMapView,
      meta: { requiresAuth: true },
    },
    {
      path: '/swaps',
      name: 'swaps',
      component: SwapsView,
      meta: { requiresAuth: true },
    },
    {
      path: '/swaps/inbox',
      name: 'swaps-inbox',
      component: SwapsInboxView,
      meta: { requiresAuth: true },
    },
    {
      path: '/ranking',
      name: 'ranking',
      component: RankingView,
      meta: { requiresAuth: true },
    },
    // qualquer endereço que não exista
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

// Navigation guard (M02): next() deixa passar ou redireciona
router.beforeEach((to, from, next) => {
  const users = useUsersStore()

  if (to.meta.requiresAuth && !users.isUserLogged) {
    next({ name: 'login', query: { redirect: to.fullPath } })
  } else if (to.meta.requiresAdmin && !users.isUserAdmin) {
    next({ name: 'hub' })
  } else if (to.meta.guestOnly && users.isUserLogged) {
    next({ name: 'hub' })
  } else {
    next()
  }
})

export default router
