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
      <div class="cg-progress-step" :class="{ active: stepNum === 1 }">
        <div class="cg-step-circle">1</div>
        <div class="cg-step-label">Project Setup</div>
      </div>
      <div class="cg-progress-step" :class="{ active: stepNum === 2 }">
        <div class="cg-step-circle">2</div>
        <div class="cg-step-label">Word Extraction</div>
      </div>
      <div class="cg-progress-step" :class="{ active: stepNum === 3 }">
        <div class="cg-step-circle">3</div>
        <div class="cg-step-label">Text Generation</div>
      </div>
      <div class="cg-progress-step" :class="{ active: stepNum === 4 }">
        <div class="cg-step-circle">4</div>
        <div class="cg-step-label">Text Revision</div>
      </div>
      <div class="cg-progress-step" :class="{ active: stepNum === 5 }">
        <div class="cg-step-circle">5</div>
        <div class="cg-step-label">Phrase Extraction</div>
      </div>
      <div class="cg-progress-step" :class="{ active: stepNum === 6 }">
        <div class="cg-step-circle">6</div>
        <div class="cg-step-label">Translation</div>
      </div>
      <div class="cg-progress-step" :class="{ active: stepNum === 7 }">
        <div class="cg-step-circle">7</div>
        <div class="cg-step-label">Distractors</div>
      </div>
      <div class="cg-progress-step" :class="{ active: stepNum === 8 }">
        <div class="cg-step-circle">8</div>
        <div class="cg-step-label">Semantic Units</div>
      </div>
      <div class="cg-progress-step" :class="{ active: stepNum === 9 }">
        <div class="cg-step-circle">9</div>
        <div class="cg-step-label">Test Words</div>
      </div>
      <div class="cg-progress-step" :class="{ active: stepNum === 10 }">
        <div class="cg-step-circle">10</div>
        <div class="cg-step-label">Export</div>
      </div>
    </div>

    <!-- Step Header -->
    <div class="cg-step-header">
      <h1 class="cg-step-title">Step 3: Text Generation</h1>
      <p class="cg-step-subtitle">Generate educational French texts using extracted vocabulary</p>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="cg-main-content">
      <div class="cg-panel" style="text-align: center;">
        <div class="cg-loading">
          <div class="cg-loading-spinner"></div>
          <span>{{ loadingMessage }}</span>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div v-else class="cg-main-content">
      <!-- Project Info Display -->
      <div v-if="projectData" class="cg-panel" style="margin-bottom: 2rem;">
        <div class="cg-panel-header">
          <span class="cg-panel-icon">📄</span>
          <h3 class="cg-panel-title">Project Information</h3>
        </div>
        <div class="cg-summary-content">
          <div class="cg-summary-item">
            <strong>Project:</strong> {{ projectData.metadata?.projectName }}
          </div>
          <div class="cg-summary-item">
            <strong>Song:</strong> {{ projectData.metadata?.songTitle }} - {{ projectData.metadata?.artist }}
          </div>
          <div class="cg-summary-item">
            <strong>Level:</strong> {{ projectData.metadata?.difficulty }}
          </div>
          <div class="cg-summary-item">
            <strong>Available Words:</strong> {{ availableWords.length }} words
          </div>
        </div>
      </div>

      <!-- Smart Loading Status -->
      <div v-if="loadingDecision" class="cg-panel" style="margin-bottom: 2rem;">
        <div class="cg-panel-header">
          <span class="cg-panel-icon">🧠</span>
          <h3 class="cg-panel-title">Smart Loading Status</h3>
        </div>
        <div class="smart-loading-info">
          <div class="loading-decision">
            <strong>Decision:</strong> {{ formatLoadingDecision(loadingDecision) }}
          </div>
          <div class="processing-status">
            <strong>AI Processing needed:</strong> {{ needsProcessing ? '🤖 Yes - will generate texts' : '⚡ No - using cached texts' }}
          </div>
          <div v-if="!needsProcessing && generatedTexts.length > 0" class="cache-info">
            <strong>Cached texts:</strong> {{ generatedTexts.length }} texts ({{ vocabularyCoverage }}% vocabulary coverage)
          </div>
        </div>
      </div>

      <!-- Vocabulary Overview -->
      <div v-if="availableWords.length > 0" class="cg-panel" style="margin-bottom: 2rem;">
        <div class="cg-panel-header">
          <span class="cg-panel-icon">📝</span>
          <h3 class="cg-panel-title">Vocabulary Overview</h3>
        </div>
        <div class="vocabulary-overview">
          <div class="vocab-stats">
            <div class="stat-item">
              <span class="stat-label">Total Words:</span>
              <span class="stat-value">{{ availableWords.length }}</span>
            </div>
            <div class="stat-item" v-for="(count, type) in vocabularyByType" :key="type">
              <span class="stat-label">{{ capitalize(type) }}s:</span>
              <span class="stat-value">{{ count }}</span>
            </div>
          </div>
          <div class="vocab-preview">
            <div class="word-tags">
              <span 
                v-for="word in availableWords.slice(0, 15)" 
                :key="word.id"
                class="word-tag"
                :class="`type-${word.type}`"
              >
                {{ word.text }}
              </span>
              <span v-if="availableWords.length > 15" class="word-tag more">
                +{{ availableWords.length - 15 }} more...
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Generation Controls -->
      <div v-if="needsProcessing && generatedTexts.length === 0" class="cg-panel" style="text-align: center; margin-bottom: 2rem;">
        <div class="cg-panel-header">
          <span class="cg-panel-icon">🤖</span>
          <h3 class="cg-panel-title">AI Text Generation</h3>
        </div>
        <p style="margin-bottom: 1rem; color: var(--cg-text-secondary);">
          Click below to generate educational French texts using the extracted vocabulary
        </p>
        <div style="margin-bottom: 1rem;">
          <div class="generation-info">
            <p><strong>Process:</strong></p>
            <p>1. Group vocabulary by semantic themes</p>
            <p>2. Select appropriate contexts for each group</p>
            <p>3. Generate natural French texts (4-8 lines, 4-10 words per line)</p>
            <p>4. Ensure all vocabulary words are used naturally</p>
          </div>
        </div>
        <el-button 
          type="primary" 
          size="large"
          class="cg-btn-primary"
          @click="generateTexts"
          :loading="isGenerating"
          :disabled="!canStartGeneration"
        >
          ✨ Generate Texts with AI
        </el-button>
      </div>

      <!-- Generated Texts Display -->
      <div v-if="generatedTexts.length > 0" class="generated-texts-container">
        <div class="cg-panel" style="margin-bottom: 2rem;">
          <div class="cg-panel-header">
            <span class="cg-panel-icon">📚</span>
            <h3 class="cg-panel-title">Generated Educational Texts ({{ generatedTexts.length }})</h3>
            <div style="margin-left: auto;">
              <el-button @click="regenerateTexts" :loading="isGenerating" size="small" v-if="needsProcessing">
                🔄 Regenerate All
              </el-button>
            </div>
          </div>
        </div>

        <!-- Text Cards -->
        <div class="text-grid">
          <div v-for="text in generatedTexts" :key="text.id" class="text-card">
            <div class="text-header">
              <h4 class="text-title">{{ text.title }}</h4>
              <div class="text-meta">
                <span class="text-format">{{ text.format }}</span>
                <span class="text-context">{{ text.contextType }}</span>
              </div>
            </div>
            
            <div class="text-content">
              <div v-for="(line, index) in text.content" :key="index" class="text-line">
                {{ line }}
              </div>
            </div>
            
            <div class="text-stats">
              <div class="stat">
                <span class="stat-label">Lines:</span>
                <span class="stat-value">{{ text.lineCount }}</span>
              </div>
              <div class="stat">
                <span class="stat-label">Words:</span>
                <span class="stat-value">{{ text.wordCount }}</span>
              </div>
              <div class="stat">
                <span class="stat-label">Vocabulary Used:</span>
                <span class="stat-value">{{ (text.vocabularyUsed || []).length }}</span>
              </div>
            </div>
            
            <div class="text-vocabulary">
              <div class="vocab-used">
                <span 
                  v-for="word in (text.vocabularyUsed || [])"
                  :key="word"
                  class="vocab-word"
                >
                  {{ word }}
                </span>
              </div>
            </div>
            
            <div class="text-actions">
              <el-button @click="regenerateText(text.id)" size="small" :loading="isGenerating">
                🔄 Regenerate
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <!-- Generation Summary -->
      <div v-if="generatedTexts.length > 0" class="cg-project-summary">
        <div class="cg-panel-header">
          <span class="cg-panel-icon">📊</span>
          <h3 class="cg-panel-title">Generation Summary</h3>
        </div>
        
        <div class="cg-summary-content">
          <div class="cg-summary-item">
            <strong>Texts Generated:</strong> {{ generatedTexts.length }}
          </div>
          <div class="cg-summary-item">
            <strong>Total Lines:</strong> {{ totalLines }}
          </div>
          <div class="cg-summary-item">
            <strong>Total Words:</strong> {{ totalWords }}
          </div>
          <div class="cg-summary-item">
            <strong>Vocabulary Coverage:</strong> {{ vocabularyCoverage }}%
          </div>
          <div class="cg-summary-item">
            <strong>Average Lines per Text:</strong> {{ averageLinesPerText }}
          </div>
          <div class="cg-summary-item">
            <strong>Ready for Next Step:</strong> {{ canProceed ? '✅ Yes' : '⚠️ Need at least 50% coverage' }}
          </div>
        </div>

        <!-- Control Buttons -->
        <div style="text-align: center; margin-top: 1rem; display: flex; gap: 1rem; justify-content: center;">
          <el-button @click="showDataPreview = !showDataPreview">
            {{ showDataPreview ? '🙈 Hide' : '👁️ Show' }} Data
          </el-button>
          <el-button @click="debugCanProceed" type="info" size="small">
            🔍 Debug Button Status
          </el-button>
          <el-button @click="debugVocabularyCoverage" type="warning" size="small">
            🎯 Debug Vocabulary Coverage
          </el-button>
        </div>
      </div>

      <!-- Data Preview Panel -->
      <div v-if="showDataPreview && generatedTexts.length > 0" class="cg-panel" style="margin-top: 2rem;">
        <div class="cg-panel-header">
          <span class="cg-panel-icon">🔍</span>
          <h3 class="cg-panel-title">Text Generation Data Preview</h3>
        </div>
        <pre class="cg-data-preview">{{ JSON.stringify({ 
          generatedTexts: generatedTexts.slice(0, 2) 
        }, null, 2) }}</pre>
      </div>

      <!-- Error Display -->
      <div v-if="error" class="cg-error" style="margin-top: 1rem;">
        <strong>Error:</strong> {{ error }}
        <br>
        <div style="margin-top: 1rem; display: flex; gap: 1rem;">
          <el-button @click="error = null; loadProjectData()">
            🔄 Retry Loading
          </el-button>
          <el-button @click="goBack">
            ← Go Back to Step 2
          </el-button>
        </div>
      </div>
    </div>

    <!-- Bottom Navigation -->
    <div class="cg-bottom-nav">
      <div class="cg-nav-left">
        <el-button @click="goBack">← Précédent</el-button>
      </div>
      <div class="cg-nav-center">
        <span class="cg-step-indicator">Étape {{ stepNum }} sur 10</span>
      </div>
      <div class="cg-nav-right">
        <el-button 
          v-if="canProceed !== undefined"
          type="primary" 
          class="cg-btn-primary"
          @click="completeStep"
          :disabled="!canProceed"
          :loading="isCompleting"
        >
          {{ stepNum === 10 ? 'Terminer' : 'Suivant →' }}
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { smartLoadProjectData, saveCurrentProject, hasDataChanged } from '@utils/fileUtils'

