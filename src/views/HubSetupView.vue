<script>
// Figma: frame "Manager onboarding" — definição dos dados iniciais do hub (só para o gestor)
import { mapState, mapActions } from 'pinia'
import AppNavbar from '@/components/AppNavbar.vue'
import FormField from '@/components/FormField.vue'
import AppIcon from '@/components/AppIcon.vue'
import { useHubStore } from '@/stores/hub'
import { useUsersStore } from '@/stores/users'
import {
  landfillStatus,
  budgetStatus,
  budgetSpentPercent,
  diversionStatus,
  carbonStatus,
  carbonLimitTonnes,
  MAX_FINE_EUR,
} from '@/data/metrics'
import { parseLocalDate } from '@/data/dates'

// ---------- Formatação (como no Figma: "€ 12,400", "2 000 kg", "70 %") ----------
const spaced = (n) => Math.round(n).toLocaleString('en-US').replace(/,/g, ' ')
const FORMATS = {
  monthlyBudget: (n) => `€ ${n.toLocaleString('en-US')}`,
  landfillCapacity: (n) => `${spaced(n)} kg`,
  diversionGoal: (n) => `${n} %`,
  population: (n) => String(n),
}
// A data da despesa é guardada automaticamente (dia do registo) — Guia, módulo 2
const emptyExpense = () => ({ amount: '', description: '', error: '' })

