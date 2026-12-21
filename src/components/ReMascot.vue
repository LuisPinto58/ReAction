<script>
// Re, a mascote da ReAction (componente "Re" 416:777 no Figma), com medalhão opcional.
import reUrl from '@/assets/img/re.svg'
import starUrl from '@/assets/img/star.svg'

export default {
  name: 'ReMascot',
  props: {
    size: { type: Number, default: 84 },
    // 'warning' (! laranja) | 'star' (estrela lima) | 'spots' (texto, ex.: "5/20") | null
    medallion: { type: String, default: null },
    medallionText: { type: String, default: '' },
  },
  data() {
    return { reUrl, starUrl }
  },
}
</script>

<template>
  <div class="re" :class="{ 'has-medallion': medallion }" :style="{ '--re-size': `${size}px` }">
    <img :src="reUrl" alt="Re, the ReAction mascot" class="re-img" />
    <span v-if="medallion" class="medallion" :class="medallion" aria-hidden="true">
      <template v-if="medallion === 'warning'">!</template>
      <img v-else-if="medallion === 'star'" :src="starUrl" alt="" width="15" height="15" />
      <template v-else>{{ medallionText }}</template>
    </span>
  </div>
</template>

<style scoped>
.re {
  position: relative;
  width: var(--re-size);
  height: var(--re-size);
  flex-shrink: 0;
}

.re.has-medallion {
  width: calc(var(--re-size) + 20px);
}

/* O SVG tem 96×96 com margem; no Figma a ilustração ocupa a caixa toda */
.re-img {
  display: block;
  width: var(--re-size);
  height: var(--re-size);
}

.medallion {
  position: absolute;
  left: calc(var(--re-size) - 18px);
  top: calc(var(--re-size) - 38px);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: 2px solid var(--color-bg-surface);
  border-radius: var(--radius-full);
  font-family: var(--font-body);
  font-weight: 700;
  line-height: 19px;
}

.medallion.warning {
  background: #f56b45;
  color: #ffffff;
  font-size: 15px;
}

.medallion.star,
.medallion.spots {
  background: var(--color-bg-brand);
  color: var(--color-text-primary);
  font-size: 11px;
}
</style>
