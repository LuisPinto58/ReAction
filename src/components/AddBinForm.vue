<template>
  <section class="card add-bin">
    <header class="head">
      <div>
        <p class="eyebrow">Waste sorting</p>
        <h2 class="title">Add a bin</h2>
      </div>
      <p class="hint">Weight is estimated from volume and type</p>
    </header>

    <p v-if="successMessage" class="notice success" role="status">{{ successMessage }}</p>
    <p v-if="errorMessage" class="notice error" role="alert">{{ errorMessage }}</p>

    <form class="form" novalidate @submit.prevent="submit">
      <div class="row">
        <!-- Litros escritos à mão (o "L" fica dentro do campo) -->
        <FormField input-id="add-bin-liters" label="Bin volume" :error="errors.liters">
          <input id="add-bin-liters" ref="liters" v-model="form.liters" type="number" min="1" inputmode="decimal"
            placeholder="e.g. 120" />
          <span class="unit">L</span>
        </FormField>

        <!-- Só 2 tipos: o orgânico conta como indiferenciado -->
        <FormField input-id="add-bin-type" label="Waste type" :error="errors.type">
          <select id="add-bin-type" v-model="form.type" class="select" :class="{ empty: !form.type }">
            <option value="" disabled>Choose a type</option>
            <option v-for="type in wasteTypes" :key="type.id" :value="type.id">{{ type.label }}</option>
          </select>
        </FormField>

        <FormField input-id="add-bin-zone" label="Park zone" :error="errors.zoneId">
          <select id="add-bin-zone" v-model="form.zoneId" class="select" :class="{ empty: !form.zoneId }">
            <option value="" disabled>Choose a zone</option>
            <option v-for="zone in hubZones" :key="zone.id" :value="zone.id">Zone {{ zone.id }} · {{ zone.name }}
            </option>
          </select>
        </FormField>
      </div>

      <div class="estimate">
        <p>
          Estimated weight
          <strong>≈ {{ estimatedKgLabel }}</strong>
        </p>
        <button type="submit" class="log-bin">Log bin</button>
      </div>
    </form>
    <BasicBadgeModal v-if="showFirstStepModal" badge-title="First Step!" badge-description="Re: “You earned the First Step badge. What a great start!”" unlock-text="First Step"
      unlock-subtext="Every little action counts." :show-later="false" action-text="Celebrate!" 
      @close="showFirstStepModal = false" unlock-label="" />

  </section>
</template>

<script>
import { mapState, mapActions } from 'pinia'
import FormField from '@/components/FormField.vue'
import { useHubStore } from '@/stores/hub'
import { useUsersStore } from '@/stores/users'
import { WASTE_TYPES, wasteWeightKg } from '@/data/metrics'
import { useMissionsStore } from '@/stores/missions'
import BasicBadgeModal from './BasicBadgeModal.vue'

const emptyForm = () => ({ liters: '', type: '', zoneId: '' })
const formatKg = (kg) => `${kg.toLocaleString('en-GB', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} kg`