export default {
  name: 'HubSetupView',
  components: { AppNavbar, FormField, AppIcon },
  data() {
    const hub = useHubStore()
    return {
      // Cópia local para editar; só vai para a store ao carregar em "Save & exit"
      config: { ...hub.hubConfig },
      zones: hub.hubZones.map((z) => ({ ...z })),
      // Campos numéricos: mostram o valor formatado e passam ao número simples quando estão a ser editados
      editing: { monthlyBudget: false, landfillCapacity: false, diversionGoal: false, population: false },
      // Stepper (cores fixas do Figma)
      steps: [
        { id: 'institution', number: '01', title: 'Institution', subtitle: 'Budget, landfill, goals, start-ups', tone: 'dark' },
        { id: 'park-layout', number: '02', title: 'Park layout', subtitle: 'Name the zones of your hub', tone: 'brand' },
        { id: 'expenses', number: '03', title: 'Expenses', subtitle: 'Log what the hub spends', tone: 'light' },
      ],
      showAllStartups: false,
      startupForm: { open: false, editingId: null, name: '', description: '', error: '' },
      expenseForm: emptyExpense(),
      shortDate: new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }),
    }
  },
  computed: {
    ...mapState(useHubStore, [
      'badges',
      'startups',
      'monthExpenses',
      'landfillKg',
      'carbonTonnes',
      'totalExpenses',
      'diversionRate',
    ]),
    ...mapState(useHubStore, { hubName: 'name' }),
    ...mapState(useUsersStore, ['collaboratorsCount']),

    budgetField: {
      get() {
        return this.fieldText('monthlyBudget')
      },
      set(value) {
        this.setField('monthlyBudget', value)
      },
    },
    capacityField: {
      get() {
        return this.fieldText('landfillCapacity')
      },
      set(value) {
        this.setField('landfillCapacity', value)
      },
    },
    goalField: {
      get() {
        return this.fieldText('diversionGoal')
      },
      set(value) {
        this.setField('diversionGoal', value)
      },
    },

    // ---------- "This month at a glance" (fórmulas em src/data/metrics.js) ----------
    // Usa a capacidade e o orçamento que estão a ser editados, para os indicadores reagirem logo
    occupancy() {
      return Math.round((this.landfillKg / this.config.landfillCapacity) * 100)
    },
    marginKg() {
      return this.config.landfillCapacity - this.landfillKg
    },
    status() {
      return landfillStatus(this.occupancy)
    },
    statusMessage() {
      if (this.status === 'exceeded')
        return `Limit exceeded! Risk of a municipal fine of up to ${this.euro(MAX_FINE_EUR)} and higher waste fees.`
      if (this.status === 'critical')
        return `Critical margin: ${this.occupancy}%. Only ${spaced(this.marginKg)} kg left!`
      return 'Safe operation.'
    },
    diversion() {
      return Math.round(this.diversionRate)
    },
    budgetLeft() {
      return this.config.monthlyBudget - this.totalExpenses
    },
    // A barra do saldo mostra o gasto, não o que sobra (Guia, módulo 2)
    budgetSpentPercent() {
      return Math.min(100, budgetSpentPercent(this.config.monthlyBudget, this.totalExpenses))
    },
    goalReached() {
      return this.diversionRate >= this.config.diversionGoal
    },
    // Verde < 75% gasto · lima 75–99% · vermelho ≥ 100% (Guia, módulo 2)
    budgetState() {
      return budgetStatus(this.config.monthlyBudget, this.totalExpenses)
    },
    // Carbono: limite do mês a partir da capacidade do aterro (2 000 kg → 0.90 t)
    carbonLimit() {
      return carbonLimitTonnes(this.config.landfillCapacity)
    },
    // Desvio comparado com a meta (Guia, módulo 3)
    diversionState() {
      return diversionStatus(this.diversionRate, this.config.diversionGoal)
    },
    diversionMessage() {
      if (this.diversionState === 'reached') return 'Goal reached!'
      if (this.diversionState === 'close') return 'Almost there!'
      return ''
    },
    // Cor de cada indicador (número + barra), segundo o Guia de programação (módulos 2 e 3):
    // 'ok' verde · 'warning' lima (amarelo no Guia) · 'danger' vermelho
    tones() {
      const byLandfillStatus = { safe: 'ok', critical: 'warning', exceeded: 'danger' }
      return {
        // Aterro e carbono: verde < 75% · amarelo 75–99% · vermelho ≥ 100%
        landfill: byLandfillStatus[this.status],
        carbon: byLandfillStatus[carbonStatus(this.carbonTonnes, this.carbonLimit)],
        // Desvio: vermelho < 40% da meta · amarelo 40–89% · verde ≥ 90%
        diversion: { danger: 'danger', warning: 'warning', close: 'ok', reached: 'ok' }[this.diversionState],
        // Saldo: verde < 75% gasto · lima 75–99% · vermelho ≥ 100%
        budget: { ok: 'ok', warning: 'warning', over: 'danger' }[this.budgetState],
      }
    },

    // ---------- Start-ups ----------
    visibleStartups() {
      return this.showAllStartups ? this.startups : this.startups.slice(0, 4)
    },
    hiddenCount() {
      return this.startups.length - 4
    },
  },
  methods: {
    ...mapActions(useHubStore, ['addStartup', 'updateStartup', 'addExpense', 'saveSetup']),

    // ---------- Formatação ----------
    euro(n, decimals = 0) {
      const value = Math.abs(n).toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
      return `${n < 0 ? '−' : ''}€${value}`
    },
    spaced,
    parseLocalDate,
    fieldText(key) {
      return this.editing[key] ? String(this.config[key]) : FORMATS[key](this.config[key])
    },
    setField(key, value) {
      const n = Number(String(value).replace(/[^\d.]/g, ''))
      if (!Number.isNaN(n)) this.config[key] = n
    },

    goToStep(id) {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    },

    // ---------- Start-ups ----------
    openStartupForm(startup = null) {
      this.startupForm.open = true
      this.startupForm.editingId = startup?.id ?? null
      this.startupForm.name = startup?.name ?? ''
      this.startupForm.description = startup?.description ?? ''
      this.startupForm.error = ''
    },

    saveStartup() {
      const form = this.startupForm
      if (!form.name.trim()) {
        form.error = 'Enter the start-up name.'
        return
      }
      if (form.editingId) {
        this.updateStartup(form.editingId, { name: form.name.trim(), description: form.description.trim() })
      } else {
        this.addStartup({ name: form.name, description: form.description })
      }
      form.open = false
    },

    // ---------- Despesas ----------
    submitExpense() {
      const form = this.expenseForm
      const amount = Number(String(form.amount).replace(/[^\d.,]/g, '').replace(',', '.'))
      if (!amount || amount <= 0) {
        form.error = 'Enter an amount greater than 0.'
        return
      }
      if (!form.description.trim()) {
        form.error = 'Describe the expense.'
        return
      }
      this.addExpense({ amount, description: form.description.trim() }) // a store guarda a data de hoje
      this.expenseForm = emptyExpense()
    },

    // ---------- Guardar ----------
    saveAndExit() {
      this.saveSetup({ hubConfig: this.config, hubZones: this.zones })
      this.$router.push({ name: 'hub' })
    },
  },
}
</script>

