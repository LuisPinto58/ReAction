<script>
// Navbar pública
import AppIcon from './AppIcon.vue'
import { LANDING_URL } from '@/config'

export default {
  name: 'SiteNavbar',
  components: { AppIcon },
  data() {
    return {
      LANDING_URL,
      // section = id da secção na landing page
      links: [
        { label: 'About us', section: 'about' },
        { label: 'The platform', section: 'panels' },
        { label: 'How it works', section: 'how' },
        { label: 'The project', section: 'project' },
      ],
    }
  },
}
</script>

<template>
  <header class="site-nav">
    <div class="container">
      <a :href="LANDING_URL" class="logo">ReAction</a>

      <nav class="links" aria-label="Main">
        <a v-for="link in links" :key="link.section" :href="`${LANDING_URL}#${link.section}`">{{ link.label }}</a>
      </nav>

      <div class="actions">
        <a :href="`${LANDING_URL}#team`" class="contact">Contact us</a>
        <RouterLink to="/login" class="nav-button">
          Login
          <span class="arrow-circle">
            <AppIcon name="arrow-right" :size="16" color="#fff" />
          </span>
        </RouterLink>
      </div>
    </div>
  </header>
</template>

<style scoped>
.site-nav {
  display: flex;
  justify-content: center;
  padding: 0 48px 27px;
}

.container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  max-width: 1200px;
  height: 76px;
}

.logo {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 18px;
  color: var(--color-text-primary);
}

.links {
  display: flex;
  gap: 36px;
}

.links a,
.contact,
.nav-button {
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 14px;
  color: var(--color-text-primary);
}

.links a:first-child {
  color: #000;
}

.actions {
  display: flex;
  align-items: center;
  gap: 24px;
}

.nav-button {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 4px 4px 16px;
  border-radius: var(--radius-full);
  background: var(--color-bg-brand);
  color: var(--color-text-on-brand);
}

.arrow-circle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 999px;
  background: var(--color-bg-brand-contrast);
}

@media (max-width: 900px) {
  .site-nav {
    padding: 0 20px 16px;
  }
  .links {
    display: none;
  }
}
</style>
