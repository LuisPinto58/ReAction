<script setup>
// Figma: frame "Register collaborator" + componente "Registration / PIN by role"
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import AuthLayout from '@/components/AuthLayout.vue'
import FormField from '@/components/FormField.vue'
import BrandButton from '@/components/BrandButton.vue'
import ToggleSwitch from '@/components/ToggleSwitch.vue'
import AppIcon from '@/components/AppIcon.vue'
import { useUsersStore } from '@/stores/users'
import { useHubStore } from '@/stores/hub'
import { LANDING_URL } from '@/config'

const router = useRouter()
const users = useUsersStore()
const hub = useHubStore()

const form = reactive({ name: '', email: '', password: '', confirmPassword: '', pin: '', startupId: '' })
const errors = reactive({ name: '', email: '', password: '', confirmPassword: '', pin: '', startupId: '' })
const asManager = ref(false)

const story = {
  headline: ['Small actions.', 'Shared impact.'],
  description: 'Find your people. Turn everyday choices into a more sustainable workplace.',
  promiseIcon: 'leaf',
}

// O PIN pedido depende do papel: PIN do hub (colaborador) ou PIN privado (gestor)
const expectedPin = computed(() => (asManager.value ? hub.managerPin : hub.collaboratorPin))
const pinUnlocked = computed(() => form.pin === expectedPin.value)
const pinMismatch = computed(() => {
  if (form.pin.length !== 6 || pinUnlocked.value) return ''
  return asManager.value
    ? 'Incorrect manager PIN. Check the 6 digits and try again.'
    : 'Incorrect hub PIN. Check the 6 digits and try again.'
})

// Ao mudar de papel, o PIN e a start-up voltam ao início
watch(asManager, () => {
  form.pin = ''
  form.startupId = ''
  errors.pin = ''
})
watch(pinUnlocked, (ok) => {
  if (!ok) form.startupId = ''
})

// Valida o email quando o utilizador sai do campo
function checkEmail() {
  if (form.email.trim() && !users.isValidEmail(form.email)) {
    errors.email = 'Enter a valid email address, such as name@company.com.'
  }
}

// Avisa logo se a confirmação não coincide
function checkConfirm() {
  if (form.confirmPassword && form.confirmPassword !== form.password) {
    errors.confirmPassword = 'Passwords don’t match.'
  }
}

function onSubmit() {
  Object.keys(errors).forEach((k) => (errors[k] = ''))
  const result = users.register({ ...form, asManager: asManager.value })
  if (!result.ok) {
    Object.assign(errors, result.errors)
    return
  }
  router.push(users.isUserAdmin && !hub.setupComplete ? { name: 'hub-setup' } : { name: 'hub' })
}
</script>

<template>
  <AuthLayout back-label="How to join" :back-href="`${LANDING_URL}#join`" :story="story">
    <div class="register">
      <header class="intro">
        <p class="eyebrow">COLLABORATOR REGISTRATION</p>
        <h1 class="title">Join my community</h1>
        <p class="description">
          Your next small action starts here. Join your hub and help turn shared goals into everyday progress.
        </p>
      </header>

      <form class="form" novalidate @submit.prevent="onSubmit">
        <div class="fields">
          <FormField
            v-model="form.name"
            label="Full name"
            placeholder="Enter your full name"
            autocomplete="name"
            :error="errors.name"
            @input="errors.name = ''"
          />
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

          <div class="password-row">
            <FormField
              v-model="form.password"
              label="Password"
              type="password"
              placeholder="Create a password"
              autocomplete="new-password"
              :error="errors.password"
              @input="errors.password = ''"
            />
            <FormField
              v-model="form.confirmPassword"
              label="Confirm password"
              type="password"
              placeholder="Re-enter your password"
              autocomplete="new-password"
              :error="errors.confirmPassword"
              @input="errors.confirmPassword = ''"
              @focusout="checkConfirm"
            />
          </div>

          <div class="pin-by-role">
            <ToggleSwitch v-model="asManager" label="I’m a hub manager" />
            <FormField
              v-model="form.pin"
              :label="asManager ? 'Manager PIN' : 'Hub PIN'"
              type="password"
              inputmode="numeric"
              maxlength="6"
              :placeholder="asManager ? 'Enter your private manager PIN' : 'Enter your hub’s collaborator PIN'"
              autocomplete="one-time-code"
              :helper="asManager ? 'Use your private 6-digit manager PIN.' : 'Use the collaborator PIN shared by your hub manager.'"
              :error="errors.pin || pinMismatch"
              @input="errors.pin = ''"
            />
          </div>

          <!-- Só os colaboradores escolhem start-up: o gestor não pertence a nenhuma (GDD, 7.1) -->
          <FormField
            v-if="!asManager"
            label="Startup"
            :helper="pinUnlocked ? '' : 'Enter your PIN to see the startups in your hub.'"
            :error="errors.startupId"
          >
            <template #default="{ id }">
              <select
                :id="id"
                v-model="form.startupId"
                class="select"
                :class="{ empty: !form.startupId }"
                :disabled="!pinUnlocked"
                @change="errors.startupId = ''"
              >
                <option value="" disabled>Select your startup</option>
                <option v-for="startup in hub.startups" :key="startup.id" :value="startup.id">
                  {{ startup.name }}
                </option>
              </select>
              <AppIcon name="chevron-down" :size="18" color="#111827" class="chevron" />
            </template>
          </FormField>
        </div>

        <div class="actions">
          <BrandButton>Join my community</BrandButton>
          <p class="terms">By registering, you agree to our Terms of use and Privacy policy.</p>
        </div>
      </form>

      <div class="login-link-box">
        <span>Already have an account?</span>
        <RouterLink :to="{ name: 'login' }" class="login-link">Log in</RouterLink>
      </div>
    </div>
  </AuthLayout>
</template>

<style scoped>
.register {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.intro {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.eyebrow {
  font-weight: 600;
  font-size: 11px;
  letter-spacing: 1.6px;
  color: #6b7280;
}

.title {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 34px;
  line-height: 1.2;
  letter-spacing: -1.1px;
  color: #111827;
}

.description {
  font-size: 14px;
  line-height: 1.6;
  color: #6b7280;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.fields {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.fields :deep(.label) {
  font-weight: 700;
}

.password-row {
  display: flex;
  align-items: flex-start;
  gap: 20px;
}

.pin-by-role {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.select {
  appearance: none;
  padding-right: 44px !important;
  cursor: pointer;
}

.select.empty {
  color: var(--color-text-placeholder) !important;
}

.select:disabled {
  cursor: not-allowed;
}

.chevron {
  position: absolute;
  right: 16px;
  pointer-events: none;
}

.actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.terms {
  font-size: 11px;
  line-height: 1.6;
  color: #6b7280;
}

.login-link-box {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 18px 20px;
  border-radius: var(--radius-md);
  background: var(--color-bg-surface-mint);
  font-size: 13px;
  color: var(--color-text-primary);
}

.login-link {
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
