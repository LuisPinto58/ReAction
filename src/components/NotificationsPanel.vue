<script>
import { mapState, mapActions } from 'pinia'
import { useNotificationsStore } from '@/stores/notifications'
import NotificationItem from './NotificationItem.vue'
import ReMascot from './ReMascot.vue'
import AppIcon from './AppIcon.vue'

export default {
  name: 'NotificationsPanel',
  components: { NotificationItem, ReMascot, AppIcon },
  emits: ['close'],
  computed: {
    ...mapState(useNotificationsStore, ['list', 'unreadCount']),
    latest() {
      return this.list.slice(0, 5)
    },
  },
  methods: {
    ...mapActions(useNotificationsStore, ['markRead', 'markAllRead']),

    open(notification) {
      this.markRead(notification.id)
      if (this.$router.hasRoute(notification.to.name)) this.$router.push(notification.to)
      this.$emit('close')
    },

    seeAll() {
      this.$router.push({ name: 'notifications' })
      this.$emit('close')
    },
  },
}
</script>

<template>
  <section class="panel" role="dialog" aria-label="Notifications">
    <header class="header">
      <div class="heading">
        <ReMascot :size="26" />
        <h2>Notifications</h2>
        <span v-if="unreadCount" class="count">{{ unreadCount }}</span>
      </div>
      <div class="header-actions">
        <button v-if="unreadCount" type="button" class="link" @click="markAllRead">Mark all as read</button>
        <button type="button" class="close" aria-label="Close" @click="$emit('close')">
          <AppIcon name="x" :size="14" :stroke-width="2.25" />
        </button>
      </div>
    </header>

    <NotificationItem v-for="n in latest" :key="n.id" :notification="n" @open="open" />
    <p v-if="!latest.length" class="empty">You’re all caught up.</p>

    <button type="button" class="see-all" @click="seeAll">See all notifications</button>
  </section>
</template>

<style scoped>
.panel {
  position: absolute;
  top: calc(100% + 12px);
  right: 0;
  z-index: 50;
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 380px;
  max-width: calc(100vw - 32px);
  padding: 16px 8px 8px;
  border: 1px solid var(--color-border-default);
  border-radius: 24px;
  background: var(--color-bg-page);
  filter: drop-shadow(0 16px 20px rgba(0, 0, 0, 0.12));
  font-family: var(--font-body);
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px 8px;
}

.heading,
.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-actions {
  gap: 12px;
}

h2 {
  margin: 0;
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 16px;
  color: var(--color-text-primary);
}

.count {
  padding: 2px 7px;
  border-radius: 99px;
  background: #f2705c;
  font-weight: 700;
  font-size: 11px;
  color: var(--color-text-primary);
}

.link,
.see-all {
  border: none;
  background: none;
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 12px;
  cursor: pointer;
}

.link {
  color: var(--color-text-secondary);
}

.close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: none;
  flex-shrink: 0;
  padding: 0;
  border-radius: 99px;
  background: var(--color-bg-surface);
  color: var(--color-text-primary);
  cursor: pointer;
}

.see-all {
  padding: 8px 0 6px;
  color: var(--color-text-primary);
}

.empty {
  padding: 16px 12px;
  font-size: 13px;
  color: var(--color-text-secondary);
  text-align: center;
}
</style>
