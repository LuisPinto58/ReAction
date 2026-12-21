<template>
  <section class="card propose">
    <header class="head">
      <h2 class="title">Propose a mission</h2>
      <p class="sub">Needs the Mission Enthusiast badge · 1 per week</p>
    </header>

    <!-- Aviso quando a pessoa ainda não pode propor (sem badge, ou já propôs esta semana) -->
    <p v-if="lockedMessage" class="notice">{{ lockedMessage }}</p>
    <p v-else-if="successMessage" class="notice success" role="status">{{ successMessage }}</p>

    <form class="form" novalidate @submit.prevent="submit">
      <fieldset :disabled="!!lockedMessage">
        <FormField v-model="form.title" label="Title" placeholder="Give your mission a name" :maxlength="60" :error="errors.title" />

        <FormField
          v-model="form.description"
          label="Description"
          placeholder="Describe the mission you want to propose."
          :maxlength="200"
          :error="errors.description"
        />

        <!-- Foto de capa: JPG ou PNG até 5 MB -->
        <div class="photo-field">
          <label class="photo" :class="{ filled: form.photo, invalid: errors.photo }" :style="photoStyle">
            <input type="file" accept="image/jpeg,image/png" class="visually-hidden" @change="onPhoto" />
            <span v-if="!form.photo" class="photo-text">
              <strong>+ Add a cover photo</strong>
              <small>JPG or PNG, up to 5 MB</small>
            </span>
            <span v-else class="photo-change">Change photo</span>
          </label>
          <p v-if="errors.photo" class="error" role="alert">{{ errors.photo }}</p>
        </div>

        <div class="row">
          <FormField label="Max people" :error="errors.maxPeople">
            <template #default="{ id }">
              <select :id="id" class="select" v-model="form.maxPeople" :class="{ empty: !form.maxPeople }">
                <option value="" disabled>e.g. 12</option>
                <option v-for="n in maxPeopleOptions" :key="n" :value="n">{{ n }}</option>
              </select>
            </template>
          </FormField>

          <FormField label="Date & time" :error="errors.start">
            <template #default="{ id }">
              <select :id="id" class="select" v-model="form.start" :class="{ empty: !form.start }">
                <option value="" disabled>Pick a slot</option>
                <option v-for="slot in slots" :key="slot.value" :value="slot.value">{{ slot.label }}</option>
              </select>
            </template>
          </FormField>
        </div>

        <FormField label="Location" :error="errors.zoneId">
          <template #default="{ id }">
            <select :id="id" class="select" v-model="form.zoneId" :class="{ empty: form.zoneId === '' }">
              <option value="" disabled>Choose a zone</option>
              <option :value="null">Whole hub</option>
              <option v-for="zone in hubZones" :key="zone.id" :value="zone.id">Zone {{ zone.id }} · {{ zone.name }}</option>
            </select>
          </template>
        </FormField>

        <BrandButton class="submit">Submit proposal</BrandButton>
      </fieldset>
    </form>
  </section>
</template>

<script>
import { mapState, mapActions } from 'pinia'
import FormField from '@/components/FormField.vue'
import BrandButton from '@/components/BrandButton.vue'
import { useMissionsStore } from '@/stores/missions'
import { useUsersStore } from '@/stores/users'
import { useHubStore } from '@/stores/hub'
import { MAX_PEOPLE_OPTIONS, MAX_PHOTO_BYTES, PHOTO_TYPES, nextWeekSlots } from '@/data/missions'

const emptyForm = () => ({ title: '', description: '', photo: null, maxPeople: '', start: '', zoneId: '' })

