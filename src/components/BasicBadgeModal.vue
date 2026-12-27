<script>
import reUrl from '@/assets/img/re.svg'
import starUrl from '@/assets/img/star.svg'
import { RouterLink } from 'vue-router'
import BrandButton from '@/components/BrandButton.vue'

export default {
  components: { BrandButton, RouterLink },
  emits: ['close'],
  props: {
    badgeTitle: { type: String },
    badgeDescription: {
      type: String
    },
    unlockText: { type: String },
    actionText: { type: String },
    actionTo: { type: Object, default: null },
    showLater: { type: Boolean, default: true },
    unlockLabel: { type: String, default: 'UNLOCKED' },
    unlockSubtext: { type: String, default: '' },
  },
  data() {
    return { reUrl, starUrl }
  },
  methods: {
    navigateAndClose(navigate, event) {
      navigate(event)
      this.$emit('close')
    },
  },
}
</script>

<template>
  <div class="basic-badge-modal" @click.self="$emit('close')">
    <section class="node-1" role="dialog" aria-modal="true" aria-labelledby="badge-modal-title">
      <div class="ranking-announcement-2">
        <div class="re-and-alert-badge-3">
          <div class="re">
            <div class="re-illustration-5">
              <div class="mascot-vectors-6">
                <img :src="reUrl" class="mascot-image" alt="Re, the ReAction mascot" />
              </div>
            </div>
          </div>
          <div class="node-15">
            <div class="star-16">
              <img :src="starUrl" class="star-image" alt="" />
            </div>
          </div>
        </div>
        <div class="announcement-18">
          <p class="text-19"><span class="text-rgb-107-114-128">NEW BADGE</span></p>
          <p id="badge-modal-title" class="text-20">
            <span class="text-rgb-17-24-39">{{ badgeTitle }}</span>
          </p>
          <p class="text-21">
            <span class="text-rgb-107-114-128">{{ badgeDescription }}</span>
          </p>
        </div>
      </div>
      <div v-if="unlockText" class="storylet-details-22">
        <p class="text-23" v-if="unlockLabel"><span class="text-rgb-107-114-128">{{ unlockLabel }}</span></p>
        <p class="text-24"><span class="text-rgb-17-24-39">{{ unlockText }}</span></p>
        <p v-if="unlockSubtext" class="text-21"><span class="text-rgb-107-114-128">{{ unlockSubtext }}</span></p>
      </div>
      <div class="dialog-actions-25">
        <RouterLink v-if="actionText && actionTo" :to="actionTo" custom v-slot="{ navigate }">
          <BrandButton type="button" @click="navigateAndClose(navigate, $event)">
            {{ actionText }}
          </BrandButton>
        </RouterLink>
        <BrandButton v-else-if="actionText" type="button" @click="$emit('close')">
          {{ actionText }}
        </BrandButton>
        <BrandButton class="type-block--secondary" v-if="showLater" type="button" :show-arrow="false"
          @click="$emit('close')">
          Later
        </BrandButton>
      </div>
    </section>
  </div>
</template>

<style scoped>
.basic-badge-modal {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(17, 24, 39, 0.45);
}

.node-1 {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  width: 100%;
  min-height: 0;
  max-width: 460px;
  margin: 0 auto;
  padding: 32px;
  border-radius: var(--radius-lg);
  background-color: var(--color-bg-page);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
}

.re-and-alert-badge-3 {
  position: relative;
}

.node-15 {
  position: absolute;
  right: -8px;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: 2px solid var(--color-bg-surface);
  border-radius: var(--radius-full);
  background-color: var(--color-bg-brand);
}

.mascot-image {
  width: 96px;
  height: 96px;
}

.star-image {
  width: 15px;
  height: 15px;
}

.text-rgb-107-114-128 {
  color: var(--color-text-secondary);
}

.text-rgb-17-24-39 {
  color: var(--color-text-primary);
}

.text-19,
.text-23 {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.32px;
  line-height: 16px;
  text-align: center;
}

.text-20,
.text-24 {
  font-size: 28px;
  font-weight: 700;
  line-height: 38px;
  text-align: center;
}

.text-21 {
  font-size: 14px;
  line-height: 20px;
  text-align: center;
}

.announcement-18,
.ranking-announcement-2,
.storylet-details-22 {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.announcement-18,
.storylet-details-22 {
  gap: 4px;
}

.ranking-announcement-2 {
  gap: 16px;
}

.text-24 {
  font-size: 16px;
  line-height: 24px;
}

.storylet-details-22 {
  align-self: stretch;
  padding: var(--spacing-lg) var(--spacing-md);
  border-radius: var(--radius-md);
  background-color: var(--color-bg-surface-mint);
}

.dialog-actions-25 :deep(.type-block--secondary) {
  background-color: var(--color-bg-surface-mint);
  color: var(--color-text-primary);
}

.dialog-actions-25 {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--spacing-xs);
  width: 100%;
}

@media (max-width: 768px) {
  .node-1 {
    padding: 24px 16px;
  }
}
</style>