console.log('🎯 STEP3: Component initializing with FINAL COMPLETE VERSION')

// Step configuration
const stepNum = 3
const router = useRouter()
const route = useRoute()

// Loading states
const isLoading = ref(true)
const isGenerating = ref(false)
const isCompleting = ref(false)
const loadingMessage = ref('Loading project data...')
const showDataPreview = ref(false)
const error = ref(null)

// Smart Loading state
const needsProcessing = ref(false)
const loadingDecision = ref(null)
const originalData = ref(null)

// Project data
const projectData = ref(null)
const availableWords = ref([])
const generatedTexts = ref([])

// Computed properties
const vocabularyByType = computed(() => {
  const types = {}
  availableWords.value.forEach(word => {
    types[word.type] = (types[word.type] || 0) + 1
  })
  return types
})

const totalLines = computed(() => {
  return generatedTexts.value.reduce((sum, text) => sum + (text.lineCount || 0), 0)
})

const totalWords = computed(() => {
  return generatedTexts.value.reduce((sum, text) => sum + (text.wordCount || 0), 0)
})

const vocabularyCoverage = computed(() => {
  if (availableWords.value.length === 0) return 0
  const usedWords = new Set()
  generatedTexts.value.forEach(text => {
    const vocabArray = text.vocabularyUsed || []
    vocabArray.forEach(word => usedWords.add(word))
  })
  return Math.round((usedWords.size / availableWords.value.length) * 100)
})

