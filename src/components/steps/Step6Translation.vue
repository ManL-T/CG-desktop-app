<template>
  <div class="cg-step-container">
    <!-- Project File Display -->
    <div class="cg-project-file">
      <div class="cg-file-icon">📁</div>
      <div class="cg-file-details">
        <div class="cg-file-label">Current Project File</div>
        <div class="cg-file-path">projects/current/current.json</div>
      </div>
    </div>

    <!-- Step Progress Bar -->
    <div class="cg-progress-bar">
      <div class="cg-progress-step" :class="{ active: stepNum === 1, completed: isStepCompleted(1) }">
        <div class="cg-step-circle">1</div>
        <div class="cg-step-label">Project Setup</div>
      </div>
      <div class="cg-progress-step" :class="{ active: stepNum === 2, completed: isStepCompleted(2) }">
        <div class="cg-step-circle">2</div>
        <div class="cg-step-label">Word Extraction</div>
      </div>
      <div class="cg-progress-step" :class="{ active: stepNum === 3, completed: isStepCompleted(3) }">
        <div class="cg-step-circle">3</div>
        <div class="cg-step-label">Text Generation</div>
      </div>
      <div class="cg-progress-step" :class="{ active: stepNum === 4, completed: isStepCompleted(4) }">
        <div class="cg-step-circle">4</div>
        <div class="cg-step-label">Text Revision</div>
      </div>
      <div class="cg-progress-step" :class="{ active: stepNum === 5, completed: isStepCompleted(5) }">
        <div class="cg-step-circle">5</div>
        <div class="cg-step-label">Phrase Extraction</div>
      </div>
      <div class="cg-progress-step" :class="{ active: stepNum === 6, completed: isStepCompleted(6) }">
        <div class="cg-step-circle">6</div>
        <div class="cg-step-label">Translation</div>
      </div>
      <div class="cg-progress-step" :class="{ active: stepNum === 7, completed: isStepCompleted(7) }">
        <div class="cg-step-circle">7</div>
        <div class="cg-step-label">Distractors</div>
      </div>
      <div class="cg-progress-step" :class="{ active: stepNum === 8, completed: isStepCompleted(8) }">
        <div class="cg-step-circle">8</div>
        <div class="cg-step-label">Semantic Units</div>
      </div>
      <div class="cg-progress-step" :class="{ active: stepNum === 9, completed: isStepCompleted(9) }">
        <div class="cg-step-circle">9</div>
        <div class="cg-step-label">Test Words</div>
      </div>
      <div class="cg-progress-step" :class="{ active: stepNum === 10, completed: isStepCompleted(10) }">
        <div class="cg-step-circle">10</div>
        <div class="cg-step-label">Export</div>
      </div>
    </div>

    <!-- Step Header -->
    <div class="cg-step-header">
      <h1 class="cg-step-title">Step 6: Translation</h1>
      <p class="cg-step-subtitle">Generate English translations for French phrases with primary selection</p>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="cg-main-content">
      <div class="cg-panel" style="text-align: center;">
        <div class="cg-loading">
          <div class="cg-loading-spinner"></div>
          <span>{{ loadingMessage }}</span>
        </div>
        <div v-if="processingProgress.show" class="cg-progress-info" style="margin-top: 1rem;">
          <p>{{ processingProgress.message }}</p>
          <div class="cg-progress-track">
            <div class="cg-progress-fill" :style="{ width: processingProgress.percentage + '%' }"></div>
          </div>
          <p style="font-size: 0.9em; color: #666;">{{ processingProgress.percentage }}% Complete</p>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div v-else class="cg-main-content">
      <!-- Project Info Display -->
      <div class="cg-panel cg-panel-info">
        <h3>📋 Project Information</h3>
        <div class="cg-info-grid">
          <div class="cg-info-item">
            <span class="cg-info-label">Song:</span>
            <span class="cg-info-value">{{ projectData?.metadata?.title || 'Not set' }} by {{ projectData?.metadata?.artist || 'Unknown' }}</span>
          </div>
          <div class="cg-info-item">
            <span class="cg-info-label">Difficulty:</span>
            <span class="cg-info-value">{{ projectData?.metadata?.difficulty || 'Not set' }}</span>
          </div>
          <div class="cg-info-item">
            <span class="cg-info-label">Phrases to Translate:</span>
            <span class="cg-info-value">{{ totalPhrasesCount }}</span>
          </div>
          <div class="cg-info-item">
            <span class="cg-info-label">Translations Status:</span>
            <span class="cg-info-value">{{ translationsWithPrimary }} / {{ totalPhrasesCount }} completed</span>
          </div>
        </div>
      </div>

      <!-- AI Generation Section -->
      <div v-if="!hasAllTranslations && phrasesForTranslation.length > 0" class="cg-panel">
        <h3>🤖 AI Translation Generation</h3>
        <p>Generate English translations for extracted French phrases using AI.</p>
        
        <div class="cg-button-group">
          <el-button 
            type="primary"
            @click="generateTranslations"
            :loading="isGenerating"
            :disabled="phrasesForTranslation.length === 0"
          >
            🌐 Generate Translations
          </el-button>
          
          <el-button 
            v-if="translatedPhrases.length > 0 && hasAllTranslations"
            @click="regenerateAllTranslations"
            :loading="isGenerating"
          >
            🔄 Regenerate All
          </el-button>
        </div>
      </div>

      <!-- No Phrases Warning -->
      <div v-if="phrasesForTranslation.length === 0" class="cg-panel cg-panel-error">
        <h3>⚠️ No Phrases Found</h3>
        <p>No phrases found for translation. Please complete Step 5 (Phrase Extraction) first.</p>
        <el-button @click="goBack" type="primary">← Go Back to Step 5</el-button>
      </div>

      <!-- Translation Review Section -->
      <div v-if="hasAllTranslations && translatedPhrases.length > 0" class="cg-panel">
        <h3>📝 Translation Review & Primary Selection</h3>
        <p>Review AI-generated translations and select the primary translation for each phrase.</p>
        
        <div class="cg-translation-stats">
          <div class="cg-stat-item">
            <span class="cg-stat-label">Total Phrases:</span>
            <span class="cg-stat-value">{{ totalPhrasesCount }}</span>
          </div>
          <div class="cg-stat-item">
            <span class="cg-stat-label">With Primary:</span>
            <span class="cg-stat-value">{{ translationsWithPrimary }}</span>
          </div>
          <div class="cg-stat-item">
            <span class="cg-stat-label">Remaining:</span>
            <span class="cg-stat-value">{{ totalPhrasesCount - translationsWithPrimary }}</span>
          </div>
        </div>

        <!-- Translation Groups -->
        <div class="cg-translation-groups">
          <div 
            v-for="(group, groupIndex) in translatedPhrases" 
            :key="groupIndex"
            class="cg-translation-group"
          >
            <h4 class="cg-group-title">{{ group.textTitle || `Text Group ${groupIndex + 1}` }}</h4>
            
            <div 
              v-for="(phrase, phraseIndex) in (group.phrases || [])"
              :key="phrase.id"
              class="cg-phrase-translation"
              :class="{ 'has-primary': phrase.primaryTranslation }"
            >
              <div class="cg-phrase-header">
                <div class="cg-phrase-french">
                  <strong>🇫🇷 {{ phrase.originalText }}</strong>
                  <span class="cg-phrase-meta">({{ phrase.wordCount }} words)</span>
                </div>
                <div class="cg-phrase-status">
                  {{ phrase.primaryTranslation ? '✅ Primary Selected' : '⏳ Needs Primary' }}
                </div>
              </div>

              <div v-if="phrase.translations" class="cg-translations-container">
                <!-- Primary Translation Display -->
                <div v-if="phrase.primaryTranslation" class="cg-primary-translation">
                  <div class="cg-translation-label">
                    <strong>🎯 Primary Translation:</strong>
                  </div>
                  <div class="cg-translation-content">
                    <el-input
                      v-model="phrase.primaryTranslation"
                      @change="savePrimaryTranslation(groupIndex, phraseIndex, phrase.primaryTranslation)"
                    />
                  </div>
                </div>

                <!-- Translation Options -->
                <div class="cg-translation-options">
                  <div class="cg-translation-label">
                    <strong>💡 Available Translations:</strong>
                  </div>
                  
                  <div 
                    v-for="(translation, transIndex) in (phrase.translations.alternatives || [])"
                    :key="transIndex"
                    class="cg-translation-option"
                    :class="{ 'is-primary': translation === phrase.primaryTranslation }"
                  >
                    <div class="cg-translation-text">
                      <el-input
                        v-model="phrase.translations.alternatives[transIndex]"
                        @change="saveTranslationEdit(groupIndex, phraseIndex, transIndex, phrase.translations.alternatives[transIndex])"
                      />
                    </div>
                    <div class="cg-translation-actions">
                      <el-button
                        v-if="translation !== phrase.primaryTranslation"
                        size="small"
                        type="primary"
                        @click="setPrimaryTranslation(groupIndex, phraseIndex, translation)"
                      >
                        Set as Primary
                      </el-button>
                      <span v-else class="cg-primary-badge">PRIMARY</span>
                    </div>
                  </div>

                  <!-- Original Primary Option (if it was AI suggested) -->
                  <div 
                    v-if="phrase.translations.primaryTranslation && phrase.translations.primaryTranslation !== phrase.primaryTranslation"
                    class="cg-translation-option"
                  >
                    <div class="cg-translation-text">
                      <el-input
                        :value="phrase.translations.primaryTranslation"
                        readonly
                      />
                    </div>
                    <div class="cg-translation-actions">
                      <el-button
                        size="small"
                        type="primary"
                        @click="setPrimaryTranslation(groupIndex, phraseIndex, phrase.translations.primaryTranslation)"
                      >
                        Set as Primary
                      </el-button>
                    </div>
                  </div>
                </div>

                <!-- Translation Notes -->
                <div v-if="phrase.translations.notes" class="cg-translation-notes">
                  <div class="cg-translation-label">
                    <strong>📝 Notes:</strong>
                  </div>
                  <div class="cg-notes-content">
                    {{ phrase.translations.notes }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Error Display -->
      <div v-if="error" class="cg-panel cg-panel-error">
        <h3>❌ Error</h3>
        <p>{{ error }}</p>
        <el-button @click="error = ''" size="small">Clear Error</el-button>
      </div>
    </div>

    <!-- Bottom Navigation -->
    <div class="cg-bottom-nav">
      <div class="cg-nav-left">
        <el-button class="cg-btn-secondary" @click="goBack">
          ← Previous
        </el-button>
      </div>
      <div class="cg-nav-right">
        <el-button 
          type="primary" 
          class="cg-btn-primary"
          @click="completeStep"
          :disabled="!canProceed"
          :loading="isCompleting"
        >
          Suivant →
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

console.log('🎯 STEP6: Component initializing')

// Step configuration
const stepNum = 6
const router = useRouter()

// Reactive state
const isLoading = ref(true)
const loadingMessage = ref('Loading project data...')
const isGenerating = ref(false)
const isCompleting = ref(false)
const error = ref('')

const projectData = ref({})
const extractedPhrases = ref([])
const translatedPhrases = ref([])

// Processing progress tracking
const processingProgress = ref({
  show: false,
  message: '',
  percentage: 0
})

// Component lifecycle
onMounted(async () => {
  console.log('🎯 STEP6: Component mounted, starting initialization')
  await loadProjectData()
})

// Computed properties
const totalPhrasesCount = computed(() => {
  let count = 0
  // Count from translatedPhrases since that's our working data structure
  translatedPhrases.value.forEach(group => {
    if (group.phrases && Array.isArray(group.phrases)) {
      count += group.phrases.length
    }
  })
  console.log('📊 STEP6: Total phrases count:', count)
  return count
})

const phrasesForTranslation = computed(() => {
  const phrases = []
  // Use translatedPhrases as our working data structure
  translatedPhrases.value.forEach((group, groupIndex) => {
    if (group.phrases && Array.isArray(group.phrases)) {
      group.phrases.forEach((phrase, phraseIndex) => {
        phrases.push({
          ...phrase,
          groupIndex,
          phraseIndex,
          textTitle: group.textTitle || `Text Group ${groupIndex + 1}`
        })
      })
    }
  })
  console.log('📊 STEP6: Phrases for translation:', phrases.length)
  return phrases
})

const translationsWithPrimary = computed(() => {
  let count = 0
  translatedPhrases.value.forEach(group => {
    if (group.phrases && Array.isArray(group.phrases)) {
      group.phrases.forEach(phrase => {
        if (phrase.primaryTranslation) {
          count++
        }
      })
    }
  })
  console.log('📊 STEP6: Translations with primary:', count)
  return count
})

const hasAllTranslations = computed(() => {
  if (translatedPhrases.value.length === 0) return false
  
  return translatedPhrases.value.every(group => 
    group.phrases && group.phrases.every(phrase => 
      phrase.translations && (phrase.translations.primaryTranslation || phrase.translations.alternatives)
    )
  )
})

const canProceed = computed(() => {
  const hasTranslations = translatedPhrases.value.length > 0
  const allHavePrimary = translationsWithPrimary.value === totalPhrasesCount.value
  console.log('🧭 STEP6: Can proceed check:', { hasTranslations, allHavePrimary, withPrimary: translationsWithPrimary.value, total: totalPhrasesCount.value })
  return hasTranslations && allHavePrimary
})

// Step completion tracking
const isStepCompleted = (step) => {
  return projectData.value?.metadata?.completedSteps?.[step] || false
}

// Load project data
const loadProjectData = async () => {
  try {
    console.log('📖 STEP6: Loading project data from current.json')
    loadingMessage.value = 'Loading project data...'
    
    const response = await window.electronAPI.loadCurrentProject()
    
    if (!response.success) {
      throw new Error(response.error || 'Failed to load project data')
    }
    
    if (!response.data) {
      throw new Error('No project data found')
    }
    
    console.log('✅ STEP6: Project data loaded successfully')
    console.log('📊 STEP6: Project data keys:', Object.keys(response.data))
    
    projectData.value = response.data
    
    // Load extracted phrases from Step 5
    if (response.data.extractedPhrases && Array.isArray(response.data.extractedPhrases)) {
      extractedPhrases.value = response.data.extractedPhrases
      console.log('📋 STEP6: Extracted phrases loaded:', extractedPhrases.value.length, 'groups')
    } else {
      console.warn('⚠️ STEP6: No extracted phrases found - Step 5 may not be completed')
      error.value = 'No phrases found. Please complete Step 5 first.'
      return
    }
    
    // Load existing translations if they exist (smart loading)
    if (response.data.translatedPhrases && Array.isArray(response.data.translatedPhrases)) {
      translatedPhrases.value = response.data.translatedPhrases
      console.log('🧠 STEP6: Smart loading - existing translations found:', translatedPhrases.value.length, 'groups')
      console.log('📊 STEP6: Existing translations with primary:', translationsWithPrimary.value)
    } else {
      console.log('📝 STEP6: No existing translations - fresh start')
      // Initialize translated phrases structure from extracted phrases
      translatedPhrases.value = JSON.parse(JSON.stringify(extractedPhrases.value))
    }
    
  } catch (err) {
    console.error('❌ STEP6: Error loading project data:', err)
    error.value = `Failed to load project: ${err.message}`
  } finally {
    isLoading.value = false
    loadingMessage.value = ''
  }
}

// Generate translations using AI
const generateTranslations = async () => {
  console.log('🤖 STEP6: Starting translation generation')
  
  if (phrasesForTranslation.value.length === 0) {
    console.warn('⚠️ STEP6: No phrases to translate')
    ElMessage.warning('No phrases found for translation')
    return
  }
  
  isGenerating.value = true
  processingProgress.value.show = true
  
  try {
    console.log('📊 STEP6: Processing', phrasesForTranslation.value.length, 'phrases for translation')
    
    // Batch processing configuration
    const BATCH_SIZE = 10
    const phrases = phrasesForTranslation.value
    const totalBatches = Math.ceil(phrases.length / BATCH_SIZE)
    
    console.log('📦 STEP6: Batch processing setup - Batch size:', BATCH_SIZE, 'Total batches:', totalBatches)
    
    let processedPhrases = 0
    
    // Process in batches
    for (let batchIndex = 0; batchIndex < totalBatches; batchIndex++) {
      const batchStart = batchIndex * BATCH_SIZE
      const batchEnd = Math.min(batchStart + BATCH_SIZE, phrases.length)
      const batch = phrases.slice(batchStart, batchEnd)
      
      console.log(`📦 STEP6: Processing batch ${batchIndex + 1}/${totalBatches} (${batch.length} phrases)`)
      
      processingProgress.value.message = `Processing batch ${batchIndex + 1} of ${totalBatches}...`
      processingProgress.value.percentage = Math.round((batchIndex / totalBatches) * 100)
      
      // Prepare batch data for AI
      const batchData = batch.map(phrase => ({
        phraseId: phrase.id,
        originalText: phrase.originalText,
        wordCount: phrase.wordCount,
        context: phrase.context || 'general'
      }))
      
      console.log('🤖 STEP6: Calling AI for batch translation:', batchData.length, 'phrases')
      
      // Load translation prompt
      const promptResponse = await window.electronAPI.readPromptFile('step6_translation')
      if (!promptResponse.success) {
        throw new Error('Failed to load translation prompt: ' + promptResponse.error)
      }
      
      console.log('📝 STEP6: Translation prompt loaded successfully')
      
      // Prepare prompt variables
      const promptVariables = {
        PHRASES_TO_TRANSLATE: JSON.stringify(batchData, null, 2),
        DIFFICULTY_LEVEL: projectData.value.metadata?.difficulty || 'beginner',
        TARGET_AUDIENCE: 'English speakers learning French',
        BATCH_NUMBER: batchIndex + 1,
        TOTAL_BATCHES: totalBatches
      }
      
      // Process prompt with variables and add JSON formatting instructions
      let processedPrompt = promptResponse.content
      Object.entries(promptVariables).forEach(([key, value]) => {
        const placeholder = `{{${key}}}`
        processedPrompt = processedPrompt.replace(new RegExp(placeholder, 'g'), value)
      })
      
      // CRITICAL: Add explicit JSON formatting instructions (missing from prompt file)
      processedPrompt += `\n\nCRITICAL FORMATTING INSTRUCTIONS:
- Return ONLY a valid JSON array, no additional text or explanations
- Each object must have: phraseId, originalFrench, primaryTranslation, alternatives, notes
- alternatives must be an array of 2-3 strings
- Do not include markdown formatting or code blocks
- Start directly with [ and end with ]

EXAMPLE FORMAT:
[
  {
    "phraseId": "phrase_1",
    "originalFrench": "Comment allez-vous?",
    "primaryTranslation": "How are you?",
    "alternatives": ["How are you doing?", "How are things?"],
    "notes": ""
  }
]

INPUT DATA TO TRANSLATE:
${JSON.stringify(batchData, null, 2)}`
      
      console.log('📊 STEP6: Processed prompt length:', processedPrompt.length)
      
      // Call Claude API
      const requestData = {
        stepName: 'translation_batch',
        prompt: processedPrompt,
        variables: promptVariables
      }
      
      console.log('🤖 STEP6: Calling Claude API for batch translation...')
      const response = await window.electronAPI.callClaude(requestData)
      
      if (!response.success) {
        throw new Error(`Batch ${batchIndex + 1} translation failed: ${response.error}`)
      }
      
      // Parse AI response
      let batchTranslations = null
      try {
        console.log('📊 STEP6: Parsing batch translation response...')
        batchTranslations = JSON.parse(response.content)
        console.log('✅ STEP6: Batch translation parsing successful')
        
        if (!Array.isArray(batchTranslations)) {
          throw new Error('AI response is not an array')
        }
        
      } catch (parseError) {
        console.error('❌ STEP6: Failed to parse batch translation response:', parseError)
        throw new Error(`Failed to parse batch ${batchIndex + 1} translations: ${parseError.message}`)
      }
      
      // Apply translations to translatedPhrases
      console.log('📊 STEP6: Applying', batchTranslations.length, 'translations to data structure')
      
      batchTranslations.forEach(translation => {
        const phrase = batch.find(p => p.id === translation.phraseId)
        if (phrase) {
          const groupIndex = phrase.groupIndex
          const phraseIndex = phrase.phraseIndex
          
          if (translatedPhrases.value[groupIndex] && translatedPhrases.value[groupIndex].phrases[phraseIndex]) {
            // Store all translation data
            translatedPhrases.value[groupIndex].phrases[phraseIndex].translations = {
              primaryTranslation: translation.primaryTranslation,
              alternatives: translation.alternatives || [],
              notes: translation.notes || ''
            }
            
            // Set the AI-suggested primary as the initial selection
            translatedPhrases.value[groupIndex].phrases[phraseIndex].primaryTranslation = translation.primaryTranslation
            
            console.log('✅ STEP6: Applied translation for phrase:', translation.phraseId)
          }
        }
      })
      
      processedPhrases += batch.length
      console.log('📈 STEP6: Progress update - processed:', processedPhrases, '/', phrases.length)
    }
    
    processingProgress.value.message = 'Finalizing translations...'
    processingProgress.value.percentage = 100
    
    console.log('✅ STEP6: All batches processed successfully')
    
    // Auto-save immediately after AI processing (following reference document)
    await saveTranslations()
    
    ElMessage.success(`Successfully generated translations for ${phrases.length} phrases`)
    
  } catch (err) {
    console.error('❌ STEP6: Translation generation failed:', err)
    error.value = `Translation generation failed: ${err.message}`
    ElMessage.error('Translation generation failed: ' + err.message)
  } finally {
    isGenerating.value = false
    processingProgress.value.show = false
    processingProgress.value.message = ''
    processingProgress.value.percentage = 0
  }
}

// Regenerate all translations
const regenerateAllTranslations = async () => {
  console.log('🔄 STEP6: Regenerating all translations')
  
  // Clear existing translations
  translatedPhrases.value.forEach(group => {
    if (group.phrases) {
      group.phrases.forEach(phrase => {
        delete phrase.translations
        delete phrase.primaryTranslation
      })
    }
  })
  
  console.log('🗑️ STEP6: Cleared existing translations')
  
  await generateTranslations()
}

// Set primary translation
const setPrimaryTranslation = (groupIndex, phraseIndex, translation) => {
  console.log('🎯 STEP6: Setting primary translation:', { groupIndex, phraseIndex, translation })
  
  if (translatedPhrases.value[groupIndex] && translatedPhrases.value[groupIndex].phrases[phraseIndex]) {
    translatedPhrases.value[groupIndex].phrases[phraseIndex].primaryTranslation = translation
    console.log('✅ STEP6: Primary translation set successfully')
    
    // Auto-save the change
    saveTranslations()
  }
}

// Save primary translation edit
const savePrimaryTranslation = (groupIndex, phraseIndex, translation) => {
  console.log('💾 STEP6: Saving primary translation edit:', { groupIndex, phraseIndex, translation })
  
  if (translatedPhrases.value[groupIndex] && translatedPhrases.value[groupIndex].phrases[phraseIndex]) {
    translatedPhrases.value[groupIndex].phrases[phraseIndex].primaryTranslation = translation
    console.log('✅ STEP6: Primary translation edit saved')
    
    // Auto-save the change
    saveTranslations()
  }
}

// Save translation edit
const saveTranslationEdit = (groupIndex, phraseIndex, translationIndex, newTranslation) => {
  console.log('💾 STEP6: Saving translation edit:', { groupIndex, phraseIndex, translationIndex, newTranslation })
  
  if (translatedPhrases.value[groupIndex] && 
      translatedPhrases.value[groupIndex].phrases[phraseIndex] &&
      translatedPhrases.value[groupIndex].phrases[phraseIndex].translations &&
      translatedPhrases.value[groupIndex].phrases[phraseIndex].translations.alternatives) {
    
    translatedPhrases.value[groupIndex].phrases[phraseIndex].translations.alternatives[translationIndex] = newTranslation
    console.log('✅ STEP6: Translation edit saved')
    
    // Auto-save the change
    saveTranslations()
  }
}

// Auto-save translations (following Step 2 pattern)
const saveTranslations = async () => {
  console.log('💾 STEP6: Auto-saving translations to current.json')
  
  try {
    // CRITICAL: Load existing data to preserve other steps (following reference document)
    console.log('📖 STEP6: Loading existing project data to preserve other steps')
    const existingData = await window.electronAPI.loadCurrentProject()
    
    let baseProjectData = {}
    if (existingData.success && existingData.data) {
      baseProjectData = existingData.data
      console.log('✅ STEP6: Existing project data loaded - preserving other steps')
      console.log('📊 STEP6: Existing data keys:', Object.keys(baseProjectData))
    } else {
      console.log('📝 STEP6: No existing data - using current project data')
      baseProjectData = JSON.parse(JSON.stringify(projectData.value))
    }
    
    // CRITICAL: Convert Vue reactive data to plain objects for serialization (per reference document)
    console.log('📊 STEP6: Converting reactive data to plain objects')
    const translationsData = JSON.parse(JSON.stringify(translatedPhrases.value))
    
    // CRITICAL: Merge data preserving ALL existing fields (following reference document)
    const updatedProjectData = {
      ...baseProjectData, // Preserve ALL existing data
      translatedPhrases: translationsData, // Add/update Step 6 data
      metadata: {
        ...baseProjectData.metadata,
        completedSteps: {
          ...baseProjectData.metadata?.completedSteps,
          6: {
            completed: hasAllTranslations.value && translationsWithPrimary.value === totalPhrasesCount.value,
            completedAt: new Date().toISOString(),
            stepName: 'Translation',
            dataCount: translationsWithPrimary.value,
            totalPhrases: totalPhrasesCount.value
          }
        },
        lastUpdated: new Date().toISOString()
      }
    }
    
    console.log('📊 STEP6: Data preservation check:', {
      originalKeys: Object.keys(baseProjectData),
      updatedKeys: Object.keys(updatedProjectData),
      translatedPhrasesCount: translationsData.length,
      translationsWithPrimary: translationsWithPrimary.value
    })
    
    // Save to file
    const saveResponse = await window.electronAPI.saveCurrentProject(updatedProjectData)
    
    if (!saveResponse.success) {
      throw new Error(saveResponse.error || 'Failed to save translations')
    }
    
    console.log('✅ STEP6: Translations auto-saved successfully')
    console.log('📁 STEP6: Saved to:', saveResponse.filePath)
    
    // Update local project data
    projectData.value = updatedProjectData
    
  } catch (err) {
    console.error('❌ STEP6: Auto-save failed:', err)
    ElMessage.error('Failed to save translations: ' + err.message)
  }
}

// Navigation functions
const goBack = () => {
  console.log('🧭 STEP6: Navigating back to Step 5')
  router.push('/step5')
}

const completeStep = async () => {
  console.log('🎯 STEP6: Completing Step 6')
  
  if (!canProceed.value) {
    console.warn('⚠️ STEP6: Cannot proceed - not all translations have primary selections')
    ElMessage.warning('Please ensure all phrases have primary translations selected')
    return
  }
  
  isCompleting.value = true
  
  try {
    // Final save with completion status
    await saveTranslations()
    
    console.log('✅ STEP6: Step 6 completed successfully')
    console.log('📊 STEP6: Final stats:', {
      totalPhrases: totalPhrasesCount.value,
      withPrimary: translationsWithPrimary.value,
      completionRate: Math.round((translationsWithPrimary.value / totalPhrasesCount.value) * 100)
    })
    
    ElMessage.success(`Step 6 completed! ${translationsWithPrimary.value} phrases translated`)
    
    // Navigate to Step 7
    console.log('🧭 STEP6: Navigating to Step 7')
    router.push('/step7')
    
  } catch (err) {
    console.error('❌ STEP6: Step completion failed:', err)
    ElMessage.error('Failed to complete step: ' + err.message)
  } finally {
    isCompleting.value = false
  }
}
</script>

<style scoped>
.cg-step-container {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 2rem;
}

.cg-project-file {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: white;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 2rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.cg-file-icon {
  font-size: 2rem;
}

.cg-file-details {
  display: flex;
  flex-direction: column;
}

.cg-file-label {
  font-weight: 600;
  color: #333;
}

.cg-file-path {
  color: #666;
  font-size: 0.9rem;
}

.cg-progress-bar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 2rem;
  gap: 0.5rem;
  overflow-x: auto;
  padding: 1rem 0;
}

.cg-progress-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  min-width: 80px;
  opacity: 0.5;
  transition: opacity 0.3s;
}