<template>
  <div class="setup-page">
    <AppNavbar page="Manage" />

    <div class="wrap">
      <div class="meta">
        <span class="badge-dark">MANAGER ONLY</span>
        <span>Hub setup · {{ hubName }}</span>
      </div>
    </div>

    <div class="wrap content">
      <!-- Coluna esquerda -->
      <aside class="side">
        <nav class="card stepper" aria-label="Onboarding steps">
          <div class="stepper-intro">
            <p class="overline">ONBOARDING</p>
            <p class="stepper-title">Set up your hub</p>
          </div>
          <button v-for="step in steps" :key="step.id" type="button" class="step" @click="goToStep(step.id)">
            <span class="step-number" :class="step.tone">{{ step.number }}</span>
            <span class="step-text">
              <span class="step-title">{{ step.title }}</span>
              <span class="step-subtitle">{{ step.subtitle }}</span>
            </span>
          </button>
        </nav>

        <section class="milestones">
          <div class="milestones-heading">
            <p class="overline small-overline">EARNED HUB BADGES</p>
            <p class="milestones-title">Ecological milestones</p>
            <p class="muted small">Milestones your hub has reached together.</p>
          </div>
          <div v-for="badge in badges" :key="badge.id" class="milestone">
            <span class="badge-light" :class="{ locked: !goalReached }">{{ badge.name }}</span>
            <p class="muted small">
              <template v-if="goalReached">{{ badge.description }}</template>
              <template v-else>
                Not earned yet this month: {{ diversion }}% of the {{ config.diversionGoal }}% goal.
              </template>
            </p>
          </div>
        </section>
      </aside>

      <!-- Secções -->
      <main class="sections">
        <!-- This month at a glance -->
        <section class="card section">
          <header class="section-header">
            <h2>This month at a glance</h2>
            <p class="muted">Your hub’s numbers. The budget is only visible to you.</p>
          </header>

          <div class="kpis">
            <article class="kpi" :class="`tone-${tones.landfill}`">
              <p class="overline">LANDFILL OCCUPANCY</p>
              <p class="kpi-value">{{ occupancy }}%</p>
              <div class="bar">
                <div class="bar-fill" :style="{ width: `${Math.min(occupancy, 100)}%` }" />
                <div class="bar-marker risk" :style="{ left: '75%' }" />
              </div>
              <p class="muted small">
                {{ spaced(landfillKg) }} of {{ spaced(config.landfillCapacity) }} kg · risk at 75%
              </p>
              <p class="status-message" role="status">{{ statusMessage }}</p>
            </article>

            <article class="kpi" :class="`tone-${tones.diversion}`">
              <p class="overline">DIVERSION RATE</p>
              <p class="kpi-value">{{ diversion }}%</p>
              <div class="bar goal-bar">
                <div class="bar-track">
                  <div class="bar-fill" :style="{ width: `${diversion}%` }" />
                </div>
                <div class="bar-marker goal" :style="{ left: `${config.diversionGoal}%` }" />
              </div>
              <p class="muted small">Monthly goal {{ config.diversionGoal }}%</p>
              <p v-if="diversionMessage" class="status-message" role="status">{{ diversionMessage }}</p>
            </article>

            <article class="kpi kpi-carbon" :class="`tone-${tones.carbon} carbon`">
              <p class="overline">CARBON FOOTPRINT</p>
              <p class="kpi-value">{{ carbonTonnes.toFixed(2) }} t</p>
              <p class="muted small">CO₂e · limit {{ carbonLimit.toFixed(2) }} t this month</p>
            </article>

            <article class="kpi" :class="`tone-${tones.budget}`">
              <p class="overline">BUDGET LEFT</p>
              <p class="kpi-value">{{ euro(budgetLeft) }}</p>
              <div class="bar">
                <div class="bar-fill" :style="{ width: `${budgetSpentPercent}%` }" />
              </div>
              <p class="muted small">
                {{ euro(totalExpenses) }} spent of {{ euro(config.monthlyBudget) }} this month
              </p>
            </article>
          </div>
        </section>

        <!-- 01 Institution -->
        <section id="institution" class="card section">
          <header class="section-header">
            <h2><span class="section-number">01</span> Institution</h2>
            <p class="muted">The basics ReAction uses to measure your hub.</p>
          </header>

          <div class="row">
            <FormField
              v-model="budgetField"
              label="Monthly budget"
              inputmode="numeric"
              @focusin="editing.monthlyBudget = true"
              @focusout="editing.monthlyBudget = false"
            />
            <FormField
              v-model="capacityField"
              label="Landfill capacity"
              inputmode="numeric"
              @focusin="editing.landfillCapacity = true"
              @focusout="editing.landfillCapacity = false"
            />
          </div>
          <div class="row">
            <FormField
              v-model="goalField"
              label="Monthly diversion goal"
              inputmode="numeric"
              @focusin="editing.diversionGoal = true"
              @focusout="editing.diversionGoal = false"
            />
            <FormField
              :model-value="collaboratorsCount"
              label="Total collaborators"
              readonly
              helper="Automatic · updates as people join"
            />
          </div>
          <FormField
            v-model="config.rankingReward"
            label="Ranking Rewards"
            placeholder="Enter the reward for this month’s top two finishers"
          />

          <div class="startups-header">
            <p class="strong">Start-ups ({{ startups.length }})</p>
            <button type="button" class="button-outline" @click="openStartupForm()">+ Add start-up</button>
          </div>

          <form v-if="startupForm.open" class="startup-form" @submit.prevent="saveStartup">
            <FormField v-model="startupForm.name" label="Name" placeholder="Start-up name" :error="startupForm.error" />
            <FormField v-model="startupForm.description" label="What they do" placeholder="e.g. Circular packaging" />
            <div class="startup-form-actions">
              <button type="button" class="button-outline" @click="startupForm.open = false">Cancel</button>
              <button type="submit" class="button-dark">{{ startupForm.editingId ? 'Save' : 'Add' }}</button>
            </div>
          </form>

          <ul class="startups">
            <li v-for="startup in visibleStartups" :key="startup.id" class="startup">
              <span class="startup-logo">{{ startup.name[0] }}</span>
              <span class="startup-text">
                <span class="strong">{{ startup.name }}</span>
                <span class="muted small">{{ startup.description }}</span>
              </span>
              <button type="button" class="link-button" @click="openStartupForm(startup)">Edit</button>
            </li>
          </ul>
          <button
            v-if="hiddenCount > 0"
            type="button"
            class="link-button more"
            @click="showAllStartups = !showAllStartups"
          >
            {{ showAllStartups ? 'Show fewer start-ups' : `+ ${hiddenCount} more start-ups` }}
          </button>
        </section>

        <!-- 02 Park layout -->
        <section id="park-layout" class="card section">
          <header class="section-header">
            <h2><span class="section-number">02</span> Park layout</h2>
            <p class="muted">Name every zone people sort waste in.</p>
          </header>
          <div class="zones">
            <FormField v-for="zone in zones" :key="zone.id" v-model="zone.name" :label="`Zone ${zone.id}`" />
          </div>
        </section>

        <!-- 03 Expenses -->
        <section id="expenses" class="card section">
          <header class="section-header">
            <h2><span class="section-number">03</span> Expenses</h2>
            <p class="muted">Log what the hub spends. It comes out of the monthly budget.</p>
          </header>

          <form class="new-expense" @submit.prevent="submitExpense">
            <div class="amount">
              <FormField v-model="expenseForm.amount" label="Amount" inputmode="decimal" placeholder="€ 0.00" />
            </div>
            <FormField v-model="expenseForm.description" label="Description" placeholder="Type the expense…" />
            <button type="submit" class="button-dark add-expense">Add expense</button>
          </form>
          <p v-if="expenseForm.error" class="error" role="alert">{{ expenseForm.error }}</p>
          <p class="muted small">Enter the amount in € and a short description. The date is saved automatically.</p>

          <ul class="expenses">
            <li v-for="expense in monthExpenses" :key="expense.id" class="expense">
              <span class="expense-name">
                {{ expense.description }}
              </span>
              <span class="muted small">{{ shortDate.format(parseLocalDate(expense.date)) }}</span>
              <span class="expense-amount">€ {{ Number(expense.amount).toLocaleString('en-US', { minimumFractionDigits: 2 }) }}</span>
            </li>
          </ul>
        </section>

        <footer class="footer">
          <button type="button" class="button-outline" @click="$router.back()">Back</button>
          <button type="button" class="save" @click="saveAndExit">
            Save &amp; exit
            <span class="save-arrow"><AppIcon name="arrow-right" :size="20" color="#fff" /></span>
          </button>
        </footer>
      </main>
    </div>
  </div>
