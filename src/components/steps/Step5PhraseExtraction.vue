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
    </div>

    <!-- Step 5 Content -->
    <div class="cg-step-content">
      <div class="cg-step-header">
        <h2 class="cg-step-title">Step 5: Phrase Extraction</h2>
        <p class="cg-step-description">
          Split texts into learning phrases by clicking where you want to divide the text. 
          Each line becomes a phrase that you can split further or merge with adjacent phrases.
        </p>
      </div>

      <!-- Loading State -->
      <div v-if="isLoading" class="cg-loading-container">
        <div class="cg-loading-spinner"></div>
        <div class="cg-loading-text">{{ loadingMessage }}</div>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="cg-error-message">
        <div class="cg-error-icon">⚠️</div>
        <div class="cg-error-text">{{ error }}</div>
      </div>

      <!-- Main Content -->
      <div v-else class="cg-main-content">
        
        <!-- Initialize Button -->
        <div v-if="!showPhrasesInterface" class="cg-initialize-section">
          <button 
            @click="initializePhrases" 
            :disabled="!canInitialize"
            class="cg-btn cg-btn-primary"
          >
            <span class="cg-btn-icon">🚀</span>
            Initialize Phrase Extraction
          </button>
          <p class="cg-initialize-help">
            Load texts from Step 4 (or Step 3) and convert each line into editable phrases
          </p>
        </div>

        <!-- Phrases Interface -->
        <div v-if="showPhrasesInterface" class="cg-phrases-interface">
          
          <!-- Statistics Panel -->
          <div class="cg-stats-panel">
            <div class="cg-stat-item">
              <span class="cg-stat-label">Total Phrases:</span>
              <span class="cg-stat-value">{{ totalPhraseCount }}</span>
            </div>
            <div class="cg-stat-item">
              <span class="cg-stat-label">Average Words:</span>
              <span class="cg-stat-value">{{ averageWordsPerPhrase }}</span>
            </div>
            <div class="cg-stat-item">
              <span class="cg-stat-label">Modified:</span>
              <span class="cg-stat-value">{{ modifiedPhrasesCount }}</span>
            </div>
            <div class="cg-stat-item">
              <span class="cg-stat-label">Optimal Length (4-10 words):</span>
              <span class="cg-stat-value">{{ optimalLengthCount }} ({{ optimalLengthPercentage }}%)</span>
            </div>
          </div>

          <!-- Texts and Phrases -->
          <div class="cg-texts-container" :key="forceRerenderKey">
            <div 
              v-for="textGroup in extractedPhrases" 
              :key="`${textGroup.textId}-${forceRerenderKey}`"
              class="cg-text-group"
            >
              <div class="cg-text-header">
                <h3 class="cg-text-title">{{ textGroup.title }}</h3>
                <div class="cg-text-meta">
                  <span class="cg-text-type">{{ textGroup.contextType || 'Generated Text' }}</span>
                  <span class="cg-phrase-count">{{ textGroup.phrases.length }} phrases</span>
                </div>
              </div>

              <!-- Phrases List -->
              <div class="cg-phrases-list">
                <div 
                  v-for="(phrase, phraseIndex) in textGroup.phrases" 
                  :key="`${phrase.id}-${forceRerenderKey}`"
                  class="cg-phrase-item"
                  :class="{ 
                    'cg-phrase-modified': phrase.modified,
                    'cg-phrase-optimal': phrase.wordCount >= 4 && phrase.wordCount <= 10,
                    'cg-phrase-short': phrase.wordCount < 4,
                    'cg-phrase-long': phrase.wordCount > 10
                  }"
                >
                  <div class="cg-phrase-header">
                    <span class="cg-phrase-number">{{ phraseIndex + 1 }}</span>
                    <span class="cg-phrase-word-count">{{ phrase.wordCount }} words</span>
                    <div class="cg-phrase-actions">
                      <button 
                        @click="mergeWithNext(textGroup.textId, phraseIndex)"
                        :disabled="phraseIndex >= textGroup.phrases.length - 1"
                        class="cg-btn cg-btn-sm cg-btn-secondary"
                        title="Merge with next phrase"
                      >
                        🔗
                      </button>
                      <button 
                        @click="deletePhrase(textGroup.textId, phrase.id)"
                        :disabled="textGroup.phrases.length <= 1"
                        class="cg-btn cg-btn-sm cg-btn-danger"
                        title="Delete phrase"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  <!-- Phrase Text (Clickable for Splitting) -->
                  <div class="cg-phrase-content">
                    <div 
                      class="cg-phrase-text"
                      :contenteditable="true"
                      @click="handlePhraseClick(phrase.id, $event)"
                      @blur="handlePhraseEdit(phrase.id, $event)"
                      @keydown="handlePhraseKeydown(phrase.id, $event)"
                      :data-phrase-id="phrase.id"
                      :data-original-text="phrase.originalText"
                    >{{ phrase.originalText }}</div>
                    
                    <!-- Split Preview -->
                    <div 
                      v-if="splitPreview && splitPreview.phraseId === phrase.id" 
                      class="cg-split-preview"
                    >
                      <div class="cg-split-part cg-split-first">
                        "{{ splitPreview.firstPart }}"
                      </div>
                      <div class="cg-split-divider">➜</div>
                      <div class="cg-split-part cg-split-second">
                        "{{ splitPreview.secondPart }}"
                      </div>
                      <div class="cg-split-actions">
                        <button 
                          @click="confirmSplit"
                          class="cg-btn cg-btn-sm cg-btn-primary"
                        >
                          ✂️ Split Here
                        </button>
                        <button 
                          @click="cancelSplit"
                          class="cg-btn cg-btn-sm cg-btn-secondary"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>

                  <!-- Phrase Metadata -->
                  <div class="cg-phrase-meta">
                    <span v-if="phrase.modified" class="cg-phrase-status">Modified</span>
                    <span class="cg-phrase-id">{{ phrase.id }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Debug Section (remove in production) -->
          <div class="cg-debug-section" style="margin: 20px 0; padding: 16px; background: #fff3cd; border: 1px solid #ffc107; border-radius: 8px;">
            <strong>Debug Info:</strong><br>
            Force Render Key: {{ forceRerenderKey }}<br>
            Total Phrases: {{ totalPhraseCount }}<br>
            <button @click="forceRerenderKey++" class="cg-btn cg-btn-sm cg-btn-secondary">Force Re-render</button>
            <button @click="logCurrentData" class="cg-btn cg-btn-sm cg-btn-secondary">Log Current Data</button>
          </div>

          <!-- Save Section -->
          <div class="cg-save-section">
            <button 
              @click="savePhrases" 
              :disabled="!hasUnsavedChanges || isSaving"
              class="cg-btn cg-btn-primary cg-btn-large"
            >
              <span class="cg-btn-icon">💾</span>
              {{ isSaving ? 'Saving...' : 'Save Phrases' }}
            </button>
            <div v-if="hasUnsavedChanges" class="cg-unsaved-warning">
              ⚠️ You have unsaved changes
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Navigation -->
    <div class="cg-navigation">
      <button 
        @click="$router.push('/step4')" 
        class="cg-btn cg-btn-secondary"
      >
        <span class="cg-btn-icon">←</span>
        Previous
      </button>
      <button 
        @click="$router.push('/step6')" 
        :disabled="!canProceed"
        class="cg-btn cg-btn-primary"
      >
        <span class="cg-btn-icon">→</span>
        Next
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'

console.log('🎯 COMPONENT INIT: Step5PhraseExtraction - Cursor-based splitting approach')

const router = useRouter()
const route = useRoute()

// Define stepNum for progress bar
const stepNum = ref(5)

// Component State
const isLoading = ref(false)
const loadingMessage = ref('')
const error = ref(null)
const isSaving = ref(false)
const hasUnsavedChanges = ref(false)

// Data State
const projectData = ref({})
const sourceTexts = ref([])
const extractedPhrases = ref([])
const splitPreview = ref(null)

// UI State
const showPhrasesInterface = ref(false)
const forceRerenderKey = ref(0) // Add this to force Vue re-render

// Computed Properties
const canInitialize = computed(() => {
  return sourceTexts.value.length > 0
})

const totalPhraseCount = computed(() => {
  return extractedPhrases.value.reduce((sum, textGroup) => {
    return sum + (textGroup.phrases || []).length
  }, 0)
})

const averageWordsPerPhrase = computed(() => {
  if (totalPhraseCount.value === 0) return 0
  const totalWords = extractedPhrases.value.reduce((sum, textGroup) => {
    return sum + (textGroup.phrases || []).reduce((phraseSum, phrase) => {
      return phraseSum + phrase.wordCount
    }, 0)
  }, 0)
  return Math.round((totalWords / totalPhraseCount.value) * 10) / 10
})

const modifiedPhrasesCount = computed(() => {
  return extractedPhrases.value.reduce((sum, textGroup) => {
    return sum + (textGroup.phrases || []).filter(phrase => phrase.modified).length
  }, 0)
})

const optimalLengthCount = computed(() => {
  return extractedPhrases.value.reduce((sum, textGroup) => {
    return sum + (textGroup.phrases || []).filter(phrase => 
      phrase.wordCount >= 4 && phrase.wordCount <= 10
    ).length
  }, 0)
})

const optimalLengthPercentage = computed(() => {
  if (totalPhraseCount.value === 0) return 0
  return Math.round((optimalLengthCount.value / totalPhraseCount.value) * 100)
})

const canProceed = computed(() => {
  return extractedPhrases.value.length > 0 && 
         totalPhraseCount.value > 0 && 
         !hasUnsavedChanges.value
})

// INITIALIZATION FUNCTIONS
const loadProjectData = async () => {
  console.log('📖 STEP5: Starting project data loading')
  isLoading.value = true
  loadingMessage.value = 'Loading project data...'
  error.value = null
  
  try {
    console.log('📊 STEP5: Loading current project file')
    const result = await window.electronAPI.loadCurrentProject()
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to load project')
    }
    
    projectData.value = result.data
    console.log('✅ STEP5: Project data loaded successfully')
    console.log('📊 STEP5: Project data keys:', Object.keys(projectData.value))
    
    // Determine source texts (Step 4 revised texts or Step 3 generated texts)
    if (projectData.value?.revisedTexts && projectData.value.revisedTexts.length > 0) {
      console.log('✅ STEP5: Using revised texts from Step 4:', projectData.value.revisedTexts.length)
      sourceTexts.value = projectData.value.revisedTexts.map(text => ({
        id: text.id || text.originalTextId,
        title: text.title,
        content: text.revisedContent || text.content || [],
        format: text.format,
        contextType: text.contextType
      }))
    } else if (projectData.value?.generatedTexts && projectData.value.generatedTexts.length > 0) {
      console.log('✅ STEP5: Using generated texts from Step 3 (no revisions available):', projectData.value.generatedTexts.length)
      sourceTexts.value = projectData.value.generatedTexts.map(text => ({
        id: text.id,
        title: text.title,
        content: text.content || [],
        format: text.format,
        contextType: text.contextType
      }))
    } else {
      console.warn('⚠️ STEP5: No texts found for phrase extraction')
      error.value = 'No texts found for phrase extraction. Please complete Step 3 and/or Step 4 first.'
      return
    }
    
    console.log('📊 STEP5: Source texts prepared:', sourceTexts.value.length)
    
    // Check if phrases already exist
    if (projectData.value?.extractedPhrases && projectData.value.extractedPhrases.length > 0) {
      console.log('✅ STEP5: Found existing extracted phrases:', projectData.value.extractedPhrases.length)
      extractedPhrases.value = projectData.value.extractedPhrases
      showPhrasesInterface.value = true
    }
    
  } catch (err) {
    console.error('❌ STEP5: Failed to load project data:', err.message)
    error.value = `Failed to load project: ${err.message}`
  } finally {
    isLoading.value = false
    loadingMessage.value = ''
    console.log('🏁 STEP5: Project data loading completed')
  }
}