.cg-progress-step.active {
  opacity: 1;
}

.cg-progress-step.completed {
  opacity: 0.8;
}

.cg-step-circle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  color: #666;
}

.cg-progress-step.active .cg-step-circle {
  background: #409eff;
  color: white;
}

.cg-progress-step.completed .cg-step-circle {
  background: #67c23a;
  color: white;
}

.cg-step-label {
  font-size: 0.8rem;
  text-align: center;
  color: #666;
}

.cg-progress-step.active .cg-step-label {
  color: #409eff;
  font-weight: 600;
}

.cg-step-header {
  text-align: center;
  margin-bottom: 2rem;
}

.cg-step-title {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
  color: #333;
}

.cg-step-subtitle {
  font-size: 1.1rem;
  color: #666;
  margin: 0;
}

.cg-main-content {
  max-width: 1200px;
  margin: 0 auto;
}

.cg-panel {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  margin-bottom: 2rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.cg-panel h3 {
  margin-top: 0;
  margin-bottom: 1rem;
  color: #333;
}

.cg-panel-info {
  background: #f0f9ff;
  border-left: 4px solid #409eff;
}

.cg-panel-error {
  background: #fef2f2;
  border-left: 4px solid #f56565;
}

.cg-info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

.cg-info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
}

.cg-info-label {
  font-weight: 600;
  color: #666;
}

