<script>
// Figma: componente "Navbar" · Variant=App (navbar da aplicação). `page` define o separador ativo.
import AppIcon from './AppIcon.vue'
import { useUsersStore } from '@/stores/users'

// Só os separadores com rota já criada são links; os restantes ficam prontos para quando existirem.
function getTabs(isAdmin) {
  const list = [
    { label: 'Hub', to: { name: 'hub' } },
    { label: 'Missions', to: { name: 'missions' } },
    { label: 'Swaps', to: { name: 'swaps' } },
    { label: 'Ranking' },
    { label: 'Map', to: { name: 'heat-map' } },
  ]
  if (isAdmin) list.push({ label: 'Manage', to: { name: 'hub-setup' } })
  return list
}

function getInitials(name) {
  return (name ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

export default {
  name: 'AppNavbar',
  components: {
    AppIcon,
  },
  props: {
    page: { type: String, default: 'Hub' },
  },
  data() {
    const users = useUsersStore()

    return {
      users,
      tabs: getTabs(users.isUserAdmin),
      initials: getInitials(users.currentUser?.name),
    }
  },
  watch: {
    'users.isUserAdmin'(isAdmin) {
      this.tabs = getTabs(isAdmin)
    },
    'users.currentUser.name'(name) {
      this.initials = getInitials(name)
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
      <button type="button" class="bell" aria-label="Notifications">
        <AppIcon name="bell" :size="18" :stroke-width="1.75" />
        <span class="dot" />
      </button>
      <!-- O avatar abre o perfil (o Log out está no cartão do perfil, como no Figma) -->
      <RouterLink
        :to="{ name: 'profile' }"
        class="avatar"
        :class="{ current: page === 'Profile' }"
        :aria-label="`Profile (${users.currentUser?.name})`"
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

/* No perfil, o avatar tem um anel lima (Figma: Navbar · Profile) */
.avatar.current {
  border: 3px solid var(--color-bg-brand);
}
</style>