const initializePhrases = async () => {
  console.log('🚀 STEP5: Initializing phrase extraction from texts')
  isLoading.value = true
  loadingMessage.value = 'Converting texts to phrases...'
  
  try {
    const newExtractedPhrases = []
    let totalPhrases = 0
    
    for (const text of sourceTexts.value) {
      console.log(`📝 STEP5: Processing text "${text.title}" with ${text.content.length} lines`)
      
      const textPhrases = []
      let phraseCounter = 1
      
      // Convert each line to a phrase
      text.content.forEach((line, lineIndex) => {
        if (line && line.trim().length > 0) {
          const cleanLine = line.trim()
          const wordCount = cleanLine.split(/\s+/).length
          
          const phrase = {
            id: `${text.id}_p${phraseCounter++}`,
            originalText: cleanLine,
            wordCount: wordCount,
            textId: text.id,
            phraseIndex: lineIndex,
            modified: false,
            createdAt: new Date().toISOString()
          }
          
          textPhrases.push(phrase)
          console.log(`✅ STEP5: Created phrase ${phrase.id}: "${cleanLine}" (${wordCount} words)`)
        }
      })
      
      if (textPhrases.length > 0) {
        newExtractedPhrases.push({
          textId: text.id,
          title: text.title,
          contextType: text.contextType,
          format: text.format,
          phrases: textPhrases,
          createdAt: new Date().toISOString()
        })
        
        totalPhrases += textPhrases.length
        console.log(`📊 STEP5: Text "${text.title}" converted to ${textPhrases.length} phrases`)
      }
    }
    
    extractedPhrases.value = newExtractedPhrases
    showPhrasesInterface.value = true
    hasUnsavedChanges.value = true
    
    console.log(`✅ STEP5: Initialization completed - ${totalPhrases} total phrases from ${newExtractedPhrases.length} texts`)
    ElMessage.success(`Initialized ${totalPhrases} phrases from ${newExtractedPhrases.length} texts`)
    
  } catch (err) {
    console.error('❌ STEP5: Phrase initialization failed:', err.message)
    error.value = `Initialization failed: ${err.message}`
  } finally {
    isLoading.value = false
    loadingMessage.value = ''
  }
}

