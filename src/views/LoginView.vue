<script>
// Figma: frames "Login", "Login · Invalid email" e "Login · Incorrect password"
import { mapState, mapActions } from 'pinia'
import AuthLayout from '@/components/AuthLayout.vue'
import FormField from '@/components/FormField.vue'
import BrandButton from '@/components/BrandButton.vue'
import { useUsersStore } from '@/stores/users'
import { useHubStore } from '@/stores/hub'
import { LANDING_URL } from '@/config'

export default {
  name: 'LoginView',
  components: { AuthLayout, FormField, BrandButton },
  data() {
    return {
      LANDING_URL,
      form: { email: '', password: '' },
      errors: { email: '', password: '' },
      story: {
        headline: ['A shared space.', 'A better tomorrow.'],
        description: 'Bring your hub together and make sustainability part of every working day.',
        promiseIcon: 'users',
      },
    }
  },
  computed: {
    ...mapState(useUsersStore, ['isUserAdmin']),
    ...mapState(useHubStore, ['setupComplete']),
  },
  methods: {
    ...mapActions(useUsersStore, ['isValidEmail', 'login']),

    // Valida o email quando o utilizador sai do campo (frame "Login · Invalid email")
    checkEmail() {
      if (this.form.email.trim() && !this.isValidEmail(this.form.email)) {
        this.errors.email = 'Enter a valid email address, such as name@company.com.'
      }
    },

    onSubmit() {
      this.errors.email = this.errors.password = ''
      const result = this.login({ email: this.form.email, password: this.form.password })

      if (!result.ok) {
        this.errors[result.field] = result.message
        return
      }

      // O gestor vai configurar o hub na primeira vez que entra
      if (this.isUserAdmin && !this.setupComplete) this.$router.push({ name: 'manage' })
      else this.$router.push(this.$route.query.redirect || { name: 'hub' })
    },
  },
}
</script>

<template>
  <AuthLayout back-label="How to join" :back-href="`${LANDING_URL}#join`" :story="story">
    <div class="login">
      <header class="intro">
        <p class="eyebrow">LOG IN</p>
        <h1 class="title">Welcome back</h1>
        <p class="description">Enter your email and password to access your community.</p>
      </header>

      <p v-if="$route.query.reset === '1'" class="notice" role="status">
        Password updated. Log in with your new password.
      </p>

      <form class="form" novalidate @submit.prevent="onSubmit">
        <div class="fields">
          <FormField
            v-model="form.email"
            label="Email"
            type="email"
            placeholder="you@company.com"
            autocomplete="email"
            :error="errors.email"
            @input="errors.email = ''"
            @focusout="checkEmail"
          />
          <FormField
            v-model="form.password"
            label="Password"
            type="password"
            placeholder="Enter your password"
            autocomplete="current-password"
            :error="errors.password"
            @input="errors.password = ''"
          />
          <RouterLink :to="{ name: 'forgot-password' }" class="forgot-link">Forgot your password?</RouterLink>
        </div>

        <BrandButton>Log in</BrandButton>
      </form>

      <div class="register">
        <span>New to ReAction?</span>
        <RouterLink :to="{ name: 'register' }" class="register-link">Create an account</RouterLink>
      </div>
    </div>
  </AuthLayout>
</template>

<style scoped>
.login {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.intro {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.eyebrow {
  font-weight: 700;
  font-size: 11px;
  letter-spacing: 1.6px;
  color: var(--color-text-secondary);
}

.title {
  font-family: var(--font-body);
  font-weight: 800;
  font-size: 34px;
  letter-spacing: -1.1px;
  color: var(--color-text-primary);
}

.description {
  font-size: 14px;
  line-height: 1.6;
  color: var(--color-text-secondary);
}

.form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.fields {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.forgot-link {
  align-self: flex-start;
  margin-top: -6px;
  font-weight: 600;
  font-size: 12px;
  color: var(--color-text-secondary);
  text-decoration: underline;
}

.forgot-link:hover {
  color: var(--color-text-primary);
}

.notice {
  padding: 14px 16px;
  border-radius: var(--radius-sm);
  background: var(--color-bg-surface-mint);
  font-weight: 500;
  font-size: 13px;
  color: var(--color-bg-inverse);
}

.register {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 18px 20px;
  border-radius: var(--radius-md);
  background: var(--color-bg-surface-mint);
  font-size: 13px;
  color: var(--color-text-primary);
}

.register-link {
  font-weight: 700;
  text-decoration: underline;
}
</style>
