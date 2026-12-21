import { defineStore } from 'pinia'
import { useHubStore } from './hub'
import { load, save } from './persist'
import { localDate } from '@/data/dates'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const MIN_PASSWORD_LENGTH = 8

const defaultUsers = [
  {
    id: 1,
    name: 'user',
    email: 'user@example.com',
    password: 'user123',
    role: 'user',
    startupId: 1,
    joinedAt: '2026-11-01',
  },
  {
    id: 2,
    name: 'admin',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'admin',
    startupId: null,
    joinedAt: '2026-11-01',
  },
]

export const useUsersStore = defineStore('users', {
  state: () => ({
    currentUser: load('currentUser', null),
    // joinedAt (data de registo) conta para o denominador do ranking (Guia, módulos 1 e 8).
    // Contas antigas guardadas sem joinedAt ficam com a data dos utilizadores de exemplo.
    users: load('users', defaultUsers).map((u) => (u.joinedAt ? u : { ...u, joinedAt: '2026-11-01' })),
  }),
  getters: {
    getCurrentUser: (state) => state.currentUser,
    getUsers: (state) => state.users,
    isUserLogged: (state) => state.currentUser !== null,
    isUserAdmin: (state) => !!state.currentUser && state.currentUser.role === 'admin',
    collaboratorsCount: (state) => state.users.filter((u) => u.role === 'user').length,
  },
  actions: {
    isValidEmail(email) {
      return EMAIL_PATTERN.test(email.trim())
    },

    findByEmail(email) {
      return this.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
    },

    /**
     * Login com email + password (frames "Login", "Login · Invalid email", "Login · Incorrect password").
     * O papel (colaborador ou gestor) vem da conta. Devolve { ok: true } ou { ok: false, field, message }.
     */
    login({ email, password }) {
      if (!this.isValidEmail(email)) {
        return { ok: false, field: 'email', message: 'Enter a valid email address, such as name@company.com.' }
      }
      const user = this.findByEmail(email)
      if (!user) {
        return { ok: false, field: 'email', message: 'We couldn’t find an account with this email.' }
      }
      if (!password || user.password !== password) {
        return { ok: false, field: 'password', message: 'Incorrect password. Try again.' }
      }

      this.setCurrentUser(user)
      return { ok: true }
    },

    /**
     * Registo (frame "Register collaborator" + componente "Registration / PIN by role").
     * Com "I’m a hub manager" ligado, pede o PIN privado do gestor e cria uma conta de gestor.
     */
    register({ name, email, password, confirmPassword, asManager = false, pin, startupId }) {
      const hub = useHubStore()
      const errors = {}
      const expectedPin = asManager ? hub.managerPin : hub.collaboratorPin

      if (!name.trim()) errors.name = 'Enter your full name.'
      if (!this.isValidEmail(email)) errors.email = 'Enter a valid email address, such as name@company.com.'
      else if (this.findByEmail(email)) errors.email = 'There’s already an account with this email. Log in instead.'
      if (password.length < MIN_PASSWORD_LENGTH) errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`
      if (confirmPassword !== password) errors.confirmPassword = 'Passwords don’t match.'
      if (pin !== expectedPin) {
        errors.pin = asManager
          ? 'Incorrect manager PIN. Check the 6 digits and try again.'
          : 'Incorrect hub PIN. Check the 6 digits and try again.'
      }
      // O gestor não pertence a nenhuma start-up (GDD, 7.1) — só o colaborador escolhe uma
      if (!asManager && !startupId) errors.startupId = 'Select your startup.'

      if (Object.keys(errors).length) return { ok: false, errors }

      const user = {
        id: Math.max(0, ...this.users.map((u) => u.id)) + 1,
        name: name.trim(),
        email: email.trim(),
        password, // protótipo: guardada em texto simples no localStorage (num backend real seria cifrada)
        role: asManager ? 'admin' : 'user',
        startupId: asManager ? null : Number(startupId),
        joinedAt: localDate(),
      }
      this.users.push(user)
      this.setCurrentUser(user)
      return { ok: true }
    },

    /**
     * "Forgot your password" sem backend: confirma a identidade com o PIN do papel da conta
     * (PIN do hub para colaboradores, PIN privado para gestores) e troca a password.
     */
    resetPassword({ email, pin, password, confirmPassword }) {
      const hub = useHubStore()
      const errors = {}
      const user = this.isValidEmail(email) ? this.findByEmail(email) : null

      if (!this.isValidEmail(email)) errors.email = 'Enter a valid email address, such as name@company.com.'
      else if (!user) errors.email = 'We couldn’t find an account with this email.'
      if (user) {
        const isManager = user.role === 'admin'
        if (pin !== (isManager ? hub.managerPin : hub.collaboratorPin)) {
          errors.pin = isManager
            ? 'Incorrect manager PIN. Check the 6 digits and try again.'
            : 'Incorrect hub PIN. Check the 6 digits and try again.'
        }
      }
      if (password.length < MIN_PASSWORD_LENGTH) errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`
      if (confirmPassword !== password) errors.confirmPassword = 'Passwords don’t match.'

      if (Object.keys(errors).length) return { ok: false, errors }

      user.password = password
      this.persist()
      return { ok: true }
    },

    setCurrentUser(user) {
      this.currentUser = user
      this.persist()
    },

    logout() {
      this.setCurrentUser(null)
    },

    persist() {
      save('users', this.users)
      save('currentUser', this.currentUser)
    },
  },
})