// PHRASE MANIPULATION FUNCTIONS
const handlePhraseClick = (phraseId, event) => {
  console.log('👆 STEP5: Phrase clicked for splitting:', phraseId)
  console.log('📊 STEP5: Click event target:', event.target)
  
  // First, find the actual phrase data to compare with DOM
  let actualPhrase = null
  for (const textGroup of extractedPhrases.value) {
    actualPhrase = textGroup.phrases.find(p => p.id === phraseId)
    if (actualPhrase) break
  }
  
  if (actualPhrase) {
    console.log('📊 STEP5: Actual phrase data:', {
      id: actualPhrase.id,
      text: actualPhrase.originalText,
      wordCount: actualPhrase.wordCount
    })
  }
  
  const textElement = event.target
  const selection = window.getSelection()
  
  if (selection.rangeCount === 0) {
    console.warn('⚠️ STEP5: No text selection found')
    return
  }
  
  const range = selection.getRangeAt(0)
  const cursorPosition = range.startOffset
  const fullText = textElement.textContent || textElement.innerText || ''
  
  console.log('📊 STEP5: Cursor position:', cursorPosition, 'Full text length:', fullText.length)
  console.log('📊 STEP5: DOM text:', `"${fullText}"`)
  console.log('📊 STEP5: Data text:', actualPhrase ? `"${actualPhrase.originalText}"` : 'NOT FOUND')
  console.log('📊 STEP5: Text match:', fullText === actualPhrase?.originalText)
  
  if (cursorPosition === 0 || cursorPosition === fullText.length) {
    console.log('⚠️ STEP5: Cannot split at text boundaries')
    ElMessage.warning('Click in the middle of the text to split it')
    return
  }
  
  const firstPart = fullText.substring(0, cursorPosition).trim()
  const secondPart = fullText.substring(cursorPosition).trim()
  
  console.log('📊 STEP5: Split parts - First:', `"${firstPart}"`, 'Second:', `"${secondPart}"`)
  
  if (firstPart.length === 0 || secondPart.length === 0) {
    console.log('⚠️ STEP5: Split would create empty part')
    ElMessage.warning('Split would create an empty phrase')
    return
  }
  
  splitPreview.value = {
    phraseId: phraseId,
    position: cursorPosition,
    firstPart: firstPart,
    secondPart: secondPart
  }
  
  console.log('✅ STEP5: Split preview created successfully:', splitPreview.value)
}