const averageLinesPerText = computed(() => {
  if (generatedTexts.value.length === 0) return 0
  return Math.round(totalLines.value / generatedTexts.value.length * 10) / 10
})

const canStartGeneration = computed(() => {
  return availableWords.value.length >= 5 && projectData.value?.lyrics
})

const canProceed = computed(() => {
  const hasTexts = generatedTexts.value.length > 0
  const coverage = vocabularyCoverage.value
  const minCoverage = 50 // Lowered from 70% to 50% for more realistic threshold
  const canProceedValue = hasTexts && coverage >= minCoverage
  
  console.log('🔍 STEP3: canProceed check:', {
    hasTexts: hasTexts,
    textsCount: generatedTexts.value.length,
    vocabularyCoverage: coverage + '%',
    minRequired: minCoverage + '%',
    canProceed: canProceedValue
  })
  
  return canProceedValue
})

// Smart Loading implementation
const loadProjectData = async () => {
  console.log('🧠 STEP3: Starting Smart Loading process')
  isLoading.value = true
  loadingMessage.value = 'Loading project data with Smart Loading...'
  error.value = null
  
  try {
    // Get any session data from router
    const sessionData = route.query.data ? JSON.parse(route.query.data) : null
    console.log('📊 STEP3: Session data from router:', !!sessionData)
    
    // Smart Loading comparison
    const smartResult = await smartLoadProjectData(sessionData)
    console.log('🧠 STEP3: Smart Loading result:', smartResult.loadingDecision)
    
    // Store Smart Loading results
    needsProcessing.value = smartResult.needsProcessing
    loadingDecision.value = smartResult.loadingDecision
    originalData.value = smartResult.projectData
    projectData.value = smartResult.projectData
    
    // Load available vocabulary from Step 2
    if (projectData.value?.vocabulary?.wordsToUse) {
      availableWords.value = projectData.value.vocabulary.wordsToUse
      console.log('✅ STEP3: Loaded vocabulary:', availableWords.value.length, 'words')
    } else {
      console.warn('⚠️ STEP3: No vocabulary data found')
      error.value = 'No vocabulary data found. Please complete Step 2 first.'
      return
    }
    
    // Load existing generated texts if available - FIXED loading
    if (projectData.value?.generatedTexts) {
      // FIXED: Ensure vocabularyUsed field exists in loaded texts
      generatedTexts.value = projectData.value.generatedTexts.map(text => ({
        ...text,
        vocabularyUsed: text.vocabularyUsed || text.vocabulary_used || []
      }))
      console.log('✅ STEP3: Generated texts loaded from file:', generatedTexts.value.length)
      console.log('📊 STEP3: Loaded texts sample:', {
        firstText: generatedTexts.value[0]?.title,
        vocabularyCount: generatedTexts.value[0]?.vocabularyUsed?.length || 0
      })
      
      // If we have texts but needsProcessing is false, data is preserved
      if (!needsProcessing.value) {
        console.log('💡 STEP3: Using cached texts - no regeneration needed')
      }
    } else {
      console.log('📝 STEP3: No existing generated texts found')
    }
    
    if (smartResult.error) {
      error.value = smartResult.error
    }
    
  } catch (err) {
    console.error('❌ STEP3: Smart Loading failed:', err)
    error.value = `Failed to load project data: ${err.message}`
    ElMessage.error('Error loading project data')
  } finally {
    isLoading.value = false
  }
}

