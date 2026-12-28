<template>
  <section class="startups">
    <div class="startups-head">
      <h2 class="startups-title">Start-ups in the hub</h2>
      <p class="startups-column">Collaborators</p>
    </div>
    <div class="startup" v-for="startup in startupRows" :key="startup.id">
      <span class="startup-avatar">{{ startup.initials }}</span>
      <div class="startup-info">
        <p class="startup-name">{{ startup.name }}</p>
        <p class="startup-description">{{ startup.description }}</p>
      </div>
      <div class="startup-bar">
        <div class="startup-bar-fill" :style="{ width: `${(startup.count / maxCount) * 100}%` }"></div>
      </div>
      <span class="startup-count">{{ startup.count }}</span>
    </div>
  </section>
</template>

<script>
import { mapState } from 'pinia';
import { useHubStore } from '@/stores/hub';
import { useUsersStore } from '@/stores/users';
export default {
  name: 'StartupList',
  computed: {
    ...mapState(useHubStore, ['startups']),
    ...mapState(useUsersStore, ['users']),
    startupRows() {
      return this.startups.map((startup) => ({
        ...startup,
        count: this.users.filter((u) => u.role === 'user' && u.startupId === startup.id).length,
        initials:
          startup.name
            .split(/\s+/)
            .map((word) => word[0])
            .join('')
            .slice(0, 2)
            .toUpperCase(),
      }))
    },
    maxCount() {
      return Math.max(1, ...this.startupRows.map((s) => s.count))
    },
  },
}
</script>

<style scoped>
/* Cartão "Start-ups in the hub" (Figma: Hub overview) */
.startups {
  display: flex;
  flex-direction: column;
  padding: var(--spacing-lg);
  border-radius: var(--radius-lg);
  background: var(--color-bg-page);
  box-shadow: var(--shadow-card);
}

.startups-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-md);
  padding-bottom: var(--spacing-sm);
}

.startups-title {
  font-weight: 700;
  font-size: 18px;
  color: var(--color-text-primary);
}

.startups-column {
  font-weight: 500;
  font-size: 12px;
  color: var(--color-text-secondary);
}

/* ---------- Cada start-up ---------- */
.startup {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 0;
  border-top: 1px solid var(--color-border-default);
}

/* círculo com as iniciais; as cores alternam (verde escuro · lima · menta) */
.startup-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border-radius: var(--radius-full);
  background: var(--color-bg-inverse);
  font-weight: 700;
  font-size: 12px;
  color: var(--color-bg-brand);
}

.startup:nth-child(3n + 3) .startup-avatar {
  background: var(--color-bg-brand);
  color: var(--color-text-primary);
}

.startup:nth-child(3n + 4) .startup-avatar {
  background: var(--color-bg-surface-mint);
  color: var(--color-text-primary);
}

.startup-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.startup-name {
  font-weight: 600;
  font-size: 14px;
  color: var(--color-text-primary);
}

.startup-description {
  font-size: 12px;
  color: var(--color-text-secondary);
}

/* barra: a largura vem do template (:style="{ width: … }") */
.startup-bar {
  position: relative;
  width: 220px;
  height: 6px;
  flex-shrink: 0;
  overflow: hidden;
  border-radius: var(--radius-full);
  background: var(--color-bg-surface);
}

.startup-bar-fill {
  height: 100%;
  border-radius: 3px;
  background: var(--color-bg-inverse);
}

.startup-count {
  width: 40px;
  flex-shrink: 0;
  text-align: right;
  font-weight: 700;
  font-size: 14px;
  color: var(--color-text-primary);
}

@media (max-width: 600px) {
  .startup-bar {
    width: 80px;
  }
}
</style>