export default {
  name: 'AddBinForm',
  components: { FormField, BasicBadgeModal },
  props: {
    // zona escolhida no Mapa de Calor (botão "Add bin")
    initialZoneId: {
      type: String,
      default: ''
    },
  },
  emits: ['added'],
  data() {
    return {
      form: { ...emptyForm(), zoneId: this.initialZoneId },
      errors: {},
      successMessage: '',
      errorMessage: '',
      wasteTypes: WASTE_TYPES,
      showFirstStepModal: false,
    }
  },
  computed: {
    ...mapState(useHubStore, ['hubZones']),
    ...mapState(useUsersStore, ['currentUser']),
    ...mapState(useMissionsStore, ['missionsDoneTotal']),

    estimatedKg() {
      const liters = Number(this.form.liters)
      if (!this.form.type || !(liters > 0)) return 0
      return wasteWeightKg({ type: this.form.type, liters })
    },
    estimatedKgLabel() {
      return formatKg(this.estimatedKg)
    },
  },
  watch: {
    // o erro de um campo desaparece quando o campo muda
    'form.liters'() {
      delete this.errors.liters
    },
    'form.type'() {
      delete this.errors.type
    },
    'form.zoneId'() {
      delete this.errors.zoneId
    },
  },
  methods: {
    ...mapActions(useHubStore, ['addWasteRecord']),

    validate() {
      const errors = {}
      if (!(Number(this.form.liters) > 0)) errors.liters = 'Enter the bin volume in litres.'
      if (!this.form.type) errors.type = 'Choose the type of waste.'
      if (!this.form.zoneId) errors.zoneId = 'Choose a zone.'
      return errors
    },

    async submit() {
      this.successMessage = ''
      this.errorMessage = ''
      this.errors = this.validate()
      if (Object.keys(this.errors).length) return

      const isFirstStep = this.missionsDoneTotal(this.currentUser.id) === 0
      let record
      try {
        record = await this.addWasteRecord({ ...this.form, userId: this.currentUser.id })
      } catch (error) {
        this.errorMessage = `Failed to log bin: ${error.message}`
        return
      }
      this.showFirstStepModal = isFirstStep
      const zone = this.hubZones.find((z) => z.id === record.zoneId)
      this.successMessage = `Bin logged · ${formatKg(record.weightKg)} in Zone ${zone.id} · ${zone.name}.`
      this.form = emptyForm()
      this.$emit('added', record)
    },

    focusLiters() {
      this.$refs.liters.scrollIntoView({ behavior: 'smooth', block: 'center' })
      this.$refs.liters.focus({ preventScroll: true })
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

.add-bin {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
}

.head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
}

.eyebrow {
  font-weight: 600;
  font-size: 11px;
  line-height: 16px;
  letter-spacing: 1.32px;
  text-transform: uppercase;
  color: var(--color-text-secondary);
}

.title {
  font-weight: 700;
  font-size: 24px;
}

.hint {
  font-size: 13px;
  color: var(--color-text-secondary);
}

.notice {
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  font-size: 13px;
  line-height: 1.45;
}

.notice.success {
  background: var(--color-bg-surface-mint);
  color: var(--color-text-positive);
  font-weight: 600;
}

.notice.error {
  background: #fef2f2;
  color: #b91c1c;
  font-weight: 600;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.row {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 10px;
}

/* select com a seta do Figma (2 classes para ganhar ao estilo do FormField) */
.add-bin .select {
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

.add-bin .select.empty {
  color: var(--color-text-placeholder);
}

.estimate {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 8px 8px 8px 24px;
  border-radius: var(--radius-full);
  background: var(--color-bg-surface-mint);
}

.estimate p {
  display: flex;
  align-items: baseline;
  gap: 10px;
  font-size: 14px;
  color: var(--color-text-secondary);
}

.estimate strong {
  font-weight: 700;
  font-size: 20px;
  color: var(--color-text-primary);
}

.log-bin {
  height: 40px;
  padding: 0 20px;
  border: 0;
  border-radius: var(--radius-full);
  background: var(--color-bg-inverse);
  font: inherit;
  font-weight: 700;
  font-size: 14px;
  color: var(--color-text-on-inverse);
  cursor: pointer;
  transition: filter 0.15s;
}

.log-bin:hover {
  filter: brightness(1.2);
}

/* unidade dentro do campo dos litros */
.unit {
  padding-right: 16px;
  font-size: 14px;
  color: var(--color-text-secondary);
}

/* esconde as setas do campo numérico */
.add-bin input[type='number'] {
  appearance: textfield;
}

.add-bin input::-webkit-outer-spin-button,
.add-bin input::-webkit-inner-spin-button {
  margin: 0;
  appearance: none;
}

/* ecrãs estreitos: um campo por linha */
@media (max-width: 600px) {
  .row {
    grid-template-columns: 1fr;
  }

  .head {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
