// src/router/index.js - Updated with Step 10

import { createRouter, createWebHashHistory } from 'vue-router'
import Step1ProjectSetup from '../components/steps/Step1ProjectSetup.vue'
import Step2WordExtraction from '../components/steps/Step2WordExtraction.vue'
import Step3TextGeneration from '../components/steps/Step3TextGeneration.vue'
import Step4TextRevision from '../components/steps/Step4TextRevision.vue'
import Step5PhraseExtraction from '../components/steps/Step5PhraseExtraction.vue'
import Step6Translation from '../components/steps/Step6Translation.vue'
import Step7SemanticDetection from '../components/steps/Step7SemanticDetection.vue'
import Step8SemanticTranslations from '../components/steps/Step8SemanticTranslations.vue'
import Step9Distractors from '../components/steps/Step9Distractors.vue'
import Step10VocabularySelection from '../components/steps/Step10VocabularySelection.vue'

console.log('🧭 ROUTER: Initializing router with Steps 1-10 (COMPLETE)')

const routes = [
  {
    path: '/',
    redirect: '/step1'
  },
  {
    path: '/step1',
    name: 'Step1',
    component: Step1ProjectSetup,
    meta: {
      title: 'Project Setup',
      stepNumber: 1,
      description: 'Set up your project with song metadata and lyrics'
    }
  },
  {
    path: '/step2',
    name: 'Step2',
    component: Step2WordExtraction,
    meta: {
      title: 'Word Extraction',
      stepNumber: 2,
      description: 'Extract and categorize vocabulary from the lyrics'
    }
  },
  {
    path: '/step3',
    name: 'Step3',
    component: Step3TextGeneration,
    meta: {
      title: 'Text Generation',
      stepNumber: 3,
      description: 'Generate educational French texts using the vocabulary'
    }
  },
  {
    path: '/step4',
    name: 'Step4',
    component: Step4TextRevision,
    meta: {
      title: 'Text Revision',
      stepNumber: 4,
      description: 'Review and edit the generated French texts'
    }
  },
  {
    path: '/step5',
    name: 'Step5',
    component: Step5PhraseExtraction,
    meta: {
      title: 'Phrase Extraction',
      stepNumber: 5,
      description: 'Extract learning phrases from the revised texts'
    }
  },
  {
    path: '/step6',
    name: 'Step6',
    component: Step6Translation,
    meta: {
      title: 'Translation',
      stepNumber: 6,
      description: 'Generate English translations for the French phrases'
    }
  },
  {
    path: '/step7', 
    name: 'Step7',
    component: Step7SemanticDetection,
    meta: {
      title: 'Semantic Units Detection',
      stepNumber: 7,
      description: 'Divide phrases into semantic units for better translation'
    }
  },
  {
    path: '/step8',
    name: 'Step8',
    component: Step8SemanticTranslations,
    meta: {
      title: 'Semantic Units Translations',
      stepNumber: 8,
      description: 'Provide translations for semantic units'
    }
  },
  {
    path: '/step9',
    name: 'Step9',
    component: Step9Distractors,
    meta: {
      title: 'Distractors Generation',
      stepNumber: 9,
      description: 'Generate incorrect but plausible answer options'
    }
  },
  {
    path: '/step10',
    name: 'Step10',
    component: Step10VocabularySelection,
    meta: {
      title: 'Final Vocabulary Selection & Export',
      stepNumber: 10,
      description: 'Select final vocabulary and export completed project'
    }
  }
]

const router = createRouter({
  // Use hash history for Electron compatibility
  history: createWebHashHistory(),
  routes
})

// Navigation guards for step validation
router.beforeEach((to, from, next) => {
  console.log('🧭 ROUTER: Navigation from', from.path, 'to', to.path)
  
  // Smart Loading handles validation within components
  // This keeps the router lean and moves validation logic to where it belongs
  next()
})

router.afterEach((to) => {
  console.log('✅ ROUTER: Navigation completed to:', to.path)
  console.log('📋 ROUTER: Step info:', to.meta)
})

console.log('✅ ROUTER: Router configured with', routes.length, 'routes - COMPLETE WORKFLOW (Steps 1-10)')
console.log('🧠 ROUTER: Smart Loading architecture ready')

export default router