// MAIN GENERATION FUNCTION - Following updated protocols
const generateTexts = async () => {
  console.log('🤖 STEP3: Starting AI text generation')
  
  if (!canStartGeneration.value) {
    console.warn('⚠️ STEP3: Cannot start generation - insufficient vocabulary')
    ElMessage.warning('Need at least 5 vocabulary words to generate texts')
    return
  }
  
  isGenerating.value = true
  
  try {
    console.log('🤖 STEP3: Loading prompt and reference files...')
    
    // STEP 1: Load all required files in parallel
    const [promptResponse, contextScenariosResponse, beginnerPhrasesResponse] = await Promise.all([
      window.electronAPI.readPromptFile('step3_text_generation'),
      window.electronAPI.readReferenceFile('230-context-scenarios'),
      window.electronAPI.readReferenceFile('600-beginner-phrases')
    ])
        
    console.log('📝 STEP3: File loading results:', {
      prompt: promptResponse.success,
      contextScenarios: contextScenariosResponse.success,
      beginnerPhrases: beginnerPhrasesResponse.success
    })
    
    // Check if all files loaded successfully
    if (!promptResponse.success) {
      console.error('❌ STEP3: Failed to load prompt file:', promptResponse.error)
      ElMessage.error('Failed to load text generation prompt: ' + promptResponse.error)
      return
    }
    
    if (!contextScenariosResponse.success) {
      console.error('❌ STEP3: Failed to load context scenarios:', contextScenariosResponse.error)
      ElMessage.error('Failed to load context scenarios: ' + contextScenariosResponse.error)
      return
    }
    
    if (!beginnerPhrasesResponse.success) {
      console.error('❌ STEP3: Failed to load beginner phrases:', beginnerPhrasesResponse.error)
      ElMessage.error('Failed to load beginner phrases: ' + beginnerPhrasesResponse.error)
      return
    }
    
    console.log('✅ STEP3: All files loaded successfully')
    
    // STEP 2: Create semantic groups
    console.log('📊 STEP3: Creating semantic groups from vocabulary')
    const semanticGroups = createSemanticGroups(availableWords.value)
    console.log('📊 STEP3: Created semantic groups:', semanticGroups.length)
    
    // STEP 3: Process prompt and replace placeholders
    let processedPrompt = promptResponse.content
    
    // Replace vocabulary groups placeholder
    const vocabularyGroupsText = semanticGroups.map((group, index) => 
      `Group ${index + 1}: ${group.theme}
Words that MUST be used: ${group.words.map(w => w.text).join(', ')}
Context: ${group.contextType}
CRITICAL: Every single word listed above must appear in the generated text.`
    ).join('\n\n')
    
    console.log('📝 STEP3: Vocabulary groups text for prompt:')
    console.log(vocabularyGroupsText)
    
    processedPrompt = processedPrompt.replace(/\{\{VOCABULARY_GROUPS\}\}/g, vocabularyGroupsText)
    processedPrompt = processedPrompt.replace(/\{\{DIFFICULTY\}\}/g, projectData.value.metadata?.difficulty || 'beginner')
    processedPrompt = processedPrompt.replace(/\{\{CONTEXT_SCENARIOS\}\}/g, contextScenariosResponse.content)
    processedPrompt = processedPrompt.replace(/\{\{BEGINNER_PHRASES\}\}/g, beginnerPhrasesResponse.content)
    
    console.log('📊 STEP3: Final processed prompt length:', processedPrompt.length)
    console.log('📝 STEP3: Prompt preview (vocabulary section):')
    console.log(processedPrompt.substring(processedPrompt.indexOf('Group 1:'), processedPrompt.indexOf('Group 1:') + 500) + '...')
    
    // STEP 4: Call Claude API
    const requestData = {
      stepName: 'text_generation',
      prompt: processedPrompt,
      variables: {}
    }
    
    console.log('🤖 STEP3: Sending request to Claude API...')
    const response = await window.electronAPI.callClaude(requestData)
    
    if (!response.success) {
      console.error('❌ STEP3: Claude API call failed:', response.error)
      ElMessage.error('Claude API call failed: ' + response.error)
      return
    }
    
    // STEP 5: Parse and validate AI response
    let parsedTexts = []
    try {
      console.log('📊 STEP3: Attempting to parse JSON response...')
      parsedTexts = JSON.parse(response.content)
      console.log('✅ STEP3: JSON parsing successful')

      console.log('🔍 STEP3: Parsed response type:', typeof parsedTexts)
      console.log('🔍 STEP3: Is array:', Array.isArray(parsedTexts))
      console.log('🔍 STEP3: Parsed response keys:', Object.keys(parsedTexts))

      // FIX: Extract the texts array from the object
      if (Array.isArray(parsedTexts)) {
        console.log('📊 STEP3: Response is already an array')
      } else if (parsedTexts.texts && Array.isArray(parsedTexts.texts)) {
        console.log('🔧 STEP3: Extracting texts array from response.texts')
        parsedTexts = parsedTexts.texts
      } else {
        throw new Error('Invalid response structure - no texts array found')
      }

      console.log('📊 STEP3: Final parsed texts count:', parsedTexts.length)

    } catch (parseError) {
      console.error('❌ STEP3: JSON parsing failed:', parseError.message)
      console.error('🔍 STEP3: Response content preview:', response.content?.substring(0, 500) + '...')
      ElMessage.error('Failed to parse AI response as JSON. The response format was invalid.')
      return
    }
    
    // STEP 6: Validate text structure AND vocabulary usage
    const validTexts = parsedTexts.filter(text => {
      const isValid = text.title && 
                    text.content && 
                    Array.isArray(text.content) &&
                    (text.vocabularyUsed || text.vocabulary_used) &&
                    Array.isArray(text.vocabularyUsed || text.vocabulary_used)
      
      if (!isValid) {
        console.warn('⚠️ STEP3: Invalid text object:', text)
      }
      
      return isValid
    })
    
    console.log('🔍 STEP3: Validation results:', {
      totalTexts: parsedTexts.length,
      validTexts: validTexts.length,
      invalidTexts: parsedTexts.length - validTexts.length
    })
    
    // CRITICAL: Validate vocabulary usage per text
    validTexts.forEach((text, index) => {
      const textVocab = text.vocabularyUsed || text.vocabulary_used || []
      const expectedGroup = semanticGroups[index]
      const expectedWords = expectedGroup ? expectedGroup.words.map(w => w.text) : []
      
      console.log(`📊 STEP3: Text ${index + 1} vocabulary check:`)
      console.log(`   Expected words (${expectedWords.length}):`, expectedWords)
      console.log(`   Actually used (${textVocab.length}):`, textVocab)
      console.log(`   Missing words:`, expectedWords.filter(w => !textVocab.includes(w)))
      console.log(`   Usage rate:`, Math.round((textVocab.length / expectedWords.length) * 100) + '%')
    })
    
    if (validTexts.length === 0) {
      console.warn('⚠️ STEP3: No valid texts in AI response')
      ElMessage.warning('No valid texts were generated from the AI response')
      return
    }

    // STEP 7: Normalize field names and add safety
    const normalizedTexts = validTexts.map(text => ({
      ...text,
      vocabularyUsed: text.vocabularyUsed || text.vocabulary_used || [], // SAFE fallback
      wordCount: text.content.join(' ').split(' ').length,
      lineCount: text.content.length
    }))

    console.log('🔧 STEP3: Normalized texts:', normalizedTexts.length)
    console.log('🔧 STEP3: Sample vocabulary field:', normalizedTexts[0]?.vocabularyUsed)

    // STEP 8: Enrich texts with additional metadata - FIXED
    const enrichedTexts = normalizedTexts.map((text, index) => ({
      ...text,
      id: `text_${index + 1}`,
      vocabularyUsed: text.vocabularyUsed || [], // ENSURE this field exists
      wordCount: text.content.join(' ').split(' ').length,
      lineCount: text.content.length,
      generatedAt: new Date().toISOString()
    }))
    
    // STEP 9: Update component state
    generatedTexts.value = enrichedTexts
    
    const finalStats = {
      total: generatedTexts.value.length,
      totalWords: totalWords.value,
      vocabularyCoverage: vocabularyCoverage.value
    }
    
    console.log('✅ STEP3: Text generation completed successfully')
    console.log('📊 STEP3: Final statistics:', finalStats)
    
    // STEP 10: AUTO-SAVE after generation (like Step 2 does)
    console.log('💾 STEP3: Auto-saving generated texts to preserve data')
    await saveGeneratedTexts()
    
    ElMessage.success(`Generated ${finalStats.total} educational texts with ${finalStats.vocabularyCoverage}% vocabulary coverage`)
    
  } catch (error) {
    console.error('❌ STEP3: Text generation failed with exception:', error.message)
    console.error('❌ STEP3: Error stack:', error.stack)
    ElMessage.error('Text generation failed: ' + error.message)
  } finally {
    isGenerating.value = false
    console.log('🏁 STEP3: Text generation process completed')
  }
}

