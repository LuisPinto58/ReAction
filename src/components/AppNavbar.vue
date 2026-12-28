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
        { label: 'Hub', to: { name: 'hub' }, icon: 'house' },
        { label: 'Missions', to: { name: 'missions' }, icon: 'flag' },
        { label: 'Swaps', to: { name: 'swaps' }, icon: 'repeat' },
        { label: 'Ranking', to: { name: 'ranking' }, icon: 'trophy' },
        { label: 'Map', to: { name: 'heat-map' }, icon: 'map' },
      ]
      if (this.isUserAdmin) list.push({ label: 'Manage', to: { name: 'manage' }, icon: 'sliders' })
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
    // no telemóvel, a página ganha espaço em baixo para a barra não tapar o conteúdo
    document.body.classList.add('has-bottom-nav')
    this.startClock()
    document.addEventListener('click', this.closeOnOutsideClick)
    document.addEventListener('keydown', this.closeOnEscape)
  },
  beforeUnmount() {
    document.body.classList.remove('has-bottom-nav')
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

  <!-- Barra de baixo: só aparece no telemóvel, no lugar dos separadores do topo -->
  <nav class="bottom-nav" aria-label="App (mobile)">
    <component
      :is="tab.to ? 'RouterLink' : 'span'"
      v-for="tab in tabs"
      :key="tab.label"
      :to="tab.to"
      class="bottom-tab"
      :class="{ active: tab.label === page }"
      :aria-current="tab.label === page ? 'page' : null"
    >
      <span class="bottom-tab__icon">
        <AppIcon :name="tab.icon" :size="20" :stroke-width="1.75" />
      </span>
      <span class="bottom-tab__label">{{ tab.label }}</span>
    </component>
  </nav>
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

/* ---------- Barra de baixo (telemóvel) ---------- */
.bottom-nav {
  display: none;
}

@media (max-width: 900px) {
  .tabs {
    display: none;
  }

  .app-nav {
    padding-left: 20px;
  }

  .bottom-nav {
    position: fixed;
    left: 12px;
    right: 12px;
    bottom: calc(12px + env(safe-area-inset-bottom));
    z-index: 30;
    display: flex;
    align-items: stretch;
    justify-content: space-between;
    gap: 2px;
    padding: 6px;
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-full);
    background: var(--color-bg-page);
    box-shadow: var(--shadow-card);
  }

  .bottom-tab {
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    min-width: 0;
    min-height: 52px;
    padding: 6px 2px;
    border-radius: var(--radius-full);
    font-family: var(--font-body);
    font-weight: 500;
    font-size: 11px;
    color: var(--color-text-secondary);
    text-decoration: none;
  }

  .bottom-tab__icon {
    display: flex;
  }

  .bottom-tab__label {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* separador da página atual: verde escuro com o texto lima, como no topo */
  .bottom-tab.active {
    background: var(--color-bg-inverse);
    color: var(--color-bg-brand);
  }

  /* espaço em baixo da página, para a barra não tapar o fim do conteúdo */
  :global(body.has-bottom-nav) {
    padding-bottom: calc(92px + env(safe-area-inset-bottom));
  }
}

/* anel lima na página de perfil */
.avatar.current {
  border: 3px solid var(--color-bg-brand);
}
</style>
