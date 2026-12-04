<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { ArrowRight, Trophy, X } from 'lucide-vue-next'
import { formatTime } from '@/composables/useSudoku'

const props = defineProps<{
  open: boolean
  elapsed: number
  mistakes: number
  hintsUsed: number
}>()

const emit = defineEmits<{
  close: []
  newGame: []
}>()

const newGameButton = ref<HTMLButtonElement | null>(null)

watch(() => props.open, async (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
  if (open) {
    await nextTick()
    newGameButton.value?.focus()
  }
})

onBeforeUnmount(() => {
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition name="dialog">
      <div v-if="open" class="dialog-backdrop" @click.self="emit('close')" @keydown.esc="emit('close')">
        <section class="win-dialog" role="dialog" aria-modal="true" aria-labelledby="win-title">
          <button type="button" class="dialog-close" aria-label="关闭完成提示" @click="emit('close')">
            <X :size="19" />
          </button>
          <div class="confetti" aria-hidden="true"><i /><i /><i /><i /><i /></div>
          <div class="trophy-mark"><Trophy :size="36" :stroke-width="1.8" /></div>
          <span class="eyebrow">PUZZLE COMPLETE</span>
          <h2 id="win-title">漂亮，全部完成！</h2>
          <p>每一个数字，都找到了自己的位置。</p>
          <div class="win-stats">
            <div><strong>{{ formatTime(elapsed) }}</strong><span>完成用时</span></div>
            <div><strong>{{ mistakes }}</strong><span>错误次数</span></div>
            <div><strong>{{ hintsUsed }}</strong><span>使用提示</span></div>
          </div>
          <button ref="newGameButton" type="button" class="new-game-button" @click="emit('newGame')">
            再来一局 <ArrowRight :size="18" />
          </button>
          <button type="button" class="text-button" @click="emit('close')">查看完成的棋盘</button>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="scss">
.dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 50;
  padding: 20px;
  display: grid;
  place-items: center;
  background: var(--color-backdrop);
  backdrop-filter: blur(7px);
}

.win-dialog {
  position: relative;
  width: min(100%, 380px);
  padding: 36px 24px 24px;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 26px;
  background: var(--color-surface);
  box-shadow: 0 24px 70px var(--color-shadow-strong);
  text-align: center;

  h2 {
    margin: 10px 0 6px;
    font-size: 25px;
  }

  > p {
    margin: 0;
    color: var(--color-muted);
    font-size: 12px;
  }
}

.dialog-close {
  position: absolute;
  top: 14px;
  right: 14px;
  z-index: 2;
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: var(--color-surface-muted);
  color: var(--color-muted);
}

.trophy-mark {
  width: 76px;
  height: 76px;
  margin: 0 auto 18px;
  display: grid;
  place-items: center;
  border-radius: 24px;
  background: var(--color-accent);
  color: var(--color-primary-dark);
  transform: rotate(-5deg);
  box-shadow: 0 6px 0 var(--color-accent-dark);
}

.eyebrow {
  color: var(--color-primary);
  font-family: var(--font-number);
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.16em;
}

.win-stats {
  margin: 26px 0 22px;
  padding: 18px 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border-top: 1px solid var(--color-border);
  border-bottom: 1px solid var(--color-border);

  div {
    display: flex;
    flex-direction: column;

    & + div {
      border-left: 1px solid var(--color-border);
    }
  }

  strong {
    color: var(--color-primary-dark);
    font-family: var(--font-number);
    font-size: 21px;
  }

  span {
    margin-top: 3px;
    color: var(--color-muted);
    font-size: 9px;
  }
}

.new-game-button {
  width: 100%;
  min-height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 0;
  border-radius: 14px;
  background: var(--color-primary);
  color: var(--color-on-primary);
  font-weight: 700;
}

.text-button {
  min-height: 40px;
  margin-top: 8px;
  border: 0;
  background: var(--color-transparent);
  color: var(--color-muted);
  font-size: 11px;
}

.confetti i {
  position: absolute;
  width: 8px;
  height: 15px;
  border-radius: 3px;
  background: var(--color-primary-soft);
  transform: rotate(28deg);

  &:nth-child(1) { top: 54px; left: 46px; }
  &:nth-child(2) { top: 108px; left: 24px; width: 6px; height: 6px; background: var(--color-accent); }
  &:nth-child(3) { top: 62px; right: 52px; height: 9px; background: var(--color-primary); transform: rotate(-35deg); }
  &:nth-child(4) { top: 126px; right: 30px; background: var(--color-accent); transform: rotate(55deg); }
  &:nth-child(5) { top: 30px; left: 112px; width: 5px; height: 5px; background: var(--color-primary); }
}

.dialog-enter-active,
.dialog-leave-active {
  transition: opacity 180ms ease;

  .win-dialog {
    transition: transform 220ms ease;
  }
}

.dialog-enter-from,
.dialog-leave-to {
  opacity: 0;

  .win-dialog {
    transform: translateY(16px) scale(0.97);
  }
}
</style>
