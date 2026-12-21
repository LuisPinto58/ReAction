<script>
// "Forgot your password" sem backend — não existe no Figma; segue o estilo do Login.
// A identidade é confirmada com o PIN do papel da conta: PIN do hub (colaborador) ou PIN privado (gestor).
import { mapActions } from 'pinia'
import AuthLayout from '@/components/AuthLayout.vue'
import FormField from '@/components/FormField.vue'
import BrandButton from '@/components/BrandButton.vue'
import { useUsersStore, MIN_PASSWORD_LENGTH } from '@/stores/users'
import { LANDING_URL } from '@/config'

export default {
  name: 'ForgotPasswordView',
  components: { AuthLayout, FormField, BrandButton },
  data() {
    return {
      LANDING_URL,
      MIN_PASSWORD_LENGTH,
      form: { email: '', pin: '', password: '', confirmPassword: '' },
      errors: { email: '', pin: '', password: '', confirmPassword: '' },
      story: {
        headline: ['A shared space.', 'A better tomorrow.'],
        description: 'Bring your hub together and make sustainability part of every working day.',
        promiseIcon: 'users',
      },
    }
  },
  computed: {
    // Se o email for de um gestor, o campo passa a pedir o PIN privado
    isManagerAccount() {
      if (!this.isValidEmail(this.form.email)) return false
      return this.findByEmail(this.form.email)?.role === 'admin'
    },
  },
  methods: {
    ...mapActions(useUsersStore, ['isValidEmail', 'findByEmail', 'resetPassword']),

    checkEmail() {
      if (this.form.email.trim() && !this.isValidEmail(this.form.email)) {
        this.errors.email = 'Enter a valid email address, such as name@company.com.'
      }
    },

    checkConfirm() {
      if (this.form.confirmPassword && this.form.confirmPassword !== this.form.password) {
        this.errors.confirmPassword = 'Passwords don’t match.'
      }
    },

    onSubmit() {
      Object.keys(this.errors).forEach((k) => (this.errors[k] = ''))
      const result = this.resetPassword({ ...this.form })
      if (!result.ok) {
        Object.assign(this.errors, result.errors)
        return
      }
      this.$router.push({ name: 'login', query: { reset: '1' } })
    },
  },
}
</script>

<template>
  <AuthLayout back-label="How to join" :back-href="`${LANDING_URL}#join`" :story="story">
    <div class="forgot">
      <header class="intro">
        <p class="eyebrow">RESET PASSWORD</p>
        <h1 class="title">Forgot your password?</h1>
        <p class="description">
          Confirm it’s you with your hub PIN and choose a new password.
        </p>
      </header>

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
            v-model="form.pin"
            :label="isManagerAccount ? 'Manager PIN' : 'Hub PIN'"
            type="password"
            inputmode="numeric"
            maxlength="6"
            :placeholder="isManagerAccount ? 'Enter your private manager PIN' : 'Enter your hub’s collaborator PIN'"
            autocomplete="one-time-code"
            :helper="isManagerAccount ? 'Use your private 6-digit manager PIN.' : 'Use the collaborator PIN shared by your hub manager.'"
            :error="errors.pin"
            @input="errors.pin = ''"
          />
          <div class="password-row">
            <FormField
              v-model="form.password"
              label="New password"
              type="password"
              placeholder="Create a new password"
              autocomplete="new-password"
              :helper="`At least ${MIN_PASSWORD_LENGTH} characters.`"
              :error="errors.password"
              @input="errors.password = ''"
            />
            <FormField
              v-model="form.confirmPassword"
              label="Confirm new password"
              type="password"
              placeholder="Re-enter your new password"
              autocomplete="new-password"
              :error="errors.confirmPassword"
              @input="errors.confirmPassword = ''"
              @focusout="checkConfirm"
            />
          </div>
        </div>

        <BrandButton>Update password</BrandButton>
      </form>

      <div class="back-box">
        <span>Remembered it?</span>
        <RouterLink :to="{ name: 'login' }" class="back-link">Back to log in</RouterLink>
      </div>
    </div>
  </AuthLayout>
</template>

<style scoped>
.forgot {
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

.password-row {
  display: flex;
  align-items: flex-start;
  gap: 20px;
}

.back-box {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 18px 20px;
  border-radius: var(--radius-md);
  background: var(--color-bg-surface-mint);
  font-size: 13px;
  color: var(--color-text-primary);
}

.back-link {
  font-weight: 700;
  text-decoration: underline;
}

@media (max-width: 700px) {
  .password-row {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
