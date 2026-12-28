<script>
import { mapState, mapActions } from 'pinia'
import AppIcon from './AppIcon.vue'
import NotificationsPanel from './NotificationsPanel.vue'
import { useUsersStore } from '@/stores/users'
import { useNotificationsStore } from '@/stores/notifications'

export default {
  name: 'AppNavbar',
  components: { AppIcon, NotificationsPanel },
  props: {
    page: { type: String, default: 'Hub' },
  },
  data() {
    return { showNotifications: false }
  },
  computed: {
    ...mapState(useUsersStore, ['currentUser', 'isUserAdmin']),
    ...mapState(useNotificationsStore, ['unreadCount']),

    // separadores sem rota ainda não são links
    tabs() {
      const list = [
        { label: 'Hub', to: { name: 'hub' } },
        { label: 'Missions', to: { name: 'missions' } },
        { label: 'Swaps', to: { name: 'swaps' } },
        { label: 'Ranking', to: { name: 'ranking' } },
        { label: 'Map', to: { name: 'heat-map' } },
      ]
      if (this.isUserAdmin) list.push({ label: 'Manage', to: { name: 'manage' } })
      return list
    },

    initials() {
      const name = this.currentUser?.name ?? ''
      return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join('')
    },
  },
  mounted() {
    this.startClock()
    document.addEventListener('click', this.closeOnOutsideClick)
    document.addEventListener('keydown', this.closeOnEscape)
  },
  beforeUnmount() {
    document.removeEventListener('click', this.closeOnOutsideClick)
    document.removeEventListener('keydown', this.closeOnEscape)
  },
  methods: {
    ...mapActions(useNotificationsStore, ['startClock']),

    toggleNotifications() {
      this.showNotifications = !this.showNotifications
    },
    closeOnOutsideClick(event) {
      if (this.showNotifications && !this.$refs.bellArea?.contains(event.target)) this.showNotifications = false
    },
    closeOnEscape(event) {
      if (event.key === 'Escape') this.showNotifications = false
    },
  },
}
</script>

<template>
  <header class="app-nav">
    <RouterLink :to="{ name: 'hub' }" class="logo">ReAction</RouterLink>

    <nav class="tabs" aria-label="App">
      <component
        :is="tab.to ? 'RouterLink' : 'span'"
        v-for="tab in tabs"
        :key="tab.label"
        :to="tab.to"
        class="tab"
        :class="{ active: tab.label === page }"
      >
        {{ tab.label }}
      </component>
    </nav>

    <div class="actions">
      <div ref="bellArea" class="bell-area">
        <button
          type="button"
          class="bell"
          :aria-label="unreadCount ? `Notifications (${unreadCount} unread)` : 'Notifications'"
          :aria-expanded="showNotifications"
          @click="toggleNotifications"
        >
          <AppIcon name="bell" :size="18" :stroke-width="1.75" />
          <span v-if="unreadCount" class="dot" />
        </button>
        <NotificationsPanel v-if="showNotifications" @close="showNotifications = false" />
      </div>
      <RouterLink
        :to="{ name: 'profile' }"
        class="avatar"
        :class="{ current: page === 'Profile' }"
        :aria-label="`Profile (${currentUser?.name})`"
      >
        {{ initials }}
      </RouterLink>
    </div>
  </header>
</template>

<style scoped>
.app-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  max-width: 1376px;
  height: 56px;
  padding: 8px 8px 8px 24px;
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-full);
  background: var(--color-bg-page);
  backdrop-filter: blur(12px);
  /* por cima da página, para o painel do sino não ficar escondido */
  position: relative;
  z-index: 20;
}

.logo {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 20px;
  color: var(--color-text-primary);
}

.tabs {
  display: flex;
  align-items: center;
  gap: 4px;
}

.tab {
  padding: 10px 16px;
  border-radius: var(--radius-full);
  font-family: var(--font-body);
  font-weight: 500;
  font-size: 14px;
  color: var(--color-text-secondary);
}

.tab.active {
  background: var(--color-bg-inverse);
  color: var(--color-bg-brand);
}

.actions {
  display: flex;
  gap: 8px;
}

.bell-area {
  position: relative;
}

.bell,
.avatar {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 999px;
  cursor: pointer;
}

.bell {
  border: 1px solid var(--color-border-default);
  background: var(--color-bg-page);
  color: var(--color-text-primary);
}

.dot {
  position: absolute;
  top: 9px;
  right: 10px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-text-critical);
}

.avatar {
  border: 0;
  text-decoration: none;
  background: var(--color-bg-inverse);
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 13px;
  color: var(--color-bg-brand);
}

@media (max-width: 900px) {
  .tabs {
    display: none;
  }
}

/* anel lima na página de perfil */
.avatar.current {
  border: 3px solid var(--color-bg-brand);
}
</style>