</template>

<style scoped>
.setup-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 40px;
  min-height: 100vh;
  padding: 22px 32px 40px;
  background: var(--color-bg-app);
}

.wrap {
  width: 100%;
  max-width: 1376px;
}

.meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: 500;
  font-size: 13px;
  color: var(--color-text-secondary);
}

.badge-dark {
  padding: 5px 10px;
  border-radius: var(--radius-full);
  background: var(--color-bg-inverse);
  font-weight: 700;
  font-size: 10px;
  letter-spacing: 0.8px;
  color: var(--color-text-on-inverse);
}

.content {
  display: flex;
  align-items: flex-start;
  gap: 24px;
}

.card {
  border-radius: var(--radius-lg);
  background: var(--color-bg-page);
  box-shadow: var(--shadow-card);
}

/* ---------- Coluna esquerda ---------- */
.side {
  position: sticky;
  top: 22px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 280px;
  flex-shrink: 0;
}

.stepper {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px;
}

.stepper-intro {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 4px 0 10px 8px;
}

.overline {
  font-weight: 600;
  font-size: 10px;
  letter-spacing: 1.5px;
  color: var(--color-text-secondary);
}

.small-overline {
  line-height: 14px;
  letter-spacing: 1.2px;
}

.stepper-title {
  font-weight: 700;
  font-size: 20px;
}