.cg-info-value {
  color: #333;
}

.cg-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 2rem;
}

.cg-loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #409eff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.cg-progress-info {
  max-width: 400px;
  margin: 0 auto;
}

.cg-progress-track {
  width: 100%;
  height: 8px;
  background: #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
  margin: 0.5rem 0;
}

.cg-progress-fill {
  height: 100%;
  background: #409eff;
  transition: width 0.3s ease;
}

.cg-warning {
  background: #fffbeb;
  border: 1px solid #fed7aa;
  border-radius: 4px;
  padding: 1rem;
  margin-top: 1rem;
}

.cg-button-group {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.cg-translation-stats {
  display: flex;
  gap: 2rem;
  margin-bottom: 2rem;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 6px;
}

.cg-stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.cg-stat-label {
  font-size: 0.9rem;
  color: #666;
}

.cg-stat-value {
  font-size: 1.5rem;
  font-weight: bold;
  color: #333;
}

.cg-translation-groups {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.cg-translation-group {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
}

.cg-group-title {
  background: #f8fafc;
  padding: 1rem;
  margin: 0;
  border-bottom: 1px solid #e0e0e0;
  font-size: 1.1rem;
  font-weight: 600;
  color: #333;
}

.cg-phrase-translation {
  padding: 1.5rem;
  border-bottom: 1px solid #f0f0f0;
}

.cg-phrase-translation:last-child {
  border-bottom: none;
}

.cg-phrase-translation.has-primary {
  background: #f0fff4;
}

.cg-phrase-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.cg-phrase-french strong {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #333; /* or any dark color */
}

.cg-phrase-meta {
  font-size: 0.9rem;
  color: #666;
  font-weight: normal;
}

.cg-phrase-status {
  font-size: 0.9rem;
  font-weight: 600;
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
}

.cg-phrase-translation.has-primary .cg-phrase-status {
  background: #dcfce7;
  color: #166534;
}

.cg-phrase-translation:not(.has-primary) .cg-phrase-status {
  background: #fef3c7;
  color: #92400e;
}

.cg-translations-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.cg-primary-translation {
  background: #f0fff4;
  border: 2px solid #22c55e;
  border-radius: 6px;
  padding: 1rem;
}

.cg-translation-label {
  font-size: 0.9rem;
  font-weight: 600;
  color: #333;
  margin-bottom: 0.5rem;
}

.cg-translation-content {
  width: 100%;
}

.cg-translation-options {
  background: #f8fafc;
  border-radius: 6px;
  padding: 1rem;
}

.cg-translation-option {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.75rem;
  padding: 0.75rem;
  background: white;
  border-radius: 4px;
  border: 1px solid #e0e0e0;
}

.cg-translation-option.is-primary {
  background: #f0fff4;
  border-color: #22c55e;
}

.cg-translation-option:last-child {
  margin-bottom: 0;
}

.cg-translation-text {
  flex: 1;
}

.cg-translation-actions {
  flex-shrink: 0;
}

.cg-primary-badge {
  background: #22c55e;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 600;
}

.cg-translation-notes {
  background: #fefce8;
  border: 1px solid #fde047;
  border-radius: 4px;
  padding: 1rem;
}

.cg-notes-content {
  color: #333;
  font-style: italic;
}

.cg-bottom-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 3rem;
  padding: 2rem 0;
}

.cg-nav-left, .cg-nav-right {
  display: flex;
  gap: 1rem;
}

.cg-btn-primary {
  background: #409eff;
  border-color: #409eff;
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
}

.cg-btn-secondary {
  background: #f0f0f0;
  border-color: #d0d0d0;
  color: #333;
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
}

.cg-btn-primary:hover {
  background: #66b1ff;
  border-color: #66b1ff;
}

.cg-btn-secondary:hover {
  background: #e0e0e0;
  border-color: #c0c0c0;
}
</style>