// Debug function to log current data state
const logCurrentData = () => {
  console.log('🔍 DEBUG: Current extractedPhrases state:')
  extractedPhrases.value.forEach((textGroup, textIndex) => {
    console.log(`📊 Text ${textIndex} (${textGroup.textId}):`)
    textGroup.phrases.forEach((phrase, phraseIndex) => {
      console.log(`  ${phraseIndex}: ${phrase.id} - "${phrase.originalText}" (${phrase.wordCount} words)`)
    })
  })
  console.log('🔍 DEBUG: Total phrases:', totalPhraseCount.value)
  console.log('🔍 DEBUG: Force render key:', forceRerenderKey.value)
}

const confirmSplit = async () => {
  if (!splitPreview.value) return
  
  console.log('✂️ STEP5: Confirming phrase split:', splitPreview.value.phraseId)
  console.log('📊 STEP5: Split preview data:', splitPreview.value)
  
  const { phraseId, firstPart, secondPart } = splitPreview.value
  
  // Find the text group and phrase
  let textGroupIndex = -1
  let phraseIndex = -1
  
  for (let i = 0; i < extractedPhrases.value.length; i++) {
    const index = extractedPhrases.value[i].phrases.findIndex(p => p.id === phraseId)
    if (index !== -1) {
      textGroupIndex = i
      phraseIndex = index
      break
    }
  }
  
  console.log('🔍 STEP5: Found phrase at textGroupIndex:', textGroupIndex, 'phraseIndex:', phraseIndex)
  
  if (textGroupIndex === -1 || phraseIndex === -1) {
    console.error('❌ STEP5: Phrase not found for splitting:', phraseId)
    return
  }
  
  const originalPhrase = extractedPhrases.value[textGroupIndex].phrases[phraseIndex]
  console.log('📋 STEP5: Original phrase before split:', originalPhrase)
  
  // Create two new phrases
  const firstPhrase = {
    ...originalPhrase,
    originalText: firstPart,
    wordCount: firstPart.split(/\s+/).length,
    modified: true,
    lastModified: new Date().toISOString()
  }
  
  const secondPhrase = {
    ...originalPhrase,
    id: `${originalPhrase.id}_split_${Date.now()}`,
    originalText: secondPart,
    wordCount: secondPart.split(/\s+/).length,
    modified: true,
    lastModified: new Date().toISOString()
  }
  
  console.log('📋 STEP5: Created first phrase:', firstPhrase)
  console.log('📋 STEP5: Created second phrase:', secondPhrase)
  
  // CRITICAL: Force complete Vue reactivity by replacing the entire array
  const newExtractedPhrases = JSON.parse(JSON.stringify(extractedPhrases.value))
  
  // Replace the original phrase with the two new phrases
  newExtractedPhrases[textGroupIndex].phrases.splice(phraseIndex, 1, firstPhrase, secondPhrase)
  
  // Force Vue to re-render completely by replacing the ref
  extractedPhrases.value = newExtractedPhrases
  
  console.log('📊 STEP5: Updated phrases count:', newExtractedPhrases[textGroupIndex].phrases.length)
  console.log('📊 STEP5: All phrases after split:', 
    newExtractedPhrases[textGroupIndex].phrases.map((p, idx) => ({ 
      index: idx,
      id: p.id, 
      text: p.originalText,
      wordCount: p.wordCount
    }))
  )
  
  // CRITICAL: Verify the data was actually updated
  console.log('🔍 STEP5: Verification - Current extractedPhrases in memory:',
    extractedPhrases.value[textGroupIndex].phrases.map((p, idx) => ({
      index: idx,
      id: p.id,
      text: p.originalText,
      wordCount: p.wordCount
    }))
  )
  
  hasUnsavedChanges.value = true
  splitPreview.value = null
  
  // Force Vue to update the DOM and re-render components
  forceRerenderKey.value++
  await nextTick()
  
  console.log('✅ STEP5: Phrase split completed successfully')
  console.log(`📊 STEP5: Split result: "${firstPart}" | "${secondPart}"`)
  console.log(`🔄 STEP5: Forced re-render with key: ${forceRerenderKey.value}`)
  
  ElMessage.success(`Phrase split: "${firstPart}" → "${secondPart}"`)
}

