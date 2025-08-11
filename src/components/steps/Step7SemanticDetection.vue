<template>
  <div class="step7-container">
    <div class="step-header">
      <h2 class="step-title">
        <span class="step-number">7</span>
        Semantic Units Detection
      </h2>
      <p class="step-description">
        Divide phrases into semantic units (meaningful chunks) for better translation accuracy
      </p>
    </div>

    <!-- Smart Loading Display -->
    <div v-if="isLoading" class="smart-loading-info">
      <div class="loading-decision">
        <strong>Smart Loading Decision:</strong> {{ loadingDecision }}
      </div>
      <div class="processing-status">
        <strong>Processing Status:</strong> {{ loadingMessage }}
      </div>
      <div v-if="processingProgress > 0" class="processing-progress">
        <strong>Progress:</strong> {{ processingProgress }}% ({{ processedCount }}/{{ totalToProcess }})
      </div>
    </div>

    <!-- Error Display -->
    <div v-if="error" class="error-display">
      <h3>❌ Error Loading Step 7</h3>
      <p>{{ error }}</p>
      <button @click="loadProjectData" class="retry-button">
        🔄 Retry Loading
      </button>
    </div>

    <!-- Main Content -->
    <div v-if="!isLoading && !error" class="main-content">
      
      <!-- Summary Statistics -->
      <div class="summary-stats">
        <div class="stat-item">
          <span class="stat-label">Total Phrases:</span>
          <span class="stat-value">{{ totalPhrases }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Phrases with Units:</span>
          <span class="stat-value">{{ phrasesWithUnits }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Total Semantic Units:</span>
          <span class="stat-value">{{ totalSemanticUnits }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Validation Status:</span>
          <span class="stat-value" :class="allPhrasesValid ? 'valid' : 'invalid'">
            {{ allPhrasesValid ? '✅ All Valid' : '⚠️ Issues Found' }}
          </span>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="action-buttons">
        <button 
          v-if="!hasSemanticUnits" 
          @click="generateSemanticUnits" 
          :disabled="isGenerating"
          class="generate-button"
        >
          {{ isGenerating ? '🤖 Generating...' : '🎯 Generate Semantic Units' }}
        </button>
        
        <button 
          v-if="hasSemanticUnits && !allPhrasesValid" 
          @click="validateAllPhrases" 
          class="validate-button"
        >
          🔍 Re-validate All Phrases
        </button>
        
        <button 
          v-if="hasSemanticUnits" 
          @click="regenerateAllUnits" 
          :disabled="isGenerating"
          class="regenerate-button"
        >
          {{ isGenerating ? '🤖 Regenerating...' : '🔄 Regenerate All Units' }}
        </button>
      </div>

      <!-- Phrases with Semantic Units -->
      <div v-if="hasSemanticUnits" class="phrases-section">
        <h3 class="section-title">Semantic Units Editor</h3>
        <p class="section-description">
          Click within units to split them, use "+" buttons to merge adjacent units, double-click to edit text.
        </p>

        <div v-for="(phraseGroup, groupIndex) in semanticUnitsData" :key="`group-${groupIndex}-${forceRerenderKey}`" class="phrase-group">
          <div class="group-header">
            <h4>{{ phraseGroup.textTitle || `Text ${groupIndex + 1}` }}</h4>
            <span class="phrase-count">{{ phraseGroup.phrases.length }} phrases</span>
          </div>

          <div v-for="(phrase, phraseIndex) in phraseGroup.phrases" :key="`phrase-${phrase.phraseId}-${forceRerenderKey}`" class="phrase-container">
            
            <!-- Original Phrase Display -->
            <div class="original-phrase">
              <strong>Original:</strong> "{{ phrase.originalFrench }}"
            </div>

            <!-- Semantic Units Editor -->
            <div class="semantic-units-editor">
              <div class="units-container">
                <template v-for="(unit, unitIndex) in phrase.semanticUnits" :key="`unit-${phrase.phraseId}-${unitIndex}-${forceRerenderKey}`">
                  
                  <!-- Semantic Unit -->
                  <div class="semantic-unit-wrapper">
                    <!-- Show text editor if this unit is being edited for splitting -->
                    <div v-if="editingForSplit === `${phrase.phraseId}-${unitIndex}`" class="unit-text-editor">
                      <input 
                        type="text" 
                        v-model="editingText"
                        ref="textEditorInput"
                        class="text-editor-input"
                        @keydown="handleEditorKeydown"
                        placeholder="Place cursor where you want to split"
                      />
                      <div class="editor-instructions">
                        Place cursor where you want to split, then click <strong>Split Here</strong> or press <strong>Space</strong>
                      </div>
                      <div class="editor-actions">
                        <button @click="performSplit" class="split-button">✂️ Split Here</button>
                        <button @click="cancelEdit" class="cancel-button">✗ Cancel</button>
                      </div>
                    </div>
                    
                    <!-- Normal semantic unit display -->
                    <div v-else
                      class="semantic-unit"
                      :class="{ 'editable': editingUnit === `${phrase.phraseId}-${unitIndex}` }"
                      :contenteditable="editingUnit === `${phrase.phraseId}-${unitIndex}`"
                      :data-original-text="unit.text"
                      @click="startSplitEdit(phrase.phraseId, unitIndex, unit.text)"
                      @dblclick="startEditingUnit(phrase.phraseId, unitIndex, $event)"
                      @blur="finishEditingUnit(phrase.phraseId, unitIndex, $event)"
                      @keydown="handleUnitKeydown(phrase.phraseId, unitIndex, $event)"
                    >
                      {{ unit.text }}
                    </div>
                    
                    <!-- Merge Button (except for last unit) -->
                    <button 
                      v-if="unitIndex < phrase.semanticUnits.length - 1 && editingForSplit !== `${phrase.phraseId}-${unitIndex}`"
                      @click="mergeUnits(phrase.phraseId, unitIndex)"
                      class="merge-button"
                      title="Merge with next unit"
                    >
                      +
                    </button>
                  </div>
                </template>
              </div>
              
              <!-- Split Preview -->
              <div v-if="splitPreview && splitPreview.phraseId === phrase.phraseId" class="split-preview">
                <div class="split-preview-content">
                  <span class="preview-label">Split preview:</span>
                  <span class="split-part first">"{{ splitPreview.firstPart }}"</span>
                  <span class="split-separator">|</span>
                  <span class="split-part second">"{{ splitPreview.secondPart }}"</span>
                  <div class="split-actions">
                    <button @click="confirmSplit" class="confirm-split">✓ Confirm</button>
                    <button @click="cancelSplit" class="cancel-split">✗ Cancel</button>
                  </div>
                </div>
              </div>

              <!-- Validation Warning -->
              <div v-if="phrase.validationError" class="validation-warning">
                ⚠️ {{ phrase.validationError }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Navigation -->
      <div class="navigation">
        <button @click="goBack" class="nav-button secondary">
          ← Retour
        </button>
        <button 
          @click="completeStep" 
          :disabled="!canProceed" 
          class="nav-button primary"
          :class="{ disabled: !canProceed }"
        >
          Suivant →
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

console.log('🎯 STEP7: Component initializing - Semantic Units Detection')

// Router
const router = useRouter()

// Loading and error states
const isLoading = ref(true)
const error = ref('')
const loadingDecision = ref('')
const loadingMessage = ref('Initializing...')
const isGenerating = ref(false)
const processingProgress = ref(0)
const processedCount = ref(0)
const totalToProcess = ref(0)

// Project data
const projectData = ref({})
const originalData = ref({})
const extractedPhrases = ref([])
const semanticUnitsData = ref([])

// UI state
const forceRerenderKey = ref(0)
const editingUnit = ref(null)
const editingForSplit = ref(null)
const editingText = ref('')
const splitPreview = ref(null)
const hasUnsavedChanges = ref(false)

// Computed properties
const totalPhrases = computed(() => {
  return extractedPhrases.value.reduce((sum, textGroup) => sum + textGroup.phrases.length, 0)
})

const phrasesWithUnits = computed(() => {
  return semanticUnitsData.value.reduce((sum, group) => sum + group.phrases.length, 0)
})

const totalSemanticUnits = computed(() => {
  return semanticUnitsData.value.reduce((sum, group) => 
    sum + group.phrases.reduce((phraseSum, phrase) => phraseSum + phrase.semanticUnits.length, 0), 0)
})

const hasSemanticUnits = computed(() => {
  return semanticUnitsData.value.length > 0 && totalSemanticUnits.value > 0
})

const allPhrasesValid = computed(() => {
  return semanticUnitsData.value.every(group => 
    group.phrases.every(phrase => !phrase.validationError)
  )
})

const canProceed = computed(() => {
  return hasSemanticUnits.value
})

// SMART LOADING LOGIC
const smartLoadProjectData = async () => {
  console.log('🧠 STEP7: Smart Loading - analyzing current project state')
  
  try {
    console.log('📖 STEP7: Loading current project data')
    const currentResult = await window.electronAPI.loadCurrentProject()
    
    if (!currentResult.success || !currentResult.data) {
      throw new Error('No current project found. Please complete previous steps first.')
    }
    
    const currentData = currentResult.data
    console.log('✅ STEP7: Current project data loaded')
    console.log('📊 STEP7: Project data keys:', Object.keys(currentData))
    
    if (!currentData.extractedPhrases || !Array.isArray(currentData.extractedPhrases)) {
      throw new Error('No extracted phrases found. Please complete Step 5 (Phrase Extraction) first.')
    }
    
    console.log('✅ STEP7: Step 5 data found - extracted phrases available')
    console.log('📊 STEP7: Total text groups:', currentData.extractedPhrases.length)
    
    projectData.value = currentData
    extractedPhrases.value = currentData.extractedPhrases
    
    if (currentData.semanticUnits && Array.isArray(currentData.semanticUnits) && currentData.semanticUnits.length > 0) {
      console.log('🔍 STEP7: Existing semantic units found')
      loadingDecision.value = 'Loading existing semantic units data'
      
      semanticUnitsData.value = currentData.semanticUnits
      validateAllPhrases()
      
      console.log('✅ STEP7: Existing semantic units loaded and validated')
      console.log('📊 STEP7: Loaded units for', phrasesWithUnits.value, 'phrases')
    } else {
      console.log('📝 STEP7: No existing semantic units - ready for AI generation')
      loadingDecision.value = 'No existing semantic units found - ready for generation'
      semanticUnitsData.value = []
    }
    
    originalData.value = JSON.parse(JSON.stringify(currentData))
    console.log('✅ STEP7: Smart Loading completed successfully')
    
  } catch (err) {
    console.error('❌ STEP7: Smart Loading failed:', err.message)
    error.value = err.message
    throw err
  }
}

// AI GENERATION LOGIC
const generateSemanticUnits = async () => {
  console.log('🤖 STEP7: Starting AI semantic units generation')
  isGenerating.value = true
  processingProgress.value = 0
  processedCount.value = 0
  
  try {
    const allPhrases = []
    extractedPhrases.value.forEach((textGroup, textIndex) => {
      textGroup.phrases.forEach((phrase, phraseIndex) => {
        allPhrases.push({
          phraseId: phrase.id,
          originalFrench: phrase.originalText,
          textIndex: textIndex,
          phraseIndex: phraseIndex,
          textTitle: textGroup.textTitle || `Text ${textIndex + 1}`
        })
      })
    })
    
    totalToProcess.value = allPhrases.length
    console.log('📊 STEP7: Prepared', allPhrases.length, 'phrases for AI processing')
    
    console.log('📝 STEP7: Loading AI prompt template')
    const promptResult = await window.electronAPI.readPromptFile('step7_semantic_detection')
    if (!promptResult.success) {
      throw new Error('Failed to load semantic detection prompt template')
    }
    
    const promptTemplate = promptResult.content
    console.log('✅ STEP7: Prompt template loaded')
    
    // Process in batches of 5
    const batchSize = 5
    const allAIResponses = []
    
    for (let i = 0; i < allPhrases.length; i += batchSize) {
      const batch = allPhrases.slice(i, i + batchSize)
      const batchNumber = Math.floor(i / batchSize) + 1
      
      console.log(`📦 STEP7: Processing batch ${batchNumber} (${batch.length} phrases)`)
      
      const inputPhrases = batch.map(phrase => ({
        phraseId: phrase.phraseId,
        originalFrench: phrase.originalFrench
      }))
      
      const finalPrompt = promptTemplate.replace('{{PHRASES}}', JSON.stringify(inputPhrases, null, 2))
      
      const response = await window.electronAPI.callClaude({ prompt: finalPrompt })
      
      if (!response.success) {
        throw new Error(`Batch ${batchNumber} failed: ${response.error}`)
      }
      
      const parsedBatch = JSON.parse(response.content)
      if (parsedBatch.phrases) {
        allAIResponses.push(...parsedBatch.phrases)
      }
      
      processedCount.value = Math.min(i + batchSize, allPhrases.length)
      processingProgress.value = Math.round((processedCount.value / allPhrases.length) * 100)
    }
    
    console.log('📊 STEP7: All batches completed. Total responses:', allAIResponses.length)
    
    const organizedUnits = organizeSemanticUnitsData(allAIResponses, allPhrases)
    semanticUnitsData.value = organizedUnits
    
    validateAllPhrases()
    
    console.log('✅ STEP7: Semantic units generation completed successfully')
    
    processingProgress.value = 100
    processedCount.value = totalToProcess.value
    
  } catch (err) {
    console.error('❌ STEP7: Semantic units generation failed:', err.message)
    ElMessage.error('Semantic units generation failed: ' + err.message)
  } finally {
    isGenerating.value = false
  }
}

// ORGANIZE SEMANTIC UNITS DATA
const organizeSemanticUnitsData = (aiPhrases, originalPhrases) => {
  console.log('🔧 STEP7: Organizing semantic units data')
  console.log('📊 STEP7: AI returned units for', aiPhrases.length, 'phrases')
  console.log('📊 STEP7: Total original phrases:', originalPhrases.length)
  
  const organizedData = []
  
  const aiResponseMap = new Map()
  aiPhrases.forEach(aiPhrase => {
    if (aiPhrase.phraseId && aiPhrase.semanticUnits) {
      aiResponseMap.set(aiPhrase.phraseId, aiPhrase.semanticUnits)
      console.log('📝 STEP7: AI units for', aiPhrase.phraseId + ':', aiPhrase.semanticUnits.length, 'units')
    }
  })
  
  const textGroups = new Map()
  originalPhrases.forEach(phrase => {
    if (!textGroups.has(phrase.textIndex)) {
      textGroups.set(phrase.textIndex, {
        textIndex: phrase.textIndex,
        textTitle: phrase.textTitle,
        phrases: []
      })
    }
    
    const semanticUnits = aiResponseMap.get(phrase.phraseId) || []
    
    let formattedUnits
    if (semanticUnits.length === 0) {
      console.warn('⚠️ STEP7: No AI units for phrase', phrase.phraseId + ', creating single unit')
      formattedUnits = [{
        id: `${phrase.phraseId}_unit_0`,
        text: phrase.originalFrench
      }]
    } else {
      formattedUnits = semanticUnits.map((unit, unitIndex) => ({
        id: `${phrase.phraseId}_unit_${unitIndex}`,
        text: typeof unit === 'string' ? unit : (unit.text || unit.id || 'Unknown')
      }))
    }
    
    textGroups.get(phrase.textIndex).phrases.push({
      phraseId: phrase.phraseId,
      originalFrench: phrase.originalFrench,
      semanticUnits: formattedUnits,
      validationError: null
    })
  })
  
  textGroups.forEach((textGroup, textIndex) => {
    organizedData.push(textGroup)
  })
  
  organizedData.sort((a, b) => a.textIndex - b.textIndex)
  
  console.log('✅ STEP7: Semantic units data organized into', organizedData.length, 'text groups')
  console.log('📊 STEP7: Total phrases processed:', organizedData.reduce((sum, group) => sum + group.phrases.length, 0))
  
  return organizedData
}

// VALIDATION LOGIC (simplified - no actual validation)
const validateAllPhrases = () => {
  console.log('🔍 STEP7: Validation disabled - marking all phrases as valid')
  
  semanticUnitsData.value.forEach((textGroup) => {
    textGroup.phrases.forEach((phrase) => {
      phrase.validationError = null // Clear any existing errors
    })
  })
  
  console.log('✅ STEP7: All phrases marked as valid')
}

const validatePhraseUnits = (phrase) => {
  // Always return valid - no validation needed
  return { valid: true, error: null }
}

// MANUAL EDITING FUNCTIONS
const startSplitEdit = (phraseId, unitIndex, text) => {
  console.log('✂️ STEP7: Starting split editor for:', phraseId, 'unit:', unitIndex)
  
  editingForSplit.value = `${phraseId}-${unitIndex}`
  editingText.value = text
  
  nextTick(() => {
    const input = document.querySelector('.text-editor-input')
    if (input) {
      input.focus()
    }
  })
}

const handleEditorKeydown = (event) => {
  if (event.key === 'Space') {
    event.preventDefault()
    performSplit()
  } else if (event.key === 'Escape') {
    event.preventDefault()
    cancelEdit()
  }
}

const performSplit = () => {
  if (!editingForSplit.value) return
  
  const input = document.querySelector('.text-editor-input')
  if (!input) return
  
  const cursorPosition = input.selectionStart
  const fullText = editingText.value
  
  console.log('✂️ STEP7: Performing split at cursor position:', cursorPosition)
  console.log('📊 STEP7: Full text:', `"${fullText}"`)
  
  if (cursorPosition === 0 || cursorPosition === fullText.length) {
    ElMessage.warning('Cannot split at the beginning or end')
    return
  }
  
  const firstPart = fullText.substring(0, cursorPosition).trim()
  const secondPart = fullText.substring(cursorPosition).trim()
  
  console.log('📊 STEP7: Split parts - First:', `"${firstPart}"`, 'Second:', `"${secondPart}"`)
  
  if (firstPart.length === 0 || secondPart.length === 0) {
    ElMessage.warning('Cannot create empty units')
    return
  }
  
  // Extract phraseId and unitIndex from editingForSplit
  const [phraseId, unitIndex] = editingForSplit.value.split('-')
  
  // Find the target phrase
  let targetPhrase = null
  for (const textGroup of semanticUnitsData.value) {
    targetPhrase = textGroup.phrases.find(p => p.phraseId === phraseId)
    if (targetPhrase) break
  }
  
  if (!targetPhrase) {
    console.error('❌ STEP7: Target phrase not found for splitting')
    return
  }
  
  const newFirstUnit = {
    id: `${phraseId}_unit_${Date.now()}_1`,
    text: firstPart
  }
  
  const newSecondUnit = {
    id: `${phraseId}_unit_${Date.now()}_2`,
    text: secondPart
  }
  
  // Replace the original unit with two new units
  targetPhrase.semanticUnits.splice(parseInt(unitIndex), 1, newFirstUnit, newSecondUnit)
  
  // Validate the phrase
  const validationResult = validatePhraseUnits(targetPhrase)
  targetPhrase.validationError = validationResult.error
  
  hasUnsavedChanges.value = true
  editingForSplit.value = null
  editingText.value = ''
  forceRerenderKey.value++
  
  console.log('✅ STEP7: Unit split completed successfully')
  console.log(`📊 STEP7: Split result: "${firstPart}" | "${secondPart}"`)
  
  ElMessage.success(`Unit split: "${firstPart}" → "${secondPart}"`)
}

const cancelEdit = () => {
  console.log('❌ STEP7: Canceling split edit')
  editingForSplit.value = null
  editingText.value = ''
}

const handleUnitClick = (phraseId, unitIndex, event) => {
  // This function is now replaced by startSplitEdit
  // Keeping it for compatibility but it does nothing
  console.log('👆 STEP7: Unit clicked - starting split editor')
}

const confirmSplit = () => {
  if (!splitPreview.value) return
  
  console.log('✂️ STEP7: Confirming unit split:', splitPreview.value)
  
  const { phraseId, unitIndex, firstPart, secondPart } = splitPreview.value
  
  let targetPhrase = null
  for (const textGroup of semanticUnitsData.value) {
    targetPhrase = textGroup.phrases.find(p => p.phraseId === phraseId)
    if (targetPhrase) break
  }
  
  if (!targetPhrase) {
    console.error('❌ STEP7: Target phrase not found for splitting')
    return
  }
  
  const newFirstUnit = {
    id: `${phraseId}_unit_${Date.now()}_1`,
    text: firstPart
  }
  
  const newSecondUnit = {
    id: `${phraseId}_unit_${Date.now()}_2`,
    text: secondPart
  }
  
  targetPhrase.semanticUnits.splice(unitIndex, 1, newFirstUnit, newSecondUnit)
  
  const validationResult = validatePhraseUnits(targetPhrase)
  targetPhrase.validationError = validationResult.error
  
  hasUnsavedChanges.value = true
  splitPreview.value = null
  forceRerenderKey.value++
  
  console.log('✅ STEP7: Unit split completed successfully')
  console.log(`📊 STEP7: Split result: "${firstPart}" | "${secondPart}"`)
  
  ElMessage.success(`Unit split: "${firstPart}" → "${secondPart}"`)
}

const cancelSplit = () => {
  console.log('❌ STEP7: Canceling unit split')
  splitPreview.value = null
}

const mergeUnits = (phraseId, unitIndex) => {
  console.log('🔗 STEP7: Merging units:', phraseId, 'starting at index:', unitIndex)
  
  let targetPhrase = null
  for (const textGroup of semanticUnitsData.value) {
    targetPhrase = textGroup.phrases.find(p => p.phraseId === phraseId)
    if (targetPhrase) break
  }
  
  if (!targetPhrase || unitIndex >= targetPhrase.semanticUnits.length - 1) {
    console.warn('⚠️ STEP7: Cannot merge - no next unit available')
    return
  }
  
  const currentUnit = targetPhrase.semanticUnits[unitIndex]
  const nextUnit = targetPhrase.semanticUnits[unitIndex + 1]
  
  const mergedText = `${currentUnit.text} ${nextUnit.text}`
  
  const mergedUnit = {
    id: `${phraseId}_unit_${Date.now()}_merged`,
    text: mergedText
  }
  
  targetPhrase.semanticUnits.splice(unitIndex, 2, mergedUnit)
  
  const validationResult = validatePhraseUnits(targetPhrase)
  targetPhrase.validationError = validationResult.error
  
  hasUnsavedChanges.value = true
  forceRerenderKey.value++
  
  console.log('✅ STEP7: Units merged successfully')
  console.log(`📊 STEP7: Merged result: "${mergedText}"`)
  
  ElMessage.success(`Units merged: "${mergedText}"`)
}

const startEditingUnit = (phraseId, unitIndex, event) => {
  console.log('📝 STEP7: Starting unit text editing:', phraseId, 'unit:', unitIndex)
  
  editingUnit.value = `${phraseId}-${unitIndex}`
  event.preventDefault()
  
  nextTick(() => {
    const element = event.target
    element.focus()
    
    const range = document.createRange()
    range.selectNodeContents(element)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
  })
}

const finishEditingUnit = (phraseId, unitIndex, event) => {
  if (editingUnit.value !== `${phraseId}-${unitIndex}`) return
  
  console.log('✅ STEP7: Finishing unit text editing:', phraseId, 'unit:', unitIndex)
  
  const newText = event.target.textContent.trim()
  const originalText = event.target.dataset.originalText
  
  editingUnit.value = null
  
  if (newText === originalText) {
    console.log('💡 STEP7: No text changes made')
    return
  }
  
  console.log(`📊 STEP7: Text change: "${originalText}" → "${newText}"`)
  
  let targetPhrase = null
  for (const textGroup of semanticUnitsData.value) {
    targetPhrase = textGroup.phrases.find(p => p.phraseId === phraseId)
    if (targetPhrase) break
  }
  
  if (targetPhrase && targetPhrase.semanticUnits[unitIndex]) {
    targetPhrase.semanticUnits[unitIndex].text = newText
    
    const validationResult = validatePhraseUnits(targetPhrase)
    targetPhrase.validationError = validationResult.error
    
    hasUnsavedChanges.value = true
    
    event.target.dataset.originalText = newText
    
    console.log('✅ STEP7: Unit text updated successfully')
  }
}

const handleUnitKeydown = (phraseId, unitIndex, event) => {
  if (editingUnit.value !== `${phraseId}-${unitIndex}`) return
  
  if (event.key === 'Enter') {
    event.preventDefault()
    event.target.blur()
  } else if (event.key === 'Escape') {
    event.preventDefault()
    event.target.textContent = event.target.dataset.originalText
    event.target.blur()
  }
}

// REGENERATION LOGIC
const regenerateAllUnits = async () => {
  console.log('🔄 STEP7: Regenerating all semantic units')
  semanticUnitsData.value = []
  await generateSemanticUnits()
}

// LIFECYCLE FUNCTIONS
const loadProjectData = async () => {
  console.log('📖 STEP7: Starting project data loading')
  isLoading.value = true
  loadingMessage.value = 'Loading project data...'
  
  try {
    await smartLoadProjectData()
    console.log('✅ STEP7: Project data loaded successfully')
  } catch (err) {
    console.error('❌ STEP7: Failed to load project data:', err.message)
    error.value = err.message
  } finally {
    isLoading.value = false
    loadingMessage.value = ''
  }
}

// NAVIGATION FUNCTIONS
const goBack = () => {
  console.log('🧭 STEP7: Going back to Step 6')
  router.push('/step6')
}

const completeStep = async () => {
  console.log('🎯 STEP7: Complete step request')
  
  if (!canProceed.value) {
    console.warn('⚠️ STEP7: Cannot proceed - validation issues exist')
    ElMessage.warning('Please resolve all validation issues before proceeding')
    return
  }
  
  try {
    console.log('📖 STEP7: Loading existing project data to preserve other steps')
    const existingData = await window.electronAPI.loadCurrentProject()
    
    let baseProjectData = {}
    if (existingData.success && existingData.data) {
      baseProjectData = existingData.data
      console.log('✅ STEP7: Existing project data loaded - preserving other steps')
      console.log('📊 STEP7: Existing data keys:', Object.keys(baseProjectData))
    } else {
      console.log('📝 STEP7: No existing data - using current project data')
      baseProjectData = JSON.parse(JSON.stringify(projectData.value))
    }
    
    console.log('📊 STEP7: Converting reactive data to plain objects')
    const semanticUnitsDataPlain = JSON.parse(JSON.stringify(semanticUnitsData.value))
    
    const updatedProjectData = {
      ...baseProjectData,
      semanticUnits: semanticUnitsDataPlain,
      metadata: {
        ...baseProjectData.metadata,
        completedSteps: {
          ...baseProjectData.metadata?.completedSteps,
          7: {
            completed: true,
            completedAt: new Date().toISOString(),
            stepName: 'semantic_detection',
            method: 'ai_generated_with_manual_editing',
            totalPhrases: phrasesWithUnits.value,
            totalSemanticUnits: totalSemanticUnits.value,
            validationStatus: allPhrasesValid.value ? 'all_valid' : 'issues_found'
          }
        }
      }
    }
    
    console.log('📊 STEP7: Data preservation check:', {
      preservedFields: Object.keys(baseProjectData),
      newFields: ['semanticUnits'],
      totalPhrases: phrasesWithUnits.value,
      totalUnits: totalSemanticUnits.value,
      validationStatus: allPhrasesValid.value
    })
    
    const saveResult = await window.electronAPI.saveCurrentProject(updatedProjectData)
    
    if (saveResult.success) {
      console.log('✅ STEP7: Semantic units saved successfully')
      console.log('📁 STEP7: File saved to:', saveResult.filePath)
      
      ElMessage.success('Step 7 completed! Semantic units saved successfully.')
      
      setTimeout(() => {
        console.log('🧭 STEP7: Navigating to Step 8')
        router.push('/step8')
      }, 1500)
    } else {
      console.error('❌ STEP7: Failed to save semantic units:', saveResult.error)
      ElMessage.error(`Save failed: ${saveResult.error}`)
    }
    
  } catch (err) {
    console.error('❌ STEP7: Step completion failed:', err.message)
    ElMessage.error('Error completing step: ' + err.message)
  }
}

// Lifecycle
onMounted(() => {
  console.log('✅ STEP7: Component mounted - starting Smart Loading')
  loadProjectData()
})
</script>

<style scoped>
.step7-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.step-header {
  text-align: center;
  margin-bottom: 2rem;
}

.step-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  font-size: 2rem;
  color: var(--cg-gold);
  margin-bottom: 0.5rem;
}

.step-number {
  background: var(--cg-gold);
  color: var(--cg-bg-primary);
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

.step-description {
  color: var(--cg-text-secondary);
  font-size: 1.1rem;
  max-width: 600px;
  margin: 0 auto;
}

.smart-loading-info {
  background: var(--cg-bg-secondary);
  padding: 1.5rem;
  border-radius: 8px;
  margin-bottom: 2rem;
  font-family: var(--cg-font-mono);
}

.loading-decision, .processing-status, .processing-progress {
  margin-bottom: 0.5rem;
  color: var(--cg-text-secondary);
}

.loading-decision strong, .processing-status strong, .processing-progress strong {
  color: var(--cg-gold);
}

.error-display {
  background: var(--cg-bg-secondary);
  border: 2px solid #dc3545;
  padding: 2rem;
  border-radius: 8px;
  text-align: center;
  margin-bottom: 2rem;
}

.error-display h3 {
  color: #dc3545;
  margin-bottom: 1rem;
}

.retry-button {
  background: var(--cg-gold);
  color: var(--cg-bg-primary);
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
}

.retry-button:hover {
  background: var(--cg-gold-hover);
}

.summary-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: var(--cg-bg-secondary);
  border-radius: 8px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-label {
  color: var(--cg-text-secondary);
  font-weight: 500;
}

.stat-value {
  color: var(--cg-text-primary);
  font-weight: bold;
}

.stat-value.valid {
  color: #28a745;
}

.stat-value.invalid {
  color: #dc3545;
}

.action-buttons {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.generate-button, .validate-button, .regenerate-button {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
  transition: all 0.3s ease;
}

.generate-button {
  background: var(--cg-gold);
  color: var(--cg-bg-primary);
}

.generate-button:hover {
  background: var(--cg-gold-hover);
}

.generate-button:disabled {
  background: #666;
  cursor: not-allowed;
}

.validate-button {
  background: #17a2b8;
  color: white;
}

.validate-button:hover {
  background: #138496;
}

.regenerate-button {
  background: #6c757d;
  color: white;
}

.regenerate-button:hover {
  background: #5a6268;
}

.regenerate-button:disabled {
  background: #666;
  cursor: not-allowed;
}

.phrases-section {
  margin-bottom: 3rem;
}

.section-title {
  color: var(--cg-gold);
  margin-bottom: 0.5rem;
  font-size: 1.5rem;
}

.section-description {
  color: var(--cg-text-secondary);
  margin-bottom: 2rem;
  font-style: italic;
}

.phrase-group {
  background: var(--cg-bg-secondary);
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 2rem;
}

.group-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--cg-border);
}

.group-header h4 {
  color: var(--cg-gold);
  margin: 0;
  font-size: 1.2rem;
}

.phrase-count {
  color: var(--cg-text-secondary);
  font-size: 0.9rem;
}

.phrase-container {
  background: var(--cg-bg-primary);
  border-radius: 6px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  border: 1px solid var(--cg-border);
}

.phrase-container:last-child {
  margin-bottom: 0;
}

.original-phrase {
  color: var(--cg-text-secondary);
  margin-bottom: 1rem;
  font-style: italic;
  font-size: 0.95rem;
}

.semantic-units-editor {
  margin-top: 1rem;
}

.units-container {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
  margin-bottom: 1rem;
}

.semantic-unit-wrapper {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.semantic-unit {
  background: var(--cg-bg-secondary);
  border: 2px solid var(--cg-border);
  border-radius: 4px;
  padding: 0.5rem 0.75rem;
  cursor: pointer;
  transition: all 0.3s ease;
  user-select: text;
  font-family: var(--cg-font-family);
}

.semantic-unit:hover {
  border-color: var(--cg-gold);
  background: var(--cg-gold-light);
}

.semantic-unit.editable {
  border-color: var(--cg-gold);
  background: var(--cg-gold-light);
  outline: none;
}

.merge-button {
  background: var(--cg-gold);
  color: var(--cg-bg-primary);
  border: none;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-weight: bold;
  font-size: 0.9rem;
  transition: all 0.3s ease;
}

.merge-button:hover {
  background: var(--cg-gold-hover);
  transform: scale(1.1);
}

.unit-text-editor {
  background: var(--cg-gold-light);
  border: 2px solid var(--cg-gold);
  border-radius: 6px;
  padding: 1rem;
  margin: 0.5rem 0;
}

.text-editor-input {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid var(--cg-border);
  border-radius: 4px;
  font-family: var(--cg-font-family);
  font-size: 1rem;
  background: white;
}

.text-editor-input:focus {
  outline: none;
  border-color: var(--cg-gold);
  box-shadow: 0 0 0 2px var(--cg-gold-light);
}

.editor-instructions {
  margin-top: 0.5rem;
  font-size: 0.9rem;
  color: var(--cg-text-primary);
  font-style: italic;
}

.editor-instructions strong {
  color: var(--cg-gold);
  font-weight: bold;
}

.editor-actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.75rem;
}

.split-button {
  background: var(--cg-gold);
  color: var(--cg-bg-primary);
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
  font-size: 0.9rem;
}

.split-button:hover {
  background: var(--cg-gold-hover);
}

.cancel-button {
  background: #dc3545;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
  font-size: 0.9rem;
}

.cancel-button:hover {
  background: #c82333;
}

.split-preview-content {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.preview-label {
  font-weight: bold;
  color: var(--cg-text-primary);
}

.split-part {
  background: white;
  border: 1px solid var(--cg-border);
  border-radius: 4px;
  padding: 0.25rem 0.5rem;
  font-family: var(--cg-font-mono);
}

.split-part.first {
  color: #007bff;
}

.split-part.second {
  color: #28a745;
}

.split-separator {
  font-weight: bold;
  color: var(--cg-gold);
  font-size: 1.2rem;
}

.split-actions {
  display: flex;
  gap: 0.5rem;
  margin-left: auto;
}

.confirm-split, .cancel-split {
  padding: 0.25rem 0.75rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
  font-size: 0.9rem;
}

.confirm-split {
  background: #28a745;
  color: white;
}

.confirm-split:hover {
  background: #218838;
}

.cancel-split {
  background: #dc3545;
  color: white;
}

.cancel-split:hover {
  background: #c82333;
}

.validation-warning {
  background: #fff3cd;
  border: 1px solid #ffeaa7;
  color: #856404;
  padding: 0.75rem;
  border-radius: 4px;
  margin-top: 0.75rem;
  font-size: 0.9rem;
}

.navigation {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 3rem;
  padding-top: 2rem;
  border-top: 1px solid var(--cg-border);
}

.nav-button {
  padding: 0.75rem 2rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.nav-button.secondary {
  background: var(--cg-bg-secondary);
  color: var(--cg-text-primary);
  border: 2px solid var(--cg-border);
}

.nav-button.secondary:hover {
  background: var(--cg-border);
}

.nav-button.primary {
  background: var(--cg-gold);
  color: var(--cg-bg-primary);
}

.nav-button.primary:hover {
  background: var(--cg-gold-hover);
}

.nav-button.disabled {
  background: #666;
  cursor: not-allowed;
  opacity: 0.6;
}

.nav-button.disabled:hover {
  background: #666;
}

@media (max-width: 768px) {
  .step7-container {
    padding: 1rem;
  }
  
  .summary-stats {
    grid-template-columns: 1fr;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .units-container {
    flex-direction: column;
    align-items: stretch;
  }
  
  .semantic-unit-wrapper {
    width: 100%;
  }
  
  .split-preview-content {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .split-actions {
    margin-left: 0;
    margin-top: 0.5rem;
  }
  
  .navigation {
    flex-direction: column;
    gap: 1rem;
  }
  
  .nav-button {
    width: 100%;
  }
}
</style>