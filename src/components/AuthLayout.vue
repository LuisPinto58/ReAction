<script>
// Estrutura partilhada pelos frames "Login" e "Register collaborator":
// navbar pública → navegação secundária → painel "Community story" + conteúdo.
import SiteNavbar from './SiteNavbar.vue'
import CommunityStory from './CommunityStory.vue'
import AppIcon from './AppIcon.vue'

export default {
  name: 'AuthLayout',
  components: { SiteNavbar, CommunityStory, AppIcon },
  props: {
    backLabel: { type: String, required: true },
    backHref: { type: String, required: true },
    story: { type: Object, required: true },
  },
}
</script>

<template>
  <div class="auth-page">
    <SiteNavbar />

    <div class="sub-nav">
      <div class="container">
        <a :href="backHref" class="back">
          <AppIcon name="arrow-left" :size="16" color="#6b7280" />
          {{ backLabel }}
        </a>
        <slot name="sub-nav-end" />
      </div>
    </div>

    <main class="layout">
      <div class="container columns">
        <CommunityStory v-bind="story" />
        <section class="content">
          <slot />
        </section>
      </div>
    </main>
  </div>
</template>

<style scoped>
.auth-page {
  display: flex;
  flex-direction: column;
  gap: 32px;
  min-height: 100vh;
  padding-bottom: 32px;
  background: var(--color-bg-page);
}

.sub-nav,
.layout {
  display: flex;
  justify-content: center;
  padding: 0 48px;
}

.container {
  width: 100%;
  max-width: 1200px;
}

.sub-nav .container {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.back {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-body);
  font-weight: 500;
  font-size: 13px;
  color: #6b7280;
}

.back:hover {
  color: var(--color-text-primary);
}

.columns {
  display: flex;
  align-items: stretch;
  gap: 56px;
}

.content {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  padding-top: 4px;
}

@media (max-width: 900px) {
  .sub-nav,
  .layout {
    padding: 0 20px;
  }
  .columns {
    flex-direction: column-reverse;
    gap: 32px;
  }
}
</style>