// CRITICAL: ENHANCED SEMANTIC GROUPING - CAPTURES ALL 44 WORDS
const createSemanticGroups = (words) => {
  console.log('🎭 STEP3: Creating ENHANCED semantic groups from', words.length, 'words')
  
  const groups = []
  let groupId = 1
  
  // Group 1: Emotions and feelings
  const emotionWords = words.filter(word => 
    word.type === 'adjective' && 
    ['émotion', 'sentiment', 'amour', 'peur', 'joie', 'tristesse', 'colère', 'bonheur', 'paranoïaque'].some(emotion => 
      word.text.toLowerCase().includes(emotion) || word.text.length > 4
    )
  )
  
  if (emotionWords.length >= 3) {
    groups.push({
      id: `group_${groupId++}`,
      theme: 'emotions_feelings',
      title: 'Émotions et Sentiments',
      words: emotionWords.slice(0, Math.min(8, emotionWords.length)),
      contextType: 'conversational_exchange'
    })
  }
  
  // Group 2: Actions and activities
  const actionWords = words.filter(word => word.type === 'verb')
  
  if (actionWords.length >= 3) {
    groups.push({
      id: `group_${groupId++}`,
      theme: 'daily_actions',
      title: 'Actions Quotidiennes',
      words: actionWords.slice(0, Math.min(8, actionWords.length)),
      contextType: 'observational_thoughts'
    })
  }
  
  // Group 3: People and objects
  const peopleWords = words.filter(word => word.type === 'noun')
  
  if (peopleWords.length >= 3) {
    groups.push({
      id: `group_${groupId++}`,
      theme: 'people_objects',
      title: 'Personnes et Objets',
      words: peopleWords.slice(0, Math.min(8, peopleWords.length)),
      contextType: 'narrative_description'
    })
  }
  
  // CRITICAL FIX: Capture ALL remaining words in additional groups
  const usedWords = new Set(groups.flatMap(g => g.words.map(w => w.id)))
  const remainingWords = words.filter(w => !usedWords.has(w.id))
  
  console.log('🔍 STEP3: After initial groups, remaining words:', remainingWords.length)
  
  // Group remaining words by type
  const remainingByType = {
    adverbs: remainingWords.filter(w => w.type === 'adverb'),
    adjectives: remainingWords.filter(w => w.type === 'adjective'),
    verbs: remainingWords.filter(w => w.type === 'verb'),
    nouns: remainingWords.filter(w => w.type === 'noun'),
    other: remainingWords.filter(w => !['adverb', 'adjective', 'verb', 'noun'].includes(w.type))
  }
  
  // Create additional groups for remaining words
  Object.entries(remainingByType).forEach(([type, typeWords]) => {
    if (typeWords.length > 0) {
      // Split into chunks of max 10 words per group
      for (let i = 0; i < typeWords.length; i += 10) {
        const chunk = typeWords.slice(i, i + 10)
        groups.push({
          id: `group_${groupId++}`,
          theme: `remaining_${type}`,
          title: `Vocabulaire ${type === 'other' ? 'Divers' : type}`,
          words: chunk,
          contextType: 'social_media_posts'
        })
      }
    }
  })
  
  // FINAL SAFETY CHECK: Ensure 100% word capture
  const finalUsedWords = new Set(groups.flatMap(g => g.words.map(w => w.id)))
  const stillMissing = words.filter(w => !finalUsedWords.has(w.id))
  
  if (stillMissing.length > 0) {
    console.warn('⚠️ STEP3: Some words still not captured, creating final catch-all group')
    groups.push({
      id: `group_${groupId++}`,
      theme: 'catchall',
      title: 'Vocabulaire Restant',
      words: stillMissing,
      contextType: 'general_conversation'
    })
  }
  
  console.log('✅ STEP3: ENHANCED semantic groups created:', groups.map(g => ({
    theme: g.theme,
    words: g.words.length,
    context: g.contextType,
    wordList: g.words.map(w => w.text)
  })))
  
  // Verify 100% capture
  const totalCaptured = groups.reduce((sum, group) => sum + group.words.length, 0)
  console.log('📊 STEP3: Total words captured:', totalCaptured, '/', words.length)
  
  if (totalCaptured !== words.length) {
    console.error('❌ STEP3: Word capture mismatch!', { totalCaptured, available: words.length })
  } else {
    console.log('✅ STEP3: 100% word capture confirmed!')
  }
  
  return groups
}