.step {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px;
  border: 0;
  border-radius: var(--radius-md);
  background: none;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
}

.step:hover {
  background: var(--color-bg-surface);
}

.step-number {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border-radius: var(--radius-full);
  font-weight: 700;
  font-size: 12px;
  color: var(--color-text-primary);
}

.step-number.dark {
  background: var(--color-bg-inverse);
  color: var(--color-bg-brand);
}

.step-number.brand {
  background: var(--color-bg-brand);
}

.step-number.light {
  background: var(--color-bg-surface);
}

.step-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.step-title {
  font-weight: 600;
  font-size: 14px;
  color: var(--color-text-primary);
}

.step-subtitle {
  font-size: 12px;
  color: var(--color-text-secondary);
}

.milestones {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  border-radius: var(--radius-md);
  background: var(--color-bg-surface-mint);
}

.milestones-heading {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-2xs);
}

.milestones-title {
  font-weight: 700;
  font-size: 17px;
  line-height: 22px;
}

.milestone {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
}

.milestone .small {
  line-height: 16px;
}

.badge-light {
  padding: 4px 8px;
  border-radius: var(--radius-full);
  background: var(--color-bg-page);
  font-weight: 600;
  font-size: 12px;
  line-height: 16px;
  color: var(--color-bg-inverse);
}

.badge-light.locked {
  opacity: 0.45;
}

