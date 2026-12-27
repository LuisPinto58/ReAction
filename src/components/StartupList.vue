<template>
</template>

<script>
export default {
  name: 'StartupList',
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