// NEW FUNCTION: Auto-save generated texts (following Step 2 pattern)
const saveGeneratedTexts = async () => {
  console.log('💾 STEP3: Saving generated texts to current.json')
  
  try {
    // CRITICAL: Load existing data to preserve other steps (following reference document)
    console.log('📖 STEP3: Loading existing project data to preserve other steps')
    const existingData = await window.electronAPI.loadCurrentProject()
    
    let baseProjectData = {}
    if (existingData.success && existingData.data) {
      baseProjectData = existingData.data
      console.log('✅ STEP3: Existing project data loaded - preserving other steps')
      console.log('📊 STEP3: Existing data keys:', Object.keys(baseProjectData))
    } else {
      console.log('📝 STEP3: No existing data - using current project data')
      baseProjectData = JSON.parse(JSON.stringify(projectData.value))
    }
    
    // FIXED: Convert Vue reactive data to plain objects for serialization (per reference document)
    console.log('📊 STEP3: Converting reactive data to plain objects')
    const generatedTextsData = JSON.parse(JSON.stringify(generatedTexts.value))
    
    // CRITICAL: Merge data preserving ALL existing fields (following reference document)
    const updatedProjectData = {
      ...baseProjectData, // Preserve ALL existing data (vocabulary, metadata, etc.)
      generatedTexts: generatedTextsData,
      textGenerationMetrics: {
        totalTexts: generatedTexts.value.length,
        totalVocabularyUsed: new Set(generatedTexts.value.flatMap(text => text.vocabularyUsed || [])).size,
        averageWordsPerText: Math.round(totalWords.value / generatedTexts.value.length),
        vocabularyCoverage: vocabularyCoverage.value,
        generatedAt: new Date().toISOString()
      }
    }
    
    console.log('📊 STEP3: Data preservation check:', {
      preservedFields: Object.keys(baseProjectData),
      newFields: ['generatedTexts', 'textGenerationMetrics'],
      textsGenerated: generatedTexts.value.length,
      vocabularyCoverage: vocabularyCoverage.value + '%'
    })
    
    // Save to current.json (following Step 2 pattern)
    const saveResult = await window.electronAPI.saveCurrentProject(updatedProjectData)
    
    if (saveResult.success) {
      console.log('✅ STEP3: Generated texts saved successfully')
      console.log('📁 STEP3: File saved to:', saveResult.filePath)
      
      // Update our original data reference for change detection
      originalData.value = updatedProjectData
      
    } else {
      console.error('❌ STEP3: Failed to save generated texts:', saveResult.error)
      ElMessage.error(`Auto-save failed: ${saveResult.error}`)
    }
    
  } catch (err) {
    console.error('❌ STEP3: Auto-save failed:', err)
    ElMessage.error('Failed to save generated texts: ' + err.message)
  }
}

const regenerateTexts = async () => {
  console.log('🔄 STEP3: Regenerating all texts')
  generatedTexts.value = []
  await generateTexts()
  // Auto-save will be called in generateTexts()
}

const regenerateText = async (textId) => {
  console.log('🔄 STEP3: Starting single text regeneration for:', textId)
  isGenerating.value = true
  
  try {
    // STEP 1: Find the text to regenerate
    const textIndex = generatedTexts.value.findIndex(t => t.id === textId)
    if (textIndex === -1) {
      console.error('❌ STEP3: Text not found for regeneration:', textId)
      ElMessage.error('Text not found for regeneration')
      return
    }
    
    const originalText = generatedTexts.value[textIndex]
    console.log('📊 STEP3: Found text to regenerate:', {
      title: originalText.title,
      format: originalText.format,
      contextType: originalText.contextType,
      vocabularyCount: originalText.vocabularyUsed?.length || 0
    })
    
    // STEP 2: Load single-text generation prompt
    console.log('📝 STEP3: Loading single-text generation prompt...')
    const promptResponse = await window.electronAPI.readPromptFile('step3_single_text_generation')
    
    if (!promptResponse.success) {
      console.error('❌ STEP3: Failed to load single-text prompt:', promptResponse.error)
      ElMessage.error('Failed to load regeneration prompt: ' + promptResponse.error)
      return
    }
    
    console.log('✅ STEP3: Single-text prompt loaded successfully')
    
    // STEP 3: Prepare prompt variables
    const vocabularyToUse = originalText.vocabularyUsed || []
    const contextType = originalText.contextType || 'conversational_exchange'
    const format = originalText.format || 'dialogue'
    const difficulty = projectData.value.metadata?.difficulty || 'beginner'
    
    console.log('🔧 STEP3: Regeneration parameters:', {
      vocabularyWords: vocabularyToUse.length,
      contextType: contextType,
      format: format,
      difficulty: difficulty
    })
    
    // STEP 4: Process prompt with variables
    let processedPrompt = promptResponse.content
    processedPrompt = processedPrompt.replace(/\{\{VOCABULARY_WORDS\}\}/g, vocabularyToUse.join(', '))
    processedPrompt = processedPrompt.replace(/\{\{CONTEXT_TYPE\}\}/g, contextType)
    processedPrompt = processedPrompt.replace(/\{\{FORMAT\}\}/g, format)
    processedPrompt = processedPrompt.replace(/\{\{DIFFICULTY\}\}/g, difficulty)
    processedPrompt = processedPrompt.replace(/\{\{ORIGINAL_TITLE\}\}/g, originalText.title)
    
    console.log('📊 STEP3: Processed prompt length:', processedPrompt.length)
    
    // STEP 5: Call Claude API for single text
    const requestData = {
      stepName: 'single_text_regeneration',
      prompt: processedPrompt,
      variables: {}
    }
    
    console.log('🤖 STEP3: Calling Claude API for single text regeneration...')
    const response = await window.electronAPI.callClaude(requestData)
    
    if (!response.success) {
      console.error('❌ STEP3: Claude API call failed:', response.error)
      ElMessage.error('Text regeneration failed: ' + response.error)
      return
    }
    
    // STEP 6: Parse and validate AI response
    let parsedText = null
    try {
      console.log('📊 STEP3: Parsing single text response...')
      parsedText = JSON.parse(response.content)
      console.log('✅ STEP3: Single text parsing successful')
      
      // Validate structure
      if (!parsedText.title || !parsedText.content || !Array.isArray(parsedText.content)) {
        throw new Error('Invalid single text structure')
      }
      
      console.log('🔍 STEP3: Regenerated text validation passed:', {
        hasTitle: !!parsedText.title,
        hasContent: !!parsedText.content,
        contentLines: parsedText.content?.length || 0
      })
      
    } catch (parseError) {
      console.error('❌ STEP3: Failed to parse single text response:', parseError.message)
      console.error('🔍 STEP3: Response preview:', response.content?.substring(0, 300) + '...')
      ElMessage.error('Failed to parse regenerated text response')
      return
    }
    
    // STEP 7: Replace the specific text while preserving metadata
    const regeneratedText = {
      ...originalText, // Preserve ID, position, and original metadata
      title: parsedText.title,
      content: parsedText.content,
      vocabularyUsed: parsedText.vocabularyUsed || parsedText.vocabulary_used || originalText.vocabularyUsed || [],
      wordCount: parsedText.content.join(' ').split(' ').length,
      lineCount: parsedText.content.length,
      regeneratedAt: new Date().toISOString(),
      regenerationCount: (originalText.regenerationCount || 0) + 1
    }
    
    console.log('🔧 STEP3: Regenerated text prepared:', {
      id: regeneratedText.id,
      newTitle: regeneratedText.title,
      newLineCount: regeneratedText.lineCount,
      newWordCount: regeneratedText.wordCount,
      regenerationCount: regeneratedText.regenerationCount
    })
    
    // STEP 8: Update the specific text in the array
    generatedTexts.value[textIndex] = regeneratedText
    
    console.log('✅ STEP3: Text array updated - regenerated text replaced')
    
    // STEP 9: Auto-save immediately (following established pattern)
    console.log('💾 STEP3: Auto-saving after single text regeneration')
    await saveGeneratedTexts()
    
    console.log('✅ STEP3: Single text regeneration completed successfully')
    ElMessage.success(`Text "${regeneratedText.title}" regenerated successfully!`)
    
  } catch (error) {
    console.error('❌ STEP3: Single text regeneration failed:', error.message)
    console.error('❌ STEP3: Error stack:', error.stack)
    ElMessage.error('Single text regeneration failed: ' + error.message)
  } finally {
    isGenerating.value = false
    console.log('🏁 STEP3: Single text regeneration process completed')
  }
}