/* ---------- Secções ---------- */
.sections {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.section {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 28px;
  scroll-margin-top: 22px;
}

.section-header h2 {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 4px;
  font-weight: 700;
  font-size: 20px;
}

.section-number {
  font-size: 12px;
  color: var(--color-text-secondary);
}

.muted {
  font-size: 13px;
  color: var(--color-text-secondary);
}

.small {
  font-size: 12px;
}

.strong {
  font-weight: 600;
  font-size: 14px;
  color: var(--color-text-primary);
}

/* ---------- KPIs ---------- */
.kpis {
  display: flex;
  gap: 12px;
}

.kpi {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  min-height: 184px;
  padding: 24px;
  border-radius: var(--radius-lg);
  background: var(--color-bg-app);
  box-shadow: var(--shadow-card);
}

.kpi-carbon {
  gap: 25px;
}

.kpi-value {
  font-weight: 800;
  font-size: 40px;
  letter-spacing: -1.2px;
  color: var(--color-text-primary);
  white-space: nowrap;
}

/* ---------- Cores dos indicadores (Figma: "Manager page" e "Manage page · Fine risk") ----------
   ok: barra verde · warning: barra lima (número da pegada em âmbar) · danger: vermelho.
   Os números ficam escuros e as mensagens cinzentas, exceto a pegada (número com a cor do estado). */
.status-message {
  font-weight: 600;
  font-size: 12px;
  line-height: 1.4;
  color: var(--color-text-secondary);
}

.tone-ok .bar-fill {
  background: #4cc48a;
}

.carbon.tone-ok .kpi-value {
  color: var(--color-text-positive);
}

.tone-warning .bar-fill {
  background: var(--color-bg-brand);
}

.carbon.tone-warning .kpi-value {
  color: #d99a00;
}

.tone-danger .bar-fill {
  background: var(--color-status-danger);
}

/* Sem frame no Figma para o vermelho: o número e a mensagem ficam vermelhos para dar destaque */
.tone-danger .kpi-value,
.tone-danger .status-message {
  color: var(--color-status-danger);
}

.bar {
  position: relative;
  width: 100%;
  height: 8px;
  flex-shrink: 0;
  border-radius: var(--radius-full);
  background: var(--color-bg-surface);
}

.goal-bar {
  background: none;
}

.bar-track {
  position: relative;
  height: 8px;
  overflow: hidden;
  border-radius: var(--radius-full);
  background: var(--color-bg-surface);
}

.bar-fill {
  position: absolute;
  top: 0;
  left: 0;
  height: 8px;
  border-radius: 4px;
  transition: width 0.3s, background 0.3s;
}


.bar-marker {
  position: absolute;
  width: 2px;
}

.bar-marker.risk {
  top: 0;
  height: 8px;
  background: var(--color-status-risk);
}

.bar-marker.goal {
  top: -4px;
  height: 16px;
  background: var(--color-text-primary);
}

/* ---------- Formulários ---------- */
.row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.startups-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.button-outline,
.button-dark {
  padding: 9px 16px;
  border-radius: var(--radius-full);
  font-family: inherit;
  font-weight: 700;
  font-size: 13px;
  cursor: pointer;
}

.button-outline {
  border: 1.5px solid var(--color-border-default);
  background: none;
  color: var(--color-text-primary);
}

.button-dark {
  border: 0;
  background: var(--color-bg-inverse);
  color: var(--color-text-on-inverse);
}

.startup-form {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding: 16px;
  border-radius: var(--radius-md);
  background: var(--color-bg-surface-mint);
}

.startup-form-actions {
  display: flex;
  grid-column: 1 / -1;
  justify-content: flex-end;
  gap: 8px;
}

.startups {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.startup {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 422px;
  max-width: 100%;
  height: 56px;
  padding: 10px 12px;
  border-radius: var(--radius-md);
  background: var(--color-bg-surface);
}

.startup-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border-radius: var(--radius-full);
  background: var(--color-bg-inverse);
  font-weight: 700;
  font-size: 12px;
  color: var(--color-bg-brand);
}

.startup-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.link-button {
  padding: 0;
  border: 0;
  background: none;
  font-family: inherit;
  font-weight: 600;
  font-size: 12px;
  color: var(--color-text-secondary);
  cursor: pointer;
}

.link-button:hover {
  color: var(--color-text-primary);
}

.more {
  align-self: flex-start;
  font-weight: 500;
}

.zones {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.new-expense {
  display: flex;
  align-items: flex-end;
  gap: 12px;
}

.amount {
  width: 160px;
  flex-shrink: 0;
}



.select {
  appearance: none;
  padding-right: 44px !important;
  cursor: pointer;
}

.chevron {
  position: absolute;
  right: 16px;
  pointer-events: none;
}

.add-expense {
  flex-shrink: 0;
  padding: 15px 16px;
}

.error {
  font-weight: 500;
  font-size: 13px;
  color: var(--color-text-error);
}

.expenses {
  margin: 0;
  padding: 0;
  list-style: none;
}

.expense {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-top: 1px solid var(--color-border-default);
}

.expense-name {
  flex: 1;
  font-weight: 500;
  font-size: 14px;
}

.expense-amount {
  width: 110px;
  font-weight: 700;
  font-size: 14px;
  text-align: right;
}

.footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
}

.save {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 3px 3px 3px 22px;
  border: 0;
  border-radius: var(--radius-full);
  background: var(--color-bg-brand);
  font-family: inherit;
  font-weight: 800;
  font-size: 13px;
  color: var(--color-text-primary);
  cursor: pointer;
}

.save-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 50px;
  height: 34px;
  border-radius: var(--radius-full);
  background: var(--color-bg-brand-contrast);
}

@media (max-width: 1100px) {
  .kpis {
    flex-wrap: wrap;
  }
  .kpi {
    flex: 1 1 calc(50% - 6px);
  }
}

@media (max-width: 1000px) {
  .content {
    flex-direction: column;
  }
  .side {
    position: static;
    width: 100%;
  }
  .zones {
    grid-template-columns: repeat(2, 1fr);
  }
  .new-expense,
  .row {
    flex-direction: column;
    align-items: stretch;
  }
  .amount {
    width: 100%;
  }
}
</style>