export default {
  name: 'ProposeMissionForm',
  components: { FormField, BrandButton },
  props: {
    now: { type: Date, required: true }, // hora atual, vinda da página (atualiza a cada minuto)
  },
  data() {
    return {
      form: emptyForm(),
      errors: {},
      successMessage: '',
      maxPeopleOptions: MAX_PEOPLE_OPTIONS,
    }
  },
  computed: {
    ...mapState(useUsersStore, ['currentUser']),
    ...mapState(useHubStore, ['hubZones']),
    ...mapState(useMissionsStore, ['canPropose', 'hasProposedThisWeek']),

    // Só se podem escolher horários da semana seguinte (é quando as missões votadas acontecem)
    slots() {
      return nextWeekSlots(this.now)
    },
    lockedMessage() {
      if (!this.canPropose(this.currentUser)) return 'Complete 3 missions to earn the Mission Enthusiast badge and unlock proposals.'
      if (this.hasProposedThisWeek(this.currentUser.id, this.now) && !this.successMessage) {
        return 'You’ve already proposed a mission this week. Come back on Monday.'
      }
      return ''
    },
    photoStyle() {
      return this.form.photo ? { backgroundImage: `url("${this.form.photo}")` } : null
    },
  },
  methods: {
    ...mapActions(useMissionsStore, ['createMission']),

    /* Valida a foto e reduz o tamanho antes de a guardar */
    onPhoto(event) {
      const file = event.target.files[0]
      event.target.value = '' // permite voltar a escolher o mesmo ficheiro
      if (!file) return
      if (!PHOTO_TYPES.includes(file.type)) {
        this.errors = { ...this.errors, photo: 'Use a JPG or PNG image.' }
        return
      }
      if (file.size > MAX_PHOTO_BYTES) {
        this.errors = { ...this.errors, photo: 'The photo must be 5 MB or less.' }
        return
      }
      const reader = new FileReader()
      reader.onload = () => {
        const img = new Image()
        img.onload = () => {
          const scale = Math.min(1, 640 / img.width) // máximo de 640 px de largura
          const canvas = document.createElement('canvas')
          canvas.width = Math.round(img.width * scale)
          canvas.height = Math.round(img.height * scale)
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
          this.form.photo = canvas.toDataURL('image/jpeg', 0.8)
          this.errors = { ...this.errors, photo: '' }
        }
        img.src = reader.result
      }
      reader.readAsDataURL(file)
    },

    submit() {
      this.successMessage = ''
      const result = this.createMission(this.form, this.now)
      if (!result.ok) {
        this.errors = result.errors
        return
      }
      this.errors = {}
      this.form = emptyForm()
      this.successMessage = `“${result.mission.title}” is now in the vote. Good luck!`
      this.$emit('proposed', result.mission)
    },
  },
}
</script>

<style scoped>
.card {
  border-radius: var(--radius-lg);
  background: var(--color-bg-page);
  box-shadow: var(--shadow-card);
}

.propose {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
}

.head {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.title {
  font-weight: 600;
  font-size: 18px;
}

.sub {
  font-size: 13px;
  color: var(--color-text-secondary);
}

.notice {
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  background: var(--color-bg-surface);
  font-size: 13px;
  line-height: 1.45;
  color: var(--color-text-secondary);
}

.notice.success {
  background: var(--color-bg-surface-mint);
  color: var(--color-text-positive);
  font-weight: 600;
}

fieldset {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin: 0;
  padding: 0;
  border: 0;
  min-width: 0;
}

fieldset:disabled {
  opacity: 0.55;
}

.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

/* selects com a seta do Figma (2 classes para ganhar ao estilo do FormField) */
.propose .select {
  width: 100%;
  height: 100%;
  padding: 0 36px 0 16px;
  border: 0;
  border-radius: inherit;
  outline: none;
  appearance: none;
  background: transparent url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%23111827' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 14px center;
  font: inherit;
  font-size: 14px;
  color: var(--color-text-primary);
  cursor: pointer;
}


.propose .select.empty {
  color: var(--color-text-placeholder);
}

.photo-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.photo {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 64px;
  border: 1.5px dashed var(--color-border-default);
  border-radius: var(--radius-sm);
  background: var(--color-bg-surface) center / cover no-repeat;
  cursor: pointer;
  transition: border-color 0.15s;
}

.photo:hover,
.photo:focus-within {
  border-color: var(--color-bg-inverse);
}

.photo.filled {
  min-height: 110px;
  border-style: solid;
}

.photo.invalid {
  border-color: var(--color-text-critical);
}

.photo-text {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  font-size: 13px;
}

.photo-text small {
  font-size: 11px;
  color: var(--color-text-secondary);
}

.photo-change {
  padding: 6px 12px;
  border-radius: var(--radius-full);
  background: rgba(255, 255, 255, 0.9);
  font-weight: 600;
  font-size: 12px;
}

.error {
  font-weight: 500;
  font-size: 13px;
  color: var(--color-text-error);
}

.submit {
  margin-top: 4px;
}
</style>