const cancelSplit = () => {
  console.log('❌ STEP5: Canceling phrase split')
  splitPreview.value = null
}

const handlePhraseEdit = (phraseId, event) => {
  const newText = event.target.textContent.trim()
  const originalText = event.target.dataset.originalText
  
  if (newText === originalText) return
  
  console.log('📝 STEP5: Phrase text edited:', phraseId)
  console.log(`📊 STEP5: Text change: "${originalText}" → "${newText}"`)
  
  // Find and update the phrase
  for (const textGroup of extractedPhrases.value) {
    const phrase = textGroup.phrases.find(p => p.id === phraseId)
    if (phrase) {
      phrase.originalText = newText
      phrase.wordCount = newText.split(/\s+/).length
      phrase.modified = true
      phrase.lastModified = new Date().toISOString()
      hasUnsavedChanges.value = true
      
      // Update the dataset attribute
      event.target.dataset.originalText = newText
      
      console.log('✅ STEP5: Phrase updated via text editing')
      break
    }
  }
}

const handlePhraseKeydown = (phraseId, event) => {
  // Handle Enter key to confirm edit, Escape to cancel
  if (event.key === 'Enter') {
    event.preventDefault()
    event.target.blur()
  } else if (event.key === 'Escape') {
    event.preventDefault()
    // Restore original text
    event.target.textContent = event.target.dataset.originalText
    event.target.blur()
  }
}

const mergeWithNext = (textId, phraseIndex) => {
  console.log('🔗 STEP5: Merging phrase with next:', { textId, phraseIndex })
  
  const textGroup = extractedPhrases.value.find(t => t.textId === textId)
  if (!textGroup || phraseIndex >= textGroup.phrases.length - 1) {
    console.warn('⚠️ STEP5: Cannot merge - no next phrase available')
    return
  }
  
  const currentPhrase = textGroup.phrases[phraseIndex]
  const nextPhrase = textGroup.phrases[phraseIndex + 1]
  
  const combinedText = `${currentPhrase.originalText} ${nextPhrase.originalText}`
  const combinedWordCount = combinedText.split(/\s+/).length
  
  // Create merged phrase
  const mergedPhrase = {
    ...currentPhrase,
    originalText: combinedText,
    wordCount: combinedWordCount,
    modified: true,
    lastModified: new Date().toISOString()
  }
  
  // Replace two phrases with merged phrase
  textGroup.phrases.splice(phraseIndex, 2, mergedPhrase)
  
  hasUnsavedChanges.value = true
  console.log('✅ STEP5: Phrases merged successfully')
  console.log(`📊 STEP5: Merged result: "${combinedText}" (${combinedWordCount} words)`)
  ElMessage.success(`Phrases merged: "${combinedText}"`)
}

const deletePhrase = (textId, phraseId) => {
  console.log('🗑️ STEP5: Deleting phrase:', { textId, phraseId })
  
  const textGroup = extractedPhrases.value.find(t => t.textId === textId)
  if (!textGroup) return
  
  if (textGroup.phrases.length <= 1) {
    console.warn('⚠️ STEP5: Cannot delete - last phrase in text')
    ElMessage.warning('Cannot delete the last phrase in a text')
    return
  }
  
  const phraseIndex = textGroup.phrases.findIndex(p => p.id === phraseId)
  if (phraseIndex === -1) return
  
  const phrase = textGroup.phrases[phraseIndex]
  textGroup.phrases.splice(phraseIndex, 1)
  
  hasUnsavedChanges.value = true
  console.log('✅ STEP5: Phrase deleted successfully')
  ElMessage.success(`Phrase deleted: "${phrase.originalText}"`)
}