const debugVocabularyCoverage = () => {
  console.log('🔍 VOCABULARY COVERAGE DEBUG:')
  console.log('📊 Total available words:', availableWords.value.length)
  
  // Show all available words
  console.log('📋 Available words:', availableWords.value.map(w => w.text))
  
  // Show semantic groups and their words
  const semanticGroups = createSemanticGroups(availableWords.value)
  console.log('🎭 Semantic groups created:')
  semanticGroups.forEach((group, index) => {
    console.log(`   Group ${index + 1} (${group.theme}):`, group.words.map(w => w.text))
  })
  
  // Check if all words are captured in groups
  const wordsInGroups = new Set()
  semanticGroups.forEach(group => {
    group.words.forEach(word => wordsInGroups.add(word.text))
  })
  
  const wordsNotInGroups = availableWords.value.filter(w => !wordsInGroups.has(w.text))
  console.log('❌ Words NOT captured in semantic groups:', wordsNotInGroups.map(w => w.text))
  
  // Show words used in each generated text
  generatedTexts.value.forEach((text, index) => {
    console.log(`📝 Text ${index + 1} (${text.title}):`)
    console.log('   Used words:', text.vocabularyUsed || [])
    console.log('   Word count:', (text.vocabularyUsed || []).length)
  })
  
  // Show all unique words used across all texts
  const usedWords = new Set()
  generatedTexts.value.forEach(text => {
    (text.vocabularyUsed || []).forEach(word => usedWords.add(word))
  })
  console.log('🎯 All unique words used across texts:', Array.from(usedWords))
  console.log('❌ Available words NOT used in any text:', availableWords.value.filter(w => 
    !usedWords.has(w.text)
  ).map(w => w.text))
  
  // Calculate coverage manually
  const manualCoverage = Math.round((usedWords.size / availableWords.value.length) * 100)
  console.log('📊 Manual coverage calculation:', `${usedWords.size}/${availableWords.value.length} = ${manualCoverage}%`)
  console.log('📊 Component coverage calculation:', vocabularyCoverage.value + '%')
  
  ElMessage.info(`Debug complete - check console for detailed breakdown`)
}

const debugCanProceed = () => {
  console.log('🔍 STEP3: DEBUG - Button status check')
  console.log('📊 generatedTexts.value.length:', generatedTexts.value.length)
  console.log('📊 vocabularyCoverage.value:', vocabularyCoverage.value)
  console.log('📊 canProceed.value:', canProceed.value)
  console.log('📊 availableWords.length:', availableWords.value.length)
  
  // Check vocabulary usage in detail
  const usedWords = new Set()
  generatedTexts.value.forEach(text => {
    const vocabArray = text.vocabularyUsed || []
    console.log('📊 Text vocab:', text.title, '→', vocabArray)
    vocabArray.forEach(word => usedWords.add(word))
  })
  
  console.log('📊 Total unique words used:', usedWords.size)
  console.log('📊 Available words for use:', availableWords.value.length)
  console.log('📊 Coverage calculation:', Math.round((usedWords.size / availableWords.value.length) * 100) + '%')
  
  ElMessage.info(`Debug: ${generatedTexts.value.length} texts, ${vocabularyCoverage.value}% coverage, canProceed: ${canProceed.value}`)
}

const formatLoadingDecision = (decision) => {
  const decisions = {
    'FIRST_RUN': 'First run - no previous data',
    'FILE_ONLY': 'Loaded from current.json',
    'PROCESS': 'Data changed - processing needed',
    'SKIP': 'Data unchanged - using cached results',
    'ERROR': 'Error occurred - using fallback'
  }
  return decisions[decision] || decision
}

