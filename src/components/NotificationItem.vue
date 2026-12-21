<script>
import { timeAgo } from '@/stores/notifications'

const LETTERS = { mission: 'M', swap: 'S', vote: 'V', zone: 'Z', sorting: 'S' }

export default {
  name: 'NotificationItem',
  props: {
    notification: { type: Object, required: true },
  },
  emits: ['open'],
  computed: {
    letter() {
      return LETTERS[this.notification.kind] ?? '•'
    },
    when() {
      return timeAgo(this.notification.date)
    },
  },
}
</script>

<template>
  <button
    type="button"
    class="item"
    :class="{ unread: notification.unread }"
    @click="$emit('open', notification)"
  >
    <span class="icon" :class="notification.kind" aria-hidden="true">{{ letter }}</span>
    <span class="text">
      <span class="title">{{ notification.title }}</span>
      <span class="subtitle">{{ notification.text }}</span>
    </span>
    <span class="meta">
      <span class="when">{{ when }}</span>
      <span v-if="notification.unread" class="dot" role="img" aria-label="Unread" />
    </span>
  </button>
</template>

<style scoped>
.item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 10px 12px;
  border: none;
  border-radius: 16px;
  background: transparent;
  font-family: var(--font-body);
  text-align: left;
  cursor: pointer;
}

.item.unread {
  background: var(--color-bg-surface);
}

.item:hover {
  background: var(--color-bg-surface);
}

.item:focus-visible {
  outline: 2px solid var(--color-bg-inverse);
  outline-offset: 2px;
}

.icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border-radius: 99px;
  font-weight: 700;
  font-size: 13px;
  color: var(--color-text-primary);
}

.icon.mission {
  background: var(--color-bg-brand);
}

.icon.swap {
  background: var(--color-bg-surface-mint);
}

.icon.vote {
  background: var(--color-bg-surface);
}

.item.unread .icon.vote {
  background: var(--color-bg-page);
}

.icon.zone {
  background: #f2705c;
}

.icon.sorting {
  background: var(--color-bg-inverse);
  color: var(--color-bg-brand);
}

.text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.title {
  font-weight: 600;
  font-size: 13px;
  color: var(--color-text-primary);
}

.subtitle {
  font-size: 12px;
  color: var(--color-text-secondary);
}

.title,
.subtitle {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  flex-shrink: 0;
}

.when {
  font-weight: 500;
  font-size: 11px;
  color: var(--color-text-secondary);
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #f2705c;
}
</style>
