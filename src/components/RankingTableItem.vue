<script>
export default {
  name: 'RankingTableItem',
  props: {
    startup: { type: Object, required: true },
  },
}
</script>

<template>
  <tr class="leaderboard-row" :class="{ 'leaderboard-row--current': startup.isCurrent }">
    <th class="leaderboard-row__rank" scope="row">{{ startup.rank ?? '—' }}</th>
    <td>
      <div class="leaderboard-row__startup">
        <span class="leaderboard-row__logo" aria-hidden="true">{{ startup.initial }}</span>
        <span class="leaderboard-row__details">
          <span class="leaderboard-row__name">{{ startup.displayName }}</span>
          <span class="leaderboard-row__description">{{ startup.description }}</span>
        </span>
      </div>
    </td>
    <td>
      <div class="leaderboard-row__participation">
        <span
          v-if="startup.participation !== null"
          class="leaderboard-row__track"
          role="progressbar"
          :aria-label="`${startup.name} participation rate`"
          :aria-valuenow="startup.participation"
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <span class="leaderboard-row__bar" :style="{ width: `${startup.participation}%` }" />
        </span>
        <span class="leaderboard-row__percent">
          {{ startup.participation === null ? '—' : `${startup.participation}%` }}
        </span>
      </div>
    </td>
  </tr>
</template>

<style scoped>
.leaderboard-row {
  border-top: 1px solid var(--color-border-default);
}

.leaderboard-row--current {
  background: var(--color-bg-surface-mint);
}

.leaderboard-row__rank,
.leaderboard-row td {
  padding: 12px 24px;
  vertical-align: middle;
}

.leaderboard-row__rank {
  font-size: 14px;
  font-weight: 600;
  text-align: left;
}

.leaderboard-row__startup {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.leaderboard-row__logo {
  display: grid;
  flex: 0 0 40px;
  width: 40px;
  height: 40px;
  place-items: center;
  border-radius: 12px;
  background: var(--color-bg-brand);
  color: var(--color-text-primary);
  font-size: 13px;
  font-weight: 800;
}

.leaderboard-row__details {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.leaderboard-row__name {
  overflow: hidden;
  font-size: 14px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.leaderboard-row__description {
  color: var(--color-text-secondary);
  font-size: 12px;
}

.leaderboard-row__participation {
  display: flex;
  align-items: center;
  gap: 16px;
}

.leaderboard-row__track {
  overflow: hidden;
  display: block;
  flex: 1;
  height: 8px;
  border-radius: var(--radius-full);
  background: var(--color-bg-surface);
}

.leaderboard-row__bar {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--color-bg-inverse);
}

.leaderboard-row--current .leaderboard-row__bar {
  background: var(--color-text-positive);
}

.leaderboard-row__percent {
  min-width: 38px;
  font-size: 14px;
  font-weight: 600;
  text-align: right;
}

@media (max-width: 600px) {
  .leaderboard-row__rank,
  .leaderboard-row td {
    padding: 10px 12px;
  }

  .leaderboard-row__startup {
    gap: 8px;
  }

  .leaderboard-row__logo {
    flex-basis: 32px;
    width: 32px;
    height: 32px;
    border-radius: 10px;
    font-size: 11px;
  }

  .leaderboard-row__name {
    font-size: 12px;
  }

  .leaderboard-row__description {
    font-size: 10px;
  }

  .leaderboard-row__participation {
    gap: 8px;
  }

  .leaderboard-row__track {
    display: none;
  }

  .leaderboard-row__percent {
    min-width: 0;
    font-size: 12px;
  }
}
</style>