const capitalize = (str) => {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

const goBack = () => {
  console.log('🧭 STEP3: Going back to Step 2')
  router.push('/step2')
}

const completeStep = async () => {
  console.log('🎯 STEP3: Complete step request')
  
  if (!canProceed.value) {
    console.warn('⚠️ STEP3: Cannot proceed - insufficient text generation or vocabulary coverage')
    ElMessage.warning('Please generate texts with at least 50% vocabulary coverage before proceeding')
    return
  }
  
  isCompleting.value = true
  
  try {
    // Check if data has been saved (should already be saved by auto-save)
    console.log('🔍 STEP3: Checking if texts are already saved')
    const currentData = await window.electronAPI.loadCurrentProject()
    
    if (currentData.success && currentData.data?.generatedTexts?.length > 0) {
      console.log('✅ STEP3: Texts already saved - proceeding to next step')
      ElMessage.success('Step 3 completed! Moving to next step.')
    } else {
      console.log('💾 STEP3: Texts not saved - saving now')
      await saveGeneratedTexts()
      ElMessage.success('Step 3 completed! Texts saved successfully.')
    }
    
    // Navigate to next step
    setTimeout(() => {
      console.log('🧭 STEP3: Attempting navigation to Step 4')
      
      // Check if Step 4 route exists
      try {
        router.push('/step4')
        console.log('✅ STEP3: Navigation to Step 4 successful')
      } catch (routeError) {
        console.warn('⚠️ STEP3: Step 4 route not found - showing info message')
        ElMessage.info('Step 4: Text Revision - Coming soon! Route not implemented yet.')
      }
    }, 1500)
    
  } catch (err) {
    console.error('❌ STEP3: Step completion failed:', err)
    ElMessage.error('Error completing step: ' + err.message)
  } finally {
    isCompleting.value = false
  }
}

// Lifecycle
onMounted(() => {
  console.log('✅ STEP3: Component mounted - starting Smart Loading')
  loadProjectData()
})
</script>

<style scoped>
.smart-loading-info {
  background: var(--cg-bg-secondary);
  padding: 1rem;
  border-radius: 8px;
  font-family: var(--cg-font-mono);
  font-size: var(--cg-text-sm);
}

.loading-decision, .processing-status, .cache-info {
  margin-bottom: 0.5rem;
  color: var(--cg-text-secondary);
}

.loading-decision strong, .processing-status strong, .cache-info strong {
  color: var(--cg-gold);
}

.vocabulary-overview {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.vocab-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  background: var(--cg-bg-secondary);
  border-radius: 4px;
}

.stat-label {
  color: var(--cg-text-secondary);
  font-size: var(--cg-text-sm);
}

.stat-value {
  color: var(--cg-gold);
  font-weight: 600;
}

.vocab-preview {
  margin-top: 1rem;
}

.word-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.word-tag {
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: var(--cg-text-xs);
  font-weight: 500;
  text-transform: lowercase;
}

.word-tag.more {
  background: var(--cg-bg-secondary);
  color: var(--cg-text-muted);
}

.type-noun { background: #3b82f6; color: white; }
.type-verb { background: #ef4444; color: white; }
.type-adjective { background: #10b981; color: white; }
.type-adverb { background: #8b5cf6; color: white; }
.type-pronoun { background: #f59e0b; color: white; }
.type-preposition { background: #06b6d4; color: white; }
.type-conjunction { background: #ec4899; color: white; }
.type-idiom { background: var(--cg-gold); color: black; }

.generation-info {
  background: var(--cg-bg-secondary);
  padding: 1rem;
  border-radius: 8px;
  text-align: left;
  max-width: 400px;
  margin: 0 auto;
}

.generation-info p {
  margin: 0.5rem 0;
  color: var(--cg-text-secondary);
}

.generation-info p:first-child {
  color: var(--cg-gold);
  font-weight: 600;
  margin-bottom: 1rem;
}

.generated-texts-container {
  margin-top: 2rem;
}

.text-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
}

.text-card {
  background: var(--cg-bg-tertiary);
  border-radius: 8px;
  padding: 1.5rem;
  border: 1px solid var(--cg-border-light);
}

.text-header {
  margin-bottom: 1rem;
  border-bottom: 1px solid var(--cg-border-light);
  padding-bottom: 1rem;
}

.text-title {
  color: var(--cg-gold);
  margin-bottom: 0.5rem;
  font-size: var(--cg-text-lg);
}

.text-meta {
  display: flex;
  gap: 1rem;
}

.text-format, .text-context {
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: var(--cg-text-xs);
  font-weight: 500;
}

.text-format {
  background: var(--cg-gold);
  color: black;
}

.text-context {
  background: var(--cg-bg-secondary);
  color: var(--cg-text-secondary);
}

.text-content {
  margin: 1rem 0;
  padding: 1rem;
  background: var(--cg-bg-secondary);
  border-radius: 4px;
  border-left: 3px solid var(--cg-gold);
}

.text-line {
  margin-bottom: 0.5rem;
  line-height: 1.6;
  color: var(--cg-text-primary);
}

.text-line:last-child {
  margin-bottom: 0;
}

.text-stats {
  display: flex;
  gap: 1rem;
  margin: 1rem 0;
  padding: 0.75rem;
  background: var(--cg-bg-black);
  border-radius: 4px;
}

.stat {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.stat .stat-label {
  color: var(--cg-text-muted);
  font-size: var(--cg-text-xs);
}

.stat .stat-value {
  color: var(--cg-gold);
  font-weight: 600;
  font-size: var(--cg-text-sm);
}

.text-vocabulary {
  margin: 1rem 0;
}

.vocab-used {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
}

.vocab-word {
  padding: 0.25rem 0.5rem;
  background: var(--cg-gold);
  color: black;
  border-radius: 12px;
  font-size: var(--cg-text-xs);
  font-weight: 500;
}

.text-actions {
  display: flex;
  gap: 0.5rem;
  justify-content: flex-end;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--cg-border-light);
}

.cg-summary-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}

.cg-summary-item {
  color: var(--cg-text-secondary);
}

.cg-summary-item strong {
  color: var(--cg-gold);
  margin-right: 0.5rem;
}

@media (max-width: 768px) {
  .text-grid {
    grid-template-columns: 1fr;
  }
  
  .vocab-stats {
    flex-direction: column;
  }
  
  .text-meta {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .text-stats {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .cg-summary-content {
    grid-template-columns: 1fr;
  }
}
</style>