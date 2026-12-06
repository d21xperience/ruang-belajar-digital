<template>
  <q-page class="final-page">
    <div class="final-wrap">
      <q-btn flat dense icon="arrow_back" label="Kembali ke Beranda" class="q-mb-md" @click="$router.push('/')" />

      <!-- GUARD: Final Test terkunci -->
      <q-card v-if="!unlocked" flat bordered class="locked-card">
        <q-icon name="lock" size="48px" color="negative" />
        <h2 class="locked-title">Final Test Belum Terbuka</h2>
        <p class="locked-desc">
          Selesaikan seluruh modul di bab ini dengan nilai ≥ KKM {{ passingScore }} untuk membuka Final Test.
        </p>
        <q-btn class="btn-primary-tech" unelevated label="Kembali ke Beranda" icon="home" @click="$router.push('/')" />
      </q-card>

      <!-- INTRO -->
      <template v-else-if="stage === 'intro'">
        <q-card flat bordered class="intro-card">
          <div class="mono-tag">EVALUASI AKHIR</div>
          <h1 class="intro-title">Final Test</h1>
          <p class="intro-desc">
            Final Test terdiri dari <b>{{ totalQuestions }} soal</b> yang mencakup seluruh materi di bab ini. KKM kelulusan: <b>{{ passingScore }}</b>.
          </p>
          <ul class="intro-list">
            <li>Urutan soal dan pilihan jawaban diacak.</li>
            <li>Anda dapat berpindah soal sebelum mengumpulkan.</li>
            <li>Pembahasan dan analisis capaian akan muncul setelah submit.</li>
          </ul>
          <div class="intro-actions">
            <q-btn class="btn-primary-tech" unelevated icon="play_arrow" label="Mulai Final Test" @click="startQuiz" />
          </div>
        </q-card>
      </template>

      <!-- QUIZ -->
      <template v-else-if="stage === 'quiz'">
        <div class="quiz-head">
          <span class="mono-tag">SOAL {{ currentIndex + 1 }} / {{ totalQuestions }}</span>
          <span class="mono-tag">{{ answeredCount }} terjawab</span>
        </div>

        <div class="dot-nav">
          <button v-for="(q, i) in questions" :key="q.id" type="button" class="quiz-dot" :class="{
            'quiz-dot--current': i === currentIndex,
            'quiz-dot--answered': answers[q.id] !== undefined,
          }" @click="goto(i)">
            {{ i + 1 }}
          </button>
        </div>

        <QuizQuestion v-if="currentQuestion" :question="currentQuestion" :index="currentIndex" :total="totalQuestions" :selected-option-id="answers[currentQuestion.id] || null" @select="(optId) => selectAnswer(currentQuestion.id, optId)" />

        <div class="quiz-nav">
          <q-btn class="btn-ghost-tech" outline label="Sebelumnya" icon="chevron_left" :disable="currentIndex === 0" @click="prev" />
          <q-btn v-if="currentIndex < totalQuestions - 1" class="btn-primary-tech" unelevated label="Berikutnya" icon-right="chevron_right" @click="next" />
          <q-btn v-else class="btn-primary-tech" unelevated label="Kumpulkan" icon-right="send" @click="confirmSubmit" />
        </div>
      </template>

      <!-- RESULT -->
      <template v-else-if="stage === 'result'">
        <QuizResult :result="lastResult" :show-analysis="true">
          <template #actions>
            <q-btn class="btn-primary-tech" unelevated label="Ulangi Final Test" icon="replay" @click="restart" />
            <q-btn class="btn-ghost-tech" outline label="Kembali ke Beranda" icon="home" @click="$router.push('/')" />
          </template>
        </QuizResult>
      </template>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import contentRepo from '../repositories/contentRepository'
import LEARNING_CONFIG from '../config/learning.js'
import { useQuiz } from '../composables/useQuiz'
import { useLearningProgress } from '../composables/useLearningProgress'
import QuizQuestion from '../components/QuizQuestion.vue'
import QuizResult from '../components/QuizResult.vue'

const $q = useQuasar()
const route = useRoute()

const chapterId = computed(() => route.query.chapter || 'bab-1')
const subjectId = computed(() => contentRepo.getActiveSubjectId()) // Asumsi subject aktif

const passingScore = computed(() => contentRepo.getFinalTestMetaByChapter(subjectId.value, chapterId.value)?.passingScore ?? LEARNING_CONFIG.passingScore)

const { isChapterFinalTestUnlocked, recordFinalTest } = useLearningProgress()
const unlocked = computed(() => isChapterFinalTestUnlocked(chapterId.value))

const stage = ref('intro')
const lastResult = ref(null)

const quiz = useQuiz({
  getQuestions: () => contentRepo.getFinalTestQuestionsByChapter(subjectId.value, chapterId.value),
  shuffleQuestions: true,
  shuffleOptions: true,
})

const { questions, answers, currentIndex, currentQuestion, totalQuestions, answeredCount, unansweredCount, selectAnswer, next, prev, goto, prepare, submit } = quiz

function startQuiz() { prepare(); stage.value = 'quiz' }

function confirmSubmit() {
  if (unansweredCount.value > 0) {
    $q.dialog({
      title: 'Belum semua dijawab',
      message: `Anda masih memiliki ${unansweredCount.value} soal yang belum dijawab. Yakin ingin mengumpulkan?`,
      cancel: { label: 'Kembali', flat: true },
      ok: { label: 'Kumpulkan', unelevated: true, color: 'primary' },
    }).onOk(doSubmit)
    return
  }
  doSubmit()
}

function doSubmit() {
  const result = submit(passingScore.value)
  recordFinalTest(chapterId.value, result.score)
  lastResult.value = result
  stage.value = 'result'
}

function restart() { prepare(); stage.value = 'quiz' }
</script>

<style scoped src="../css/pages/final-test.scss"></style>
