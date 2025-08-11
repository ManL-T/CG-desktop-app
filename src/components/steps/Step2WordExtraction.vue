<template>
  <div class="cg-step-container">
    <!-- Project File Display -->
    <div class="cg-project-file">
      <span class="cg-project-icon">📁</span>
      <span class="cg-project-path">projects/current/current.json</span>
    </div>

    <!-- Progress Bar -->
    <div class="cg-progress-bar">
      <div v-for="step in 10" :key="step" 
           :class="['cg-progress-step', { 'active': step === 2, 'completed': step < 2 }]">
        <span class="cg-progress-number">{{ step }}</span>
      </div>
    </div>

    <!-- Step Header -->
    <div class="cg-step-header">
      <h1 class="cg-step-title">Step 2: Word Extraction</h1>
      <p class="cg-step-subtitle">Extract and categorize French vocabulary from lyrics</p>
    </div>

    <!-- Main Content -->
    <div class="cg-main-content">
      <!-- Project Info Panel -->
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
            <strong>Lyrics:</strong> {{ lyricsWordCount }} words, {{ lyricsLineCount }} lines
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
            <strong>AI Processing needed:</strong> {{ needsProcessing ? '🤖 Yes - will extract words' : '⚡ No - using cached vocabulary' }}
          </div>
          <div v-if="!needsProcessing && extractedWords.length > 0" class="cache-info">
            <strong>Cached vocabulary:</strong> {{ extractedWords.length }} words ({{ wordsToUse.length }} to use, {{ excludedWords.length }} excluded)
          </div>
        </div>
      </div>

      <!-- Lyrics Display -->
      <div class="cg-panel" style="margin-bottom: 2rem;">
        <div class="cg-panel-header">
          <span class="cg-panel-icon">🎵</span>
          <h3 class="cg-panel-title">Source Lyrics</h3>
        </div>
        <div class="lyrics-display">
          {{ projectData?.lyrics || 'No lyrics available' }}
        </div>
      </div>

      <!-- Extraction Controls -->
      <div v-if="needsProcessing && extractedWords.length === 0" class="cg-panel" style="text-align: center; margin-bottom: 2rem;">
        <div class="cg-panel-header">
          <span class="cg-panel-icon">🤖</span>
          <h3 class="cg-panel-title">AI Word Extraction</h3>
        </div>
        <p style="margin-bottom: 1rem; color: var(--cg-text-secondary);">
          Click below to extract French vocabulary from the lyrics using AI
        </p>
        <div style="margin-bottom: 1rem;">
          <div class="extraction-info">
            <p><strong>Process:</strong></p>
            <p>1. Identify idiomatic expressions as single units</p>
            <p>2. Extract individual French words from lyrics</p>
            <p>3. Categorize words as 'use' or 'exclude' for learning</p>
            <p>4. Assign grammatical types to each word</p>
          </div>
        </div>
        <el-button 
          type="primary" 
          class="cg-btn-primary"
          @click="extractWords"
          :loading="isExtracting"
          :disabled="!projectData?.lyrics"
          size="large"
        >
          <span v-if="isExtracting">Extracting Words...</span>
          <span v-else>🤖 Extract Vocabulary</span>
        </el-button>
      </div>

      <!-- Extraction Results -->
      <div v-if="extractedWords.length > 0" class="cg-panel" style="margin-bottom: 2rem;">
        <div class="cg-panel-header">
          <span class="cg-panel-icon">📊</span>
          <h3 class="cg-panel-title">Extraction Results</h3>
        </div>
        
        <!-- Statistics -->
        <div style="margin-bottom: 2rem;">
          <div class="extraction-stats">
            <div class="stat-item">
              <span class="stat-label">Total Words:</span>
              <span class="stat-value">{{ extractedWords.length }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">To Use:</span>
              <span class="stat-value">{{ wordsToUse.length }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Excluded:</span>
              <span class="stat-value">{{ excludedWords.length }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Word Types:</span>
              <span class="stat-value">{{ Object.keys(wordsByType).length }}</span>
            </div>
          </div>
        </div>

        <!-- Word Lists - Always Visible -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-top: 2rem;">
            <!-- Words to Use -->
            <div>
              <h4 style="color: var(--cg-gold); margin-bottom: 1rem;">
                📚 Words to Use ({{ wordsToUse.length }})
              </h4>
              <div class="word-list">
                <div v-for="word in wordsToUse" :key="word.id" class="word-item">
                  <div class="word-content">
                    <span class="word-text">{{ word.text }}</span>
                    <span class="word-type" :class="`type-${word.type}`">{{ capitalize(word.type) }}</span>
                  </div>
                  <el-button 
                    size="small" 
                    type="danger" 
                    @click="moveToExcluded(word)"
                  >
                    Exclude
                  </el-button>
                </div>
              </div>
            </div>

            <!-- Excluded Words -->
            <div>
              <h4 style="color: var(--cg-text-secondary); margin-bottom: 1rem;">
                🚫 Excluded Words ({{ excludedWords.length }})
              </h4>
              <div class="word-list">
                <div v-for="word in excludedWords" :key="word.id" class="word-item excluded">
                  <div class="word-content">
                    <span class="word-text">{{ word.text }}</span>
                    <span class="word-reason">{{ word.reason || 'No reason' }}</span>
                  </div>
                  <el-button 
                    size="small" 
                    type="success" 
                    @click="moveToUse(word)"
                  >
                    Include
                  </el-button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Regenerate Button -->
        <div style="text-align: center; margin-top: 2rem;">
          <el-button 
            @click="regenerateWords"
            :loading="isExtracting"
          >
            🔄 Regenerate Words
          </el-button>
        </div>
      </div>

      <!-- Error Display -->
      <div v-if="error" class="cg-panel cg-panel-error">
        <p>{{ error }}</p>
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
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { smartLoadProjectData, saveCurrentProject, hasDataChanged } from '@utils/fileUtils'

console.log('🎯 STEP2: Component initializing')

// Step configuration
const stepNum = 2
const router = useRouter()
const route = useRoute()
const isLoading = ref(true)
const isExtracting = ref(false)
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
const extractedWords = ref([])

// Computed properties
const lyricsWordCount = computed(() => {
  if (!projectData.value?.lyrics) return 0
  return projectData.value.lyrics.trim().split(/\s+/).filter(word => word.length > 0).length
})

const lyricsLineCount = computed(() => {
  if (!projectData.value?.lyrics) return 0
  return projectData.value.lyrics.trim().split('\n').filter(line => line.trim().length > 0).length
})

const wordsToUse = computed(() => {
  return extractedWords.value.filter(word => word.category === 'use')
})

const excludedWords = computed(() => {
  return extractedWords.value.filter(word => word.category === 'exclude')
})

const wordsByType = computed(() => {
  const types = {}
  wordsToUse.value.forEach(word => {
    types[word.type] = (types[word.type] || 0) + 1
  })
  return types
})

const canProceed = computed(() => {
  return extractedWords.value.length > 0 && wordsToUse.value.length > 0
})

// Smart Loading implementation
const loadProjectData = async () => {
  console.log('🧠 STEP2: Starting Smart Loading process')
  isLoading.value = true
  loadingMessage.value = 'Loading project data with Smart Loading...'
  error.value = null
  
  try {
    // Get any session data from router
    const sessionData = route.query.data ? JSON.parse(route.query.data) : null
    console.log('📊 STEP2: Session data from router:', !!sessionData)
    
    // Smart Loading comparison
    const smartResult = await smartLoadProjectData(sessionData)
    console.log('🧠 STEP2: Smart Loading result:', smartResult.loadingDecision)
    
    // Store Smart Loading results
    needsProcessing.value = smartResult.needsProcessing
    loadingDecision.value = smartResult.loadingDecision
    originalData.value = smartResult.projectData
    projectData.value = smartResult.projectData
    
    // Load existing vocabulary if available
    if (projectData.value?.vocabulary?.extractedWords) {
      extractedWords.value = projectData.value.vocabulary.extractedWords
      console.log('✅ STEP2: Loaded existing vocabulary:', extractedWords.value.length, 'words')
      
      // If we have vocabulary but needsProcessing is true, it means lyrics changed
      if (needsProcessing.value) {
        console.log('🔄 STEP2: Lyrics changed - will need to re-extract words')
      }
    } else {
      console.log('📝 STEP2: No existing vocabulary - will need extraction')
      needsProcessing.value = true
    }
    
    if (smartResult.error) {
      error.value = smartResult.error
    }
    
  } catch (err) {
    console.error('❌ STEP2: Smart Loading failed:', err)
    error.value = `Failed to load project data: ${err.message}`
    ElMessage.error('Error loading project data')
  } finally {
    isLoading.value = false
  }
}

// MAIN EXTRACTION FUNCTION - Updated with proper prompt loading
const extractWords = async () => {
  console.log('🤖 STEP2: Starting AI word extraction')
  
  if (!projectData.value?.lyrics) {
    console.warn('⚠️ STEP2: No lyrics available for extraction')
    ElMessage.warning('No lyrics available. Please complete Step 1 first.')
    return
  }
  
  isExtracting.value = true
  
  try {
    console.log('🤖 STEP2: Loading prompt and reference files...')
    
    // STEP 1: Load all required files in parallel for performance
    const [promptResponse, bannedWordsResponse, acceptedSlangResponse] = await Promise.all([
      window.electronAPI.readPromptFile('step2_word_extraction'),
      window.electronAPI.readReferenceFile('banned_words'),
      window.electronAPI.readReferenceFile('accepted_slang')
    ])
    
    console.log('📝 STEP2: File loading results:', {
      prompt: promptResponse.success,
      bannedWords: bannedWordsResponse.success,
      acceptedSlang: acceptedSlangResponse.success
    })
    
    // Check if all files loaded successfully
    if (!promptResponse.success) {
      console.error('❌ STEP2: Failed to load prompt file:', promptResponse.error)
      ElMessage.error('Failed to load word extraction prompt: ' + promptResponse.error)
      return
    }
    
    if (!bannedWordsResponse.success) {
      console.error('❌ STEP2: Failed to load banned words:', bannedWordsResponse.error)
      ElMessage.error('Failed to load banned words list: ' + bannedWordsResponse.error)
      return
    }
    
    if (!acceptedSlangResponse.success) {
      console.error('❌ STEP2: Failed to load accepted slang:', acceptedSlangResponse.error)
      ElMessage.error('Failed to load accepted slang list: ' + acceptedSlangResponse.error)
      return
    }
    
    console.log('✅ STEP2: All files loaded successfully')
    console.log('📝 STEP2: File sizes:', {
      promptLength: promptResponse.content.length,
      bannedWordsCount: bannedWordsResponse.content.split('\n').filter(line => line.trim()).length,
      acceptedSlangCount: acceptedSlangResponse.content.split('\n').filter(line => line.trim()).length
    })
    
    // STEP 2: Process and combine all content
    let processedPrompt = promptResponse.content
    
    // Replace {{LYRICS}} placeholder
    processedPrompt = processedPrompt.replace(/\{\{LYRICS\}\}/g, projectData.value.lyrics)
    console.log('🔧 STEP2: Lyrics placeholder replaced')
    
    // Replace {{DIFFICULTY}} placeholder
    const difficulty = projectData.value.metadata?.difficulty || 'beginner'
    processedPrompt = processedPrompt.replace(/\{\{DIFFICULTY\}\}/g, difficulty)
    console.log('🔧 STEP2: Difficulty placeholder replaced:', difficulty)
    
    // Replace {{BANNED_WORDS}} placeholder
    processedPrompt = processedPrompt.replace(/\{\{BANNED_WORDS\}\}/g, bannedWordsResponse.content)
    console.log('🔧 STEP2: Banned words placeholder replaced')
    
    // Replace {{ACCEPTED_SLANG}} placeholder
    processedPrompt = processedPrompt.replace(/\{\{ACCEPTED_SLANG\}\}/g, acceptedSlangResponse.content)
    console.log('🔧 STEP2: Accepted slang placeholder replaced')
    
    console.log('📊 STEP2: Final processed prompt length:', processedPrompt.length)
    console.log('📄 STEP2: Prompt preview (first 200 chars):', processedPrompt.substring(0, 200) + '...')
    
    // STEP 3: Call Claude API with complete processed prompt
    const requestData = {
      stepName: 'word_extraction',
      prompt: processedPrompt,
      variables: {} // No additional variables needed since everything is in the prompt
    }
    
    console.log('🤖 STEP2: Sending request to Claude API...')
    console.log('📊 STEP2: Request summary:', {
      stepName: requestData.stepName,
      lyricsLength: projectData.value.lyrics.length,
      difficulty: difficulty,
      totalPromptLength: processedPrompt.length
    })
    
    const response = await window.electronAPI.callClaude(requestData)
    console.log('✅ STEP2: Claude API response received')
    console.log('🔍 STEP2: Response details:', {
      success: response.success,
      contentType: typeof response.content,
      contentLength: response.content?.length || 0
    })
    
    if (!response.success) {
      console.error('❌ STEP2: Claude API call failed:', response.error)
      ElMessage.error('Claude API call failed: ' + response.error)
      return
    }
    
    // STEP 4: Parse and validate AI response
    let parsedWords = []
    try {
      console.log('📊 STEP2: Attempting to parse JSON response...')
      parsedWords = JSON.parse(response.content)
      console.log('✅ STEP2: JSON parsing successful')
      console.log('📊 STEP2: Parsed response contains:', parsedWords.length, 'items')
    } catch (parseError) {
      console.error('❌ STEP2: JSON parsing failed:', parseError.message)
      console.error('🔍 STEP2: Response content preview:', response.content?.substring(0, 500) + '...')
      ElMessage.error('Failed to parse AI response as JSON. The response format was invalid.')
      return
    }
    
    // STEP 5: Validate word object structure
    const validWords = parsedWords.filter(word => {
      const isValid = word.text && 
                     word.category && 
                     ['use', 'exclude'].includes(word.category) &&
                     word.type &&
                     word.id
      
      if (!isValid) {
        console.warn('⚠️ STEP2: Invalid word object:', word)
      }
      
      return isValid
    })
    
    console.log('🔍 STEP2: Validation results:', {
      totalItems: parsedWords.length,
      validWords: validWords.length,
      invalidWords: parsedWords.length - validWords.length,
      useWords: validWords.filter(w => w.category === 'use').length,
      excludeWords: validWords.filter(w => w.category === 'exclude').length
    })
    
    if (validWords.length === 0) {
      console.warn('⚠️ STEP2: No valid words in AI response')
      ElMessage.warning('No valid words were extracted from the AI response')
      return
    }
    
    // STEP 6: Update component state
    extractedWords.value = validWords
    
    const finalStats = {
      total: extractedWords.value.length,
      toUse: wordsToUse.value.length,
      excluded: excludedWords.value.length
    }
    
    console.log('✅ STEP2: Word extraction completed successfully')
    console.log('📊 STEP2: Final statistics:', finalStats)
    
    ElMessage.success(`Extracted ${finalStats.total} words (${finalStats.toUse} to use, ${finalStats.excluded} excluded)`)
    
  } catch (error) {
    console.error('❌ STEP2: Word extraction failed with exception:', error.message)
    console.error('❌ STEP2: Error stack:', error.stack)
    ElMessage.error('Word extraction failed: ' + error.message)
  } finally {
    isExtracting.value = false
    console.log('🏁 STEP2: Word extraction process completed')
  }
}

const regenerateWords = async () => {
  console.log('🔄 STEP2: Regenerating extracted words')
  extractedWords.value = []
  await extractWords()
}

const moveToExcluded = (word) => {
  console.log('👤 STEP2: Moving word to excluded:', word.text)
  
  // Find the word in extractedWords and update its category
  const wordIndex = extractedWords.value.findIndex(w => w.id === word.id)
  if (wordIndex !== -1) {
    extractedWords.value[wordIndex] = {
      ...extractedWords.value[wordIndex],
      category: 'exclude',
      reason: 'Manually excluded'
    }
    
    console.log('✅ STEP2: Word moved to excluded list')
    ElMessage.info(`"${word.text}" moved to excluded words`)
  }
}

const moveToUse = (word) => {
  console.log('👤 STEP2: Moving word to use:', word.text)
  
  // Find the word in extractedWords and update its category
  const wordIndex = extractedWords.value.findIndex(w => w.id === word.id)
  if (wordIndex !== -1) {
    extractedWords.value[wordIndex] = {
      ...extractedWords.value[wordIndex],
      category: 'use',
      reason: null
    }
    
    console.log('✅ STEP2: Word moved to use list')
    ElMessage.info(`"${word.text}" moved to words to use`)
  }
}

const formatLoadingDecision = (decision) => {
  const decisions = {
    'first_run': 'First run - no previous data',
    'file_only': 'Loaded from current.json',
    'session_data_changed': 'Session data different - using session',
    'data_identical': 'File and session identical',
    'error_fallback': 'Error occurred - using fallback'
  }
  return decisions[decision] || decision
}

const capitalize = (str) => {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

const goBack = () => {
  console.log('🧭 STEP2: Going back to Step 1')
  router.push('/step1')
}

const completeStep = async () => {
  console.log('🎯 STEP2: Complete step request')
  
  if (!canProceed.value) {
    console.warn('⚠️ STEP2: Cannot proceed - no words extracted')
    ElMessage.warning('Please extract words before proceeding')
    return
  }
  
  isCompleting.value = true
  
  try {
    // FIXED: Convert Vue reactive data to plain objects for serialization
    const vocabularyData = {
      extractedWords: JSON.parse(JSON.stringify(extractedWords.value)),
      wordsToUse: JSON.parse(JSON.stringify(wordsToUse.value)),
      excludedWords: JSON.parse(JSON.stringify(excludedWords.value)),
      extractedAt: new Date().toISOString(),
      totalExtracted: extractedWords.value.length
    }
    
    // Create updated project data with plain objects only
    const updatedProjectData = {
      ...JSON.parse(JSON.stringify(projectData.value)),
      vocabulary: vocabularyData
    }
    
    console.log('💾 STEP2: Saving project with vocabulary data')
    console.log('📊 STEP2: Vocabulary summary:', {
      total: vocabularyData.totalExtracted,
      toUse: vocabularyData.wordsToUse.length,
      excluded: vocabularyData.excludedWords.length
    })
    
    // Save to current.json
    const saveResult = await saveCurrentProject(updatedProjectData)
    
    if (saveResult.success) {
      console.log('✅ STEP2: Project saved successfully')
      console.log('📁 STEP2: File saved to:', saveResult.filePath)
      
      ElMessage.success('Step 2 completed successfully! Vocabulary extracted and saved.')
      
      // Navigate to Step 3
      setTimeout(() => {
        console.log('🧭 STEP2: Navigating to Step 3')
        router.push('/step3')
      }, 1500)
    } else {
      console.error('❌ STEP2: Failed to save completed step:', saveResult.error)
      ElMessage.error(`Save failed: ${saveResult.error}`)
    }
    
  } catch (err) {
    console.error('❌ STEP2: Step completion failed:', err)
    ElMessage.error('Error completing step: ' + err.message)
  } finally {
    isCompleting.value = false
  }
}

// Lifecycle
onMounted(() => {
  console.log('✅ STEP2: Component mounted - starting Smart Loading')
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

.lyrics-display {
  background: var(--cg-bg-secondary);
  padding: 1rem;
  border-radius: 4px;
  border-left: 3px solid var(--cg-gold);
  font-family: var(--cg-font-family);
  line-height: 1.6;
  white-space: pre-line;
  color: var(--cg-text-primary);
}

.extraction-info {
  background: var(--cg-bg-secondary);
  padding: 1rem;
  border-radius: 8px;
  text-align: left;
  max-width: 400px;
  margin: 0 auto;
}

.extraction-info p {
  margin: 0.5rem 0;
  color: var(--cg-text-secondary);
}

.extraction-info p:first-child {
  color: var(--cg-gold);
  font-weight: 600;
  margin-bottom: 1rem;
}

.extraction-stats {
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

.word-list {
  max-height: 400px;
  overflow-y: auto;
}

.word-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  margin-bottom: 0.5rem;
  background: var(--cg-bg-secondary);
  border-radius: 4px;
  border: 1px solid var(--cg-border-light);
}

.word-item.excluded {
  opacity: 0.7;
}

.word-content {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.word-text {
  font-weight: 600;
  color: var(--cg-text-primary);
}

.word-type {
  padding: 0.125rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.type-noun { background: rgba(59, 130, 246, 0.2); color: #3B82F6; }
.type-verb { background: rgba(239, 68, 68, 0.2); color: #EF4444; }
.type-adjective { background: rgba(34, 197, 94, 0.2); color: #22C55E; }
.type-adverb { background: rgba(168, 85, 247, 0.2); color: #A855F7; }
.type-pronoun { background: rgba(251, 146, 60, 0.2); color: #FB923C; }
.type-preposition { background: rgba(20, 184, 166, 0.2); color: #14B8A6; }
.type-conjunction { background: rgba(236, 72, 153, 0.2); color: #EC4899; }
.type-idiom { background: rgba(245, 158, 11, 0.2); color: #F59E0B; }

.word-reason {
  font-size: 0.75rem;
  color: var(--cg-text-secondary);
  font-style: italic;
}

.cg-summary-content {
  display: grid;
  gap: 0.5rem;
}

.cg-summary-item {
  color: var(--cg-text-secondary);
}

.cg-summary-item strong {
  color: var(--cg-gold);
  margin-right: 0.5rem;
}

.cg-panel-controls {
  margin-left: auto;
}

.cg-panel-error {
  border-left: 3px solid #EF4444;
  background: rgba(239, 68, 68, 0.1);
}

.cg-panel-error p {
  color: #EF4444;
  margin: 0;
}
</style>