// CLEANUP FUNCTION for Step 5 - Fix malformed phrase IDs after manual splits
const cleanupMalformedIds = (phrasesData) => {
  console.log('🧹 STEP5: Starting cleanup of malformed phrase IDs')
  
  // Process each text group separately
  const cleanedData = phrasesData.map((textGroup, textIndex) => {
    console.log(`🔍 STEP5: Processing text group ${textGroup.textId}`)
    
    // Check if this text group has any malformed IDs
    const hasMalformedIds = textGroup.phrases.some(phrase => phrase.id.includes('_split_'))
    
    if (!hasMalformedIds) {
      console.log(`✅ STEP5: Text group ${textGroup.textId} is clean - no changes needed`)
      return textGroup // Return unchanged
    }
    
    console.log(`🔧 STEP5: Text group ${textGroup.textId} needs cleanup`)
    console.log(`📊 STEP5: Found ${textGroup.phrases.length} phrases to renumber`)
    
    // Extract base text ID for new ID pattern
    const baseTextId = textGroup.textId
    
    // Renumber all phrases based on array position
    const cleanedPhrases = textGroup.phrases.map((phrase, index) => {
      const newId = `${baseTextId}_p${index + 1}` // p1, p2, p3, etc.
      
      // Only log if the ID actually changed
      if (phrase.id !== newId) {
        console.log(`🔄 STEP5: ${phrase.id} → ${newId}`)
      }
      
      return {
        ...phrase,  // Keep all other data (originalText, wordCount, etc.)
        id: newId   // Replace with clean sequential ID
      }
    })
    
    console.log(`✅ STEP5: Text group ${textGroup.textId} cleanup completed`)
    
    return {
      ...textGroup,
      phrases: cleanedPhrases
    }
  })
  
  console.log('✅ STEP5: Malformed ID cleanup completed')
  return cleanedData
}

// SAVE FUNCTION - FIXED to prevent corruption
const savePhrases = async () => {
  console.log('💾 STEP5: Starting save process for extracted phrases')
  isSaving.value = true
  
  try {
    // CRITICAL: Load existing project data but REPLACE extractedPhrases completely
    console.log('📖 STEP5: Loading existing project data to preserve other steps')
    const existingResult = await window.electronAPI.loadCurrentProject()
    
    let baseProjectData = {}
    if (existingResult.success && existingResult.data) {
      baseProjectData = existingResult.data
      console.log('✅ STEP5: Existing project data loaded - preserving other steps')
      console.log('📊 STEP5: Existing data keys:', Object.keys(baseProjectData))
      
      // CRITICAL: Remove old extractedPhrases completely to avoid corruption
      if (baseProjectData.extractedPhrases) {
        console.log('🗑️ STEP5: Removing old extractedPhrases to prevent corruption')
        delete baseProjectData.extractedPhrases
      }
    } else {
      console.warn('⚠️ STEP5: No existing data found - using current project data')
      baseProjectData = JSON.parse(JSON.stringify(projectData.value))
    }
    
    // CRITICAL: Convert reactive data to plain objects (no Vue reactivity)
    console.log('📊 STEP5: Converting reactive data to plain objects')
    const phrasesData = JSON.parse(JSON.stringify(extractedPhrases.value))
    
    const cleanedPhrasesData = cleanupMalformedIds(phrasesData)

    console.log('📊 STEP5: Data being saved:', {
      totalTexts: phrasesData.length,
      totalPhrases: phrasesData.reduce((sum, text) => sum + text.phrases.length, 0),
      firstTextPhrases: phrasesData[0]?.phrases?.length || 0
    })
    
    // CRITICAL: Completely replace extractedPhrases with current data
    const updatedProjectData = {
      ...baseProjectData,
      extractedPhrases: cleanedPhrasesData, // REPLACE, don't merge
      metadata: {
        ...baseProjectData.metadata,
        completedSteps: {
          ...baseProjectData.metadata?.completedSteps,
          5: {
            completed: true,
            completedAt: new Date().toISOString(),
            stepName: 'phrase_extraction',
            method: 'cursor_based_splitting',
            totalPhrases: totalPhraseCount.value,
            totalTexts: phrasesData.length,
            averageWordsPerPhrase: averageWordsPerPhrase.value,
            optimalLengthPercentage: optimalLengthPercentage.value
          }
        }
      }
    }
    
    console.log('💾 STEP5: Saving updated project data')
    console.log('📊 STEP5: Final data structure check:', {
      hasExtractedPhrases: !!updatedProjectData.extractedPhrases,
      extractedPhrasesCount: updatedProjectData.extractedPhrases?.length || 0,
      totalSavedPhrases: updatedProjectData.extractedPhrases?.reduce((sum, text) => sum + text.phrases.length, 0) || 0
    })
    
    const saveResult = await window.electronAPI.saveCurrentProject(updatedProjectData)
    
    if (!saveResult.success) {
      throw new Error(saveResult.error || 'Failed to save project')
    }
    
    hasUnsavedChanges.value = false
    console.log('✅ STEP5: Phrases saved successfully')
    ElMessage.success(`Saved ${totalPhraseCount.value} phrases successfully`)
    
  } catch (err) {
    console.error('❌ STEP5: Save failed:', err.message)
    ElMessage.error(`Save failed: ${err.message}`)
  } finally {
    isSaving.value = false
    console.log('🏁 STEP5: Save process completed')
  }
}

// UTILITY FUNCTIONS
const getCaretPosition = (element) => {
  let caretPos = 0
  const selection = window.getSelection()
  
  if (selection.rangeCount > 0) {
    const range = selection.getRangeAt(0)
    const preCaretRange = range.cloneRange()
    preCaretRange.selectNodeContents(element)
    preCaretRange.setEnd(range.endContainer, range.endOffset)
    caretPos = preCaretRange.toString().length
  }
  
  return caretPos
}

// LIFECYCLE
onMounted(async () => {
  console.log('🎯 STEP5: Component mounted - starting initialization')
  await loadProjectData()
})
</script>

<style scoped>
.cg-step-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: #f8f9fa;
  min-height: 100vh;
}

/* Project File Display */
.cg-project-file {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  background: white;
  border-radius: 8px;
  margin-bottom: 24px;
  border-left: 4px solid #007bff;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.cg-file-icon {
  font-size: 20px;
  margin-right: 12px;
}

.cg-file-details {
  flex: 1;
}

.cg-file-label {
  font-size: 12px;
  color: #6c757d;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.cg-file-path {
  font-size: 14px;
  color: #495057;
  font-weight: 600;
  font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
}

/* Progress Bar */
.cg-progress-bar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 32px;
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.cg-progress-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  position: relative;
}

.cg-progress-step:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 20px;
  right: -50%;
  width: 100%;
  height: 2px;
  background: #e9ecef;
  z-index: 1;
}

.cg-progress-step.active .cg-step-circle {
  background: #007bff;
  color: white;
}

.cg-step-circle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #e9ecef;
  color: #6c757d;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  margin-bottom: 8px;
  position: relative;
  z-index: 2;
}

.cg-step-label {
  font-size: 12px;
  color: #6c757d;
  text-align: center;
  font-weight: 500;
}

/* Main Content */
.cg-step-content {
  background: white;
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  margin-bottom: 24px;
}

.cg-step-header {
  margin-bottom: 32px;
}

.cg-step-title {
  font-size: 28px;
  font-weight: 700;
  color: #212529;
  margin: 0 0 12px 0;
}

.cg-step-description {
  font-size: 16px;
  color: #6c757d;
  line-height: 1.6;
  margin: 0;
}

/* Loading States */
.cg-loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60px 20px;
}

.cg-loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #007bff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.cg-loading-text {
  font-size: 16px;
  color: #6c757d;
}

/* Error States */
.cg-error-message {
  display: flex;
  align-items: center;
  padding: 20px;
  background: #f8d7da;
  border: 1px solid #f5c6cb;
  border-radius: 8px;
  color: #721c24;
}

.cg-error-icon {
  font-size: 24px;
  margin-right: 12px;
}

.cg-error-text {
  font-size: 16px;
  line-height: 1.5;
}

/* Initialize Section */
.cg-initialize-section {
  text-align: center;
  padding: 60px 20px;
}

.cg-initialize-help {
  margin-top: 16px;
  font-size: 14px;
  color: #6c757d;
  line-height: 1.5;
}

/* Statistics Panel */
.cg-stats-panel {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  padding: 20px;
  background: #e3f2fd;
  border: 1px solid #bbdefb;
  border-radius: 8px;
  margin-bottom: 24px;
}

.cg-stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.cg-stat-label {
  font-size: 12px;
  color: #1565c0;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
}

.cg-stat-value {
  font-size: 20px;
  font-weight: 700;
  color: #0d47a1;
}

/* Texts Container */
.cg-texts-container {
  margin-bottom: 32px;
}

