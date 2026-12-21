<script>
// Figma: frame "Community story" (painel verde com fotografia, à esquerda do login e do registo)
import AppIcon from './AppIcon.vue'
import { COMMUNITY_PHOTO } from '@/config'

export default {
  name: 'CommunityStory',
  components: { AppIcon },
  props: {
    headline: { type: Array, required: true }, // uma linha por elemento
    description: { type: String, required: true },
    promiseIcon: { type: String, default: 'users' },
    promise: { type: String, default: 'One community. A collective mission.' },
  },
  data() {
    return { COMMUNITY_PHOTO }
  },
}
</script>

<template>
  <aside class="story">
    <img class="photo" :src="COMMUNITY_PHOTO" alt="" />
    <div class="shading" />

    <p class="label">
      <AppIcon name="sprout" :size="20" color="#fff" :stroke-width="1.5" />
      GROW BETTER, TOGETHER
    </p>

    <div class="mission">
      <h2 class="headline">
        <span v-for="line in headline" :key="line">{{ line }}</span>
      </h2>
      <p class="description">{{ description }}</p>
      <hr class="divider" />
      <p class="promise">
        <AppIcon :name="promiseIcon" :size="20" color="#fff" :stroke-width="1.5" />
        {{ promise }}
      </p>
    </div>
  </aside>
</template>

<style scoped>
.story {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  flex-shrink: 0;
  width: 400px;
  min-height: 807px;
  padding: 36px;
  overflow: hidden;
  border-radius: 36px;
  background: var(--color-bg-inverse);
}

.photo {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  object-fit: cover;
  pointer-events: none;
}

.shading {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom,
    rgba(6, 27, 17, 0.2) 0%,
    rgba(6, 27, 17, 0) 45%,
    rgba(6, 27, 17, 0.8) 100%
  );
}

.label,
.mission {
  position: relative;
}

.label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 11px;
  letter-spacing: 1.4px;
  color: #fff;
}

.mission {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.headline {
  display: flex;
  flex-direction: column;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 42px;
  line-height: 1.13;
  letter-spacing: -1.5px;
  color: #fff;
}

.description {
  font-family: var(--font-body);
  font-size: 15px;
  line-height: 1.65;
  color: #fff;
}

.divider {
  width: 100%;
  height: 1px;
  margin: 0;
  border: 0;
  background: rgba(255, 255, 255, 0.33);
}

.promise {
  display: flex;
  align-items: center;
  gap: 12px;
  font-family: var(--font-body);
  font-size: 12px;
  line-height: 1.5;
  color: #d6e0da;
}

@media (max-width: 900px) {
  .story {
    width: 100%;
    min-height: 420px;
  }
  .headline {
    font-size: 32px;
  }
}
</style>
