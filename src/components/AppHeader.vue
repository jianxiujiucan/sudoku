<script setup lang="ts">
import { Clock3, RotateCcw } from "lucide-vue-next";
import { formatTime } from "@/composables/useSudoku";

defineProps<{ elapsed: number }>();
const emit = defineEmits<{ reset: [] }>();
</script>

<template>
  <header class="topbar">
    <div class="brand" aria-label="数独挑战">
      <span class="brand-mark" aria-hidden="true">
        <i
          v-for="index in 9"
          :key="index"
          :class="{ filled: [1, 3, 5, 7, 9].includes(index) }"
        />
        <b />
      </span>
      <span class="brand-name">
        <strong>数独挑战</strong>
        <small>‌SUDOKU HAASTE</small>
      </span>
    </div>

    <div class="top-actions">
      <div class="timer" :aria-label="`本局用时 ${formatTime(elapsed)}`">
        <Clock3 :size="16" aria-hidden="true" />
        <strong>{{ formatTime(elapsed) }}</strong>
      </div>
      <button
        class="reset-button"
        type="button"
        aria-label="重置本题"
        title="重置本题"
        @click="emit('reset')"
      >
        <RotateCcw :size="18" />
        <span>重置</span>
      </button>
    </div>
  </header>
</template>

<style scoped lang="scss">
.topbar {
  width: 100%;

  padding: calc(8px + env(safe-area-inset-top))
    max(8px, env(safe-area-inset-right)) 12px
    max(18px, env(safe-area-inset-left));
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  background: var(--color-surface-glass);
  border-bottom: 1px solid var(--color-border);
  backdrop-filter: blur(16px);
}

.brand {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}

.brand-mark {
  position: relative;
  width: 38px;
  height: 38px;
  flex: 0 0 auto;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 2px;
  padding: 5px;
  border-radius: 11px;
  background: var(--color-primary);
  transform: rotate(-4deg);
  box-shadow: 0 4px 0 var(--color-primary-dark);

  i {
    display: block;
    border: 1px solid var(--color-on-primary-soft);
    border-radius: 1px;

    &.filled {
      background: var(--color-on-primary);
    }
  }

  b {
    position: absolute;
    width: 10px;
    height: 10px;
    right: -4px;
    top: -4px;
    border-radius: 50%;
    background: var(--color-accent);
    border: 2px solid var(--color-surface);
  }
}

.brand-name {
  display: flex;
  flex-direction: column;
  line-height: 1;

  strong {
    font-size: 19px;
    font-weight: 800;
    letter-spacing: 0.08em;
  }

  small {
    margin-top: 6px;
    color: var(--color-primary);
    font-family: var(--font-number);
    font-size: 8px;
    font-weight: 800;
    letter-spacing: 0.16em;
  }
}

.top-actions,
.timer,
.reset-button {
  display: flex;
  align-items: center;
}

.top-actions {
  gap: 10px;
}

.timer {
  gap: 6px;
  color: var(--color-primary-dark);

  strong {
    min-width: 52px;
    font-family: var(--font-number);
    font-size: 17px;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.02em;
  }
}

.reset-button {
  min-width: 42px;
  min-height: 42px;
  padding: 0 11px;
  justify-content: center;
  gap: 6px;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  background: var(--color-surface);
  color: var(--color-text);
  transition: transform 160ms ease, background-color 160ms ease;

  span {
    display: none;
    font-size: 13px;
  }

  &:active {
    transform: scale(0.95);
  }
}

@media (min-width: 768px) {
  .topbar {
    padding: 14px max(32px, calc((100vw - 1240px) / 2));
  }

  .reset-button span {
    display: inline;
  }
}
</style>