.cg-text-group {
  margin-bottom: 32px;
  border: 2px solid #e3f2fd;
  border-radius: 12px;
  overflow: hidden;
  background: white;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.cg-text-header {
  padding: 20px;
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  border-bottom: 2px solid #90caf9;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cg-text-title {
  font-size: 20px;
  font-weight: 700;
  color: #0d47a1;
  margin: 0;
}

.cg-text-meta {
  display: flex;
  align-items: center;
  gap: 12px;
}

.cg-text-type {
  font-size: 12px;
  color: #1565c0;
  background: #e8f4fd;
  padding: 6px 12px;
  border-radius: 16px;
  font-weight: 600;
  border: 1px solid #90caf9;
}

.cg-phrase-count {
  font-size: 14px;
  color: #1976d2;
  font-weight: 700;
  background: white;
  padding: 6px 12px;
  border-radius: 16px;
  border: 2px solid #42a5f5;
}

/* Phrases List */
.cg-phrases-list {
  padding: 20px;
  background: #fafafa;
}

.cg-phrase-item {
  margin-bottom: 20px;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  overflow: hidden;
  background: white;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.cg-phrase-item:hover {
  border-color: #2196f3;
  box-shadow: 0 4px 16px rgba(33,150,243,0.2);
  transform: translateY(-2px);
}

.cg-phrase-item.cg-phrase-modified {
  border-left: 6px solid #ff9800;
  background: #fff8e1;
}

.cg-phrase-item.cg-phrase-optimal {
  border-left: 6px solid #4caf50;
  background: #f1f8e9;
}

.cg-phrase-item.cg-phrase-short {
  border-left: 6px solid #ff5722;
  background: #fbe9e7;
}

.cg-phrase-item.cg-phrase-long {
  border-left: 6px solid #f44336;
  background: #ffebee;
}

/* Phrase Header */
.cg-phrase-header {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  background: #f5f5f5;
  border-bottom: 1px solid #e0e0e0;
  font-size: 13px;
}

.cg-phrase-number {
  font-weight: 700;
  color: #1976d2;
  margin-right: 16px;
  background: #e3f2fd;
  padding: 4px 8px;
  border-radius: 6px;
  min-width: 24px;
  text-align: center;
}

.cg-phrase-word-count {
  color: #424242;
  margin-right: auto;
  font-weight: 600;
}

.cg-phrase-actions {
  display: flex;
  gap: 8px;
}

/* Phrase Content */
.cg-phrase-content {
  position: relative;
}

.cg-phrase-text {
  padding: 20px;
  font-size: 18px;
  line-height: 1.6;
  color: #212529;
  cursor: text;
  min-height: 24px;
  border: none;
  outline: none;
  transition: all 0.3s ease;
  background: white;
  font-weight: 500;
}

.cg-phrase-text:hover {
  background-color: #f0f8ff;
  border-radius: 8px;
}

.cg-phrase-text:focus {
  background-color: #fff3cd;
  border: 2px solid #ffc107;
  border-radius: 8px;
  box-shadow: 0 0 0 3px rgba(255,193,7,0.2);
}

/* Split Preview */
.cg-split-preview {
  padding: 20px;
  background: linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%);
  border-top: 2px solid #4caf50;
}

.cg-split-part {
  padding: 12px 16px;
  margin: 8px 0;
  border-radius: 8px;
  font-size: 16px;
  font-style: italic;
  font-weight: 500;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.cg-split-first {
  background: #e8f5e8;
  border: 2px solid #4caf50;
  color: #2e7d32;
}

.cg-split-second {
  background: #e3f2fd;
  border: 2px solid #2196f3;
  color: #1565c0;
}

.cg-split-divider {
  text-align: center;
  font-size: 24px;
  color: #4caf50;
  margin: 12px 0;
  font-weight: bold;
}

.cg-split-actions {
  display: flex;
  gap: 12px;
  margin-top: 16px;
  justify-content: center;
}

/* Phrase Metadata */
.cg-phrase-meta {
  padding: 8px 16px;
  background: #f8f9fa;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  color: #6c757d;
  border-top: 1px solid #e0e0e0;
}

.cg-phrase-status {
  background: #ff9800;
  color: white;
  padding: 3px 8px;
  border-radius: 12px;
  font-weight: 600;
  font-size: 10px;
}

.cg-phrase-id {
  font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
  background: #e9ecef;
  padding: 2px 6px;
  border-radius: 4px;
}

/* Save Section */
.cg-save-section {
  text-align: center;
  padding: 32px;
  background: linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%);
  border-radius: 12px;
  border: 2px solid #4caf50;
}

.cg-unsaved-warning {
  margin-top: 16px;
  color: #f57c00;
  font-size: 14px;
  font-weight: 600;
  background: #fff3e0;
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid #ffb74d;
  display: inline-block;
}

/* Navigation */
.cg-navigation {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

/* Buttons */
.cg-btn {
  display: inline-flex;
  align-items: center;
  padding: 12px 24px;
  border: 2px solid transparent;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.3s ease;
  background: none;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.cg-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none !important;
}

.cg-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
}

.cg-btn-icon {
  margin-right: 8px;
  font-size: 16px;
}

.cg-btn-primary {
  background: linear-gradient(135deg, #2196f3 0%, #1976d2 100%);
  border-color: #1976d2;
  color: white;
}

.cg-btn-primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #1976d2 0%, #1565c0 100%);
  border-color: #1565c0;
}

.cg-btn-secondary {
  background: linear-gradient(135deg, #757575 0%, #616161 100%);
  border-color: #616161;
  color: white;
}

.cg-btn-secondary:hover:not(:disabled) {
  background: linear-gradient(135deg, #616161 0%, #424242 100%);
  border-color: #424242;
}

.cg-btn-danger {
  background: linear-gradient(135deg, #f44336 0%, #d32f2f 100%);
  border-color: #d32f2f;
  color: white;
}

.cg-btn-danger:hover:not(:disabled) {
  background: linear-gradient(135deg, #d32f2f 0%, #c62828 100%);
  border-color: #c62828;
}

.cg-btn-sm {
  padding: 8px 16px;
  font-size: 12px;
}

.cg-btn-large {
  padding: 16px 32px;
  font-size: 16px;
}

/* Responsive Design */
@media (max-width: 768px) {
  .cg-step-container {
    padding: 16px;
  }
  
  .cg-progress-bar {
    flex-direction: column;
    gap: 16px;
  }
  
  .cg-progress-step:not(:last-child)::after {
    display: none;
  }
  
  .cg-step-content {
    padding: 20px;
  }
  
  .cg-stats-panel {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .cg-navigation {
    flex-direction: column;
  }
  
  .cg-text-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .cg-phrase-header {
    flex-wrap: wrap;
    gap: 8px;
  }
  
  .cg-split-actions {
    flex-direction: column;
  }
  
  .cg-phrase-text {
    font-size: 16px;
    padding: 16px;
  }
}
</style>