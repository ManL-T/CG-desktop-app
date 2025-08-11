<template>
  <div class="step9-container">
    <!-- Project File Display -->
    <div class="cg-project-file">
      <div class="cg-file-icon">📁</div>
      <div class="cg-file-details">
        <div class="cg-file-label">Current Project File</div>
        <div class="cg-file-path">projects/current/current.json</div>
      </div>
    </div>

    <!-- Step Header -->
    <div class="step-header">
      <div class="step-title">
        <div class="step-number">9</div>
        <span>Step 9: Distractors Generation</span>
      </div>
      <p class="step-description">
        Generate incorrect but plausible English answer options for French phrase translations from Step 6
      </p>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="loading-section">
      <el-card>
        <div style="text-align: center;">
          <el-icon class="is-loading" style="font-size: 2rem; margin-bottom: 1rem;">
            <Loading />
          </el-icon>
          <div class="loading-text">{{ loadingMessage }}</div>
        </div>
      </el-card>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-section">
      <el-alert
        :title="error"
        type="error"
        :closable="false"
        show-icon
        class="error-alert"
      />
      <div style="text-align: center; margin-top: 1rem;">
        <el-button @click="loadProjectData" type="primary">
          Retry Loading
        </el-button>
      </div>
    </div>

    <!-- Main Content -->
    <div v-else class="main-content">
      <!-- Project Status -->
      <div class="project-status">
        <el-tag type="info" size="large">
          📊 {{ totalPhrasesCount }} phrases loaded from Step 6
        </el-tag>
        <el-tag v-if="phrasesWithDistractors > 0" type="success" size="large">
          ✅ {{ phrasesWithDistractors }} phrases have distractors
        </el-tag>
        <el-tag v-if="phrasesWithDistractors < totalPhrasesCount" type="warning" size="large">
          ⚠️ {{ totalPhrasesCount - phrasesWithDistractors }} phrases need distractors
        </el-tag>
      </div>

      <!-- Generation Controls -->
      <div class="action-buttons">
        <el-button 
          @click="generateDistractors" 
          type="primary" 
          size="large"
          :disabled="isGenerating || totalPhrasesCount === 0"
          :loading="isGenerating"
        >
          <span v-if="!isGenerating">Generate Distractors</span>
          <span v-else>Generating...</span>
        </el-button>
      </div>

      <!-- Processing Progress -->
      <div v-if="processingProgress.show" class="progress-section">
        <el-card>
          <div class="progress-content">
            <div class="progress-message">{{ processingProgress.message }}</div>
            <el-progress 
              :percentage="processingProgress.percentage" 
              :format="formatProgress"
              style="margin: 1rem 0;"
            />
            <div class="progress-details">
              Processed: {{ processedCount }} / {{ totalToProcess }} phrases
            </div>
          </div>
        </el-card>
      </div>

      <!-- Distractors Display -->
      <div v-if="translatedPhrases.length > 0" class="distractors-section">
        <h3>Generated Distractors with Semantic Context</h3>
        
        <div v-for="(textGroup, groupIndex) in translatedPhrases" :key="`group-${groupIndex}`" class="text-group">
          <div class="text-group-header">
            <h4>{{ textGroup.textTitle || `Text Group ${groupIndex + 1}` }}</h4>
          </div>

          <div v-for="(phrase, phraseIndex) in textGroup.phrases" :key="phrase.id || `phrase-${phraseIndex}`" class="phrase-card">
            <!-- Phrase Header -->
            <div class="phrase-header">
              <div class="phrase-french">{{ phrase.originalText }}</div>
              <div class="phrase-translation">{{ phrase.primaryTranslation }}</div>
            </div>
            
            <!-- FIXED: Semantic Breakdown - Using preprocessed data instead of function calls -->
            <div class="semantic-breakdown">
              <div class="semantic-header">Semantic Units:</div>
              <div class="semantic-units-display">
                <span 
                  v-for="(unit, unitIndex) in phrase.semanticUnitsData || []" 
                  :key="unit.id"
                  class="semantic-unit-item"
                >
                  <!-- French Text -->
                  <span class="unit-french">{{ unit.text }}</span>
                  
                  <!-- Translation Arrow -->
                  <span class="unit-arrow">→</span>
                  
                  <!-- Translation Group -->
                  <span class="unit-translation-group">
                    <!-- Primary Translation (clearly on top) -->
                    <span class="unit-primary">{{ unit.primaryTranslation }}</span>
                    
                    <!-- Alternatives (smaller underneath) -->
                    <span 
                      v-if="unit.alternatives && unit.alternatives.length > 0" 
                      class="unit-alternatives"
                    >
                      ({{ unit.alternatives.join(', ') }})
                    </span>
                    
                    <!-- Debug info - remove this after fixing -->
                    <span v-if="unit.alternatives && unit.alternatives.length === 0" class="debug-no-alts">
                      [no alternatives]
                    </span>
                  </span>
                  
                  <!-- Separator between units -->
                  <span v-if="unitIndex < (phrase.semanticUnitsData || []).length - 1" class="unit-separator">|</span>
                </span>
              </div>
            </div>

            <!-- Distractors Section -->
            <div class="distractors-content">
              <div class="distractors-header">
                <span>Distractors ({{ phrase.distractors?.length || 0 }})</span>
                <el-button 
                  v-if="phrase.distractors?.length > 0"
                  @click="regeneratePhrase(phrase.id)" 
                  type="warning" 
                  size="small"
                >
                  Regenerate
                </el-button>
              </div>

              <div v-if="phrase.distractors && phrase.distractors.length > 0" class="distractors-list">
                <div 
                  v-for="(distractor, index) in phrase.distractors" 
                  :key="`dist-${index}`"
                  class="distractor-item"
                >
                  <div class="distractor-content">
                    <el-input
                      v-model="distractor.text"
                      @change="markDataChanged"
                      placeholder="Distractor text"
                    />
                    <div class="distractor-meta">
                      <el-tag size="small" :type="getQualityTagType(distractor.quality)">
                        {{ distractor.quality }}
                      </el-tag>
                      <span class="error-type">{{ distractor.errorType }}</span>
                    </div>
                    <div v-if="distractor.explanation" class="distractor-explanation">
                      {{ distractor.explanation }}
                    </div>
                  </div>
                  <el-button 
                    @click="removeDistractor(phrase.id, index)"
                    type="danger" 
                    size="small"
                    circle
                  >
                    ×
                  </el-button>
                </div>
              </div>

              <div v-else class="no-distractors">
                <el-empty description="No distractors generated yet" :image-size="60" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Debug Button - Temporary -->
    <el-button @click="debugProblematicPhrases" type="warning" size="small">
      Debug Problematic Phrases
    </el-button>
    
    <!-- Navigation Buttons -->
    <div class="navigation-buttons">
      <el-button @click="goBack" size="large">
        ← Previous (Step 8)
      </el-button>
      <el-button 
        @click="saveAndProceed" 
        type="primary" 
        size="large"
        :disabled="!canProceed"
      >
        Suivant (Step 10) →
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Loading } from '@element-plus/icons-vue'

console.log('🎯 STEP9: Component initializing - Distractors Generation')

const router = useRouter()

// Reactive data
const isLoading = ref(true)
const isGenerating = ref(false)
const error = ref('')
const loadingMessage = ref('Loading project data...')
const projectData = ref({})
const translatedPhrases = ref([])
const semanticUnits = ref([])
const dataChanged = ref(false)

// Processing progress
const processingProgress = ref({
  show: false,
  message: '',
  percentage: 0
})
const processedCount = ref(0)
const totalToProcess = ref(0)

// Computed properties (removed console.log to prevent side effects)
const totalPhrasesCount = computed(() => {
  let count = 0
  translatedPhrases.value.forEach(group => {
    if (group.phrases && Array.isArray(group.phrases)) {
      count += group.phrases.length
    }
  })
  return count
})

const phrasesWithDistractors = computed(() => {
  let count = 0
  translatedPhrases.value.forEach(group => {
    if (group.phrases && Array.isArray(group.phrases)) {
      group.phrases.forEach(phrase => {
        if (phrase.distractors && phrase.distractors.length > 0) {
          count++
        }
      })
    }
  })
  return count
})

const canProceed = computed(() => {
  const hasDistractors = phrasesWithDistractors.value > 0
  const allHaveDistractors = phrasesWithDistractors.value === totalPhrasesCount.value
  return hasDistractors && allHaveDistractors
})

// FIXED: Helper function to preprocess semantic units (called once during loading)
const preprocessSemanticUnits = (phraseId) => {
  console.log('🔍 STEP9: Preprocessing semantic units for phrase:', phraseId)
  
  if (!phraseId || !semanticUnits.value || semanticUnits.value.length === 0) {
    console.log('⚠️ STEP9: No phraseId or semantic units data available')
    return []
  }

  // Find the semantic units from the nested Step 8 structure
  for (const textGroup of semanticUnits.value) {
    if (textGroup.phrases && Array.isArray(textGroup.phrases)) {
      const phrase = textGroup.phrases.find(p => p.phraseId === phraseId)
      if (phrase && phrase.semanticUnits && Array.isArray(phrase.semanticUnits)) {
        console.log(`✅ STEP9: Found ${phrase.semanticUnits.length} semantic units for phrase ${phraseId}`)
        
        // Convert Vue Proxy arrays to regular arrays for template display
        const unwrappedUnits = phrase.semanticUnits.map((unit, index) => {
          const unwrappedUnit = {
            id: unit.id,
            text: unit.text,
            primaryTranslation: unit.primaryTranslation || '',
            alternatives: Array.isArray(unit.alternatives) 
              ? [...unit.alternatives].filter(alt => alt && alt.trim() !== '') 
              : [],
            notes: unit.notes || ''
          }
          
          return unwrappedUnit
        })
        
        console.log(`✅ STEP9: Successfully preprocessed ${unwrappedUnits.length} semantic units for phrase ${phraseId}`)
        return unwrappedUnits
      }
    }
  }
  
  console.log('⚠️ STEP9: No semantic units found for phrase:', phraseId)
  return []
}

// Load project data
const loadProjectData = async () => {
  try {
    console.log('📖 STEP9: Loading project data from current.json')
    isLoading.value = true
    loadingMessage.value = 'Loading project data...'
    error.value = ''
    
    const response = await window.electronAPI.loadCurrentProject()
    
    if (!response.success) {
      throw new Error(response.error || 'Failed to load project data')
    }
    
    if (!response.data) {
      throw new Error('No project data found')
    }
    
    console.log('✅ STEP9: Project data loaded successfully')
    projectData.value = response.data
    
    // Load Step 8 semantic units data first (needed for preprocessing)
    if (response.data.semanticUnits && Array.isArray(response.data.semanticUnits)) {
      semanticUnits.value = response.data.semanticUnits
      console.log('📋 STEP9: Step 8 semantic units loaded:', semanticUnits.value.length, 'text groups')
    } else {
      console.warn('⚠️ STEP9: No semantic units found - Step 8 may not be completed')
    }
    
    // Load Step 6 translated phrases data
    if (response.data.translatedPhrases && Array.isArray(response.data.translatedPhrases)) {
      translatedPhrases.value = response.data.translatedPhrases
      console.log('📋 STEP9: Step 6 translated phrases loaded:', translatedPhrases.value.length, 'groups')
      
      // CRITICAL FIX: Preprocess semantic units for all phrases during loading
      console.log('🔄 STEP9: Starting semantic units preprocessing...')
      let preprocessedCount = 0
      
      translatedPhrases.value.forEach((group, groupIndex) => {
        if (group.phrases && Array.isArray(group.phrases)) {
          group.phrases.forEach((phrase, phraseIndex) => {
            // Ensure each phrase has an ID field
            if (!phrase.id) {
              phrase.id = `text_${groupIndex + 1}_p${phraseIndex + 1}`
              console.log(`🔧 STEP9: Fixed missing ID for phrase: ${phrase.id}`)
            }
            
            // CRITICAL FIX: Preprocess semantic units and attach to phrase object
            phrase.semanticUnitsData = preprocessSemanticUnits(phrase.id)
            preprocessedCount++
            
            console.log(`📊 STEP9: Phrase ${phrase.id}: ${phrase.semanticUnitsData.length} semantic units attached`)
          })
        }
      })
      
      console.log(`✅ STEP9: Semantic units preprocessing complete - ${preprocessedCount} phrases processed`)
      
      // Count phrases with existing distractors
      let existingDistractors = 0
      let totalPhrases = 0
      translatedPhrases.value.forEach((group) => {
        if (group.phrases && Array.isArray(group.phrases)) {
          group.phrases.forEach((phrase) => {
            totalPhrases++
            if (phrase.distractors && phrase.distractors.length > 0) {
              existingDistractors++
            }
          })
        }
      })
      
      console.log('📊 STEP9: Total phrases found:', totalPhrases)
      console.log('📊 STEP9: Phrases with existing distractors:', existingDistractors)
      
    } else {
      console.warn('⚠️ STEP9: No translated phrases found - Step 6 may not be completed')
      error.value = 'No translated phrases found. Please complete Step 6 first.'
      return
    }
    
  } catch (err) {
    console.error('❌ STEP9: Error loading project data:', err)
    error.value = `Failed to load project: ${err.message}`
  } finally {
    isLoading.value = false
    loadingMessage.value = ''
  }
}

// Generate distractors using AI
const generateDistractors = async () => {
  console.log('🤖 STEP9: Starting distractor generation')
  
  if (totalPhrasesCount.value === 0) {
    console.warn('⚠️ STEP9: No phrases to process')
    ElMessage.warning('No phrases found for distractor generation')
    return
  }
  
  isGenerating.value = true
  processingProgress.value.show = true
  processedCount.value = 0
  
  try {
    // Flatten phrases from Step 6 data for processing
    const flattenedPhrases = []
    translatedPhrases.value.forEach((textGroup, groupIndex) => {
      if (textGroup.phrases && Array.isArray(textGroup.phrases)) {
        textGroup.phrases.forEach((phrase, phraseIndex) => {
          if (phrase.primaryTranslation) {
            let phraseId = phrase.id
            if (!phraseId) {
              phraseId = `text_${groupIndex + 1}_p${phraseIndex + 1}`
              phrase.id = phraseId
              console.log(`🔧 STEP9: Created missing ID for phrase: ${phraseId}`)
            }
            
            console.log(`🔍 STEP9: Processing phrase - ID: ${phraseId}, French: "${phrase.originalText}"`)
            
            flattenedPhrases.push({
              phraseId: phraseId,
              originalFrench: phrase.originalText,
              correctTranslation: phrase.primaryTranslation,
              groupIndex,
              phraseIndex,
              textTitle: textGroup.textTitle || `Text Group ${groupIndex + 1}`
            })
          }
        })
      }
    })
    
    totalToProcess.value = flattenedPhrases.length
    console.log('📊 STEP9: Processing', flattenedPhrases.length, 'phrases for distractors')
    
    // Batch processing configuration
    const BATCH_SIZE = 5
    const totalBatches = Math.ceil(flattenedPhrases.length / BATCH_SIZE)
    
    console.log('📦 STEP9: Batch processing setup - Batch size:', BATCH_SIZE, 'Total batches:', totalBatches)
    
    // Process in batches
    for (let batchIndex = 0; batchIndex < totalBatches; batchIndex++) {
      const batchStart = batchIndex * BATCH_SIZE
      const batchEnd = Math.min(batchStart + BATCH_SIZE, flattenedPhrases.length)
      const batch = flattenedPhrases.slice(batchStart, batchEnd)
      
      console.log(`📦 STEP9: Processing batch ${batchIndex + 1}/${totalBatches} (${batch.length} phrases)`)
      
      processingProgress.value.message = `Processing batch ${batchIndex + 1} of ${totalBatches}...`
      processingProgress.value.percentage = Math.round((batchIndex / totalBatches) * 100)
      
      // Prepare batch data for AI with semantic context
      const batchData = batch.map(phrase => {
        // Get preprocessed semantic units for this phrase
        const targetGroup = translatedPhrases.value[phrase.groupIndex]
        const targetPhrase = targetGroup?.phrases?.[phrase.phraseIndex]
        const semanticUnitsData = targetPhrase?.semanticUnitsData || []
        
        const semanticContext = semanticUnitsData.map(unit => ({
          french: unit.text,
          primaryTranslation: unit.primaryTranslation,
          alternatives: unit.alternatives || []
        }))
        
        console.log(`🧠 STEP9: Adding semantic context for phrase ${phrase.phraseId}:`, semanticContext.length, 'units')
        
        return {
          phraseId: phrase.phraseId,
          originalFrench: phrase.originalFrench,
          correctTranslation: phrase.correctTranslation,
          context: phrase.textTitle,
          semanticUnits: semanticContext
        }
      })
      
      console.log('🤖 STEP9: Calling AI for batch distractor generation:', batchData.length, 'phrases')
      
      // Load distractor prompt
      const promptResponse = await window.electronAPI.readPromptFile('step9_distractors')
      if (!promptResponse.success) {
        throw new Error('Failed to load distractor prompt: ' + promptResponse.error)
      }
      
      // Prepare prompt variables
      const promptVariables = {
        PHRASE_TRANSLATIONS_FROM_STEP_6: JSON.stringify(batchData, null, 2),
        DIFFICULTY_LEVEL: projectData.value.metadata?.difficulty || 'beginner',
        TARGET_AUDIENCE: 'English speakers learning French',
        BATCH_NUMBER: batchIndex + 1,
        TOTAL_BATCHES: totalBatches
      }
      
      // Process prompt with variables
      let processedPrompt = promptResponse.content
      Object.entries(promptVariables).forEach(([key, value]) => {
        const placeholder = `{{${key}}}`
        processedPrompt = processedPrompt.replace(new RegExp(placeholder, 'g'), value)
      })
      
      // Add explicit JSON formatting instructions
      processedPrompt += `\n\nCRITICAL FORMATTING INSTRUCTIONS:
- Return ONLY a valid JSON object, no additional text or explanations
- Use the exact structure: {"phrase_distractors": [...]}
- Each phrase must have: phraseId, originalFrench, correctTranslation, distractors array
- Generate EXACTLY 3 distractors per phrase (no more, no less)  
- Each distractor must have: id, text, errorType, quality, explanation
- Do not include markdown formatting or code blocks
- Start directly with { and end with }

BATCH INFO: Processing batch ${batchIndex + 1} of ${totalBatches} phrases.`
      
      // Call Claude API
      const requestData = {
        stepName: 'step9_distractors',
        prompt: processedPrompt,
        variables: promptVariables,
        expectedResponseType: 'distractors_json',
        batchInfo: {
          batchNumber: batchIndex + 1,
          totalBatches: totalBatches,
          phrasesInBatch: batch.length
        }
      }
      
      console.log('🤖 STEP9: Sending request to Claude API...')
      if (batchIndex === 1) { // Batch 2 (0-indexed)
          console.log('🔍 DEBUG BATCH 2 - Data being sent to AI:', JSON.stringify(batchData, null, 2))
        }
      const aiResponse = await window.electronAPI.callClaude(requestData)
      
      if (!aiResponse.success) {
        throw new Error(`AI call failed for batch ${batchIndex + 1}: ${aiResponse.error}`)
      }
      
      console.log('📊 STEP9: AI response received, length:', aiResponse.content.length)
      
      // Parse AI response
      let parsedResponse
      try {
        let cleanContent = aiResponse.content.trim()
        if (cleanContent.startsWith('```json')) {
          cleanContent = cleanContent.replace(/```json\n?/, '').replace(/\n?```$/, '')
        } else if (cleanContent.startsWith('```')) {
          cleanContent = cleanContent.replace(/```\n?/, '').replace(/\n?```$/, '')
        }
        
        parsedResponse = JSON.parse(cleanContent)
        console.log('✅ STEP9: AI response parsed successfully')
        if (batchIndex === 1) { // Batch 2 (0-indexed)
        console.log('🔍 DEBUG BATCH 2 - Raw AI response:', aiResponse.content)
        console.log('🔍 DEBUG BATCH 2 - Parsed response:', JSON.stringify(parsedResponse, null, 2))
      }
        
      } catch (parseError) {
        console.error('❌ STEP9: Failed to parse AI response:', parseError.message)
        throw new Error(`Failed to parse AI response for batch ${batchIndex + 1}: ${parseError.message}`)
      }
      
      // Validate response structure
      if (!parsedResponse.phrase_distractors || !Array.isArray(parsedResponse.phrase_distractors)) {
        throw new Error(`Invalid response structure for batch ${batchIndex + 1}: missing phrase_distractors array`)
      }
      
      console.log('📊 STEP9: Received distractors for', parsedResponse.phrase_distractors.length, 'phrases')
      
      // Apply distractors to the original data structure
      parsedResponse.phrase_distractors.forEach(phraseDistractor => {
        console.log(`🔍 STEP9: Looking for phrase ${phraseDistractor.phraseId} to apply distractors`)
        
        const targetPhrase = batch.find(p => p.phraseId === phraseDistractor.phraseId)
        if (targetPhrase) {
          const textGroup = translatedPhrases.value[targetPhrase.groupIndex]
          if (textGroup && textGroup.phrases && textGroup.phrases[targetPhrase.phraseIndex]) {
            textGroup.phrases[targetPhrase.phraseIndex].distractors = phraseDistractor.distractors || []
            console.log(`✅ STEP9: Applied ${phraseDistractor.distractors?.length || 0} distractors to phrase ${phraseDistractor.phraseId}`)
          }
        }
      })
      
      // Update progress
      processedCount.value = Math.min(batchEnd, flattenedPhrases.length)
      console.log('📈 STEP9: Progress updated:', processedCount.value, '/', totalToProcess.value)
      
      // Small delay between batches
      if (batchIndex < totalBatches - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000))
      }
    }
    
    console.log('✅ STEP9: All batches processed successfully')
    processingProgress.value.message = 'Generation complete!'
    processingProgress.value.percentage = 100
    
    dataChanged.value = true
    ElMessage.success(`Generated distractors for ${processedCount.value} phrases`)
    
    // AUTO-SAVE
    console.log('💾 STEP9: Auto-saving distractors after generation...')
    try {
      const existingData = await window.electronAPI.loadCurrentProject()
      const baseData = existingData.success ? existingData.data : projectData.value
      
      const autoSaveData = {
        ...baseData,
        translatedPhrases: JSON.parse(JSON.stringify(translatedPhrases.value))
      }
      
      const autoSaveResult = await window.electronAPI.saveCurrentProject(autoSaveData)
      if (autoSaveResult.success) {
        console.log('✅ STEP9: Auto-save successful after distractor generation')
      }
    } catch (autoSaveError) {
      console.error('❌ STEP9: Auto-save error:', autoSaveError)
    }
    
    setTimeout(() => {
      processingProgress.value.show = false
    }, 2000)
    
  } catch (err) {
    console.error('❌ STEP9: Distractor generation failed:', err)
    ElMessage.error(`Distractor generation failed: ${err.message}`)
    processingProgress.value.show = false
  } finally {
    isGenerating.value = false
  }
}

// Regenerate distractors for a single phrase
const regeneratePhrase = async (phraseId) => {
  console.log('🔄 STEP9: Regenerating distractors for phrase:', phraseId)
  
  // Find the phrase data
  let targetPhrase = null
  let targetGroupIndex = -1
  let targetPhraseIndex = -1
  
  translatedPhrases.value.forEach((group, groupIndex) => {
    if (group.phrases && Array.isArray(group.phrases)) {
      group.phrases.forEach((phrase, phraseIndex) => {
        if (phrase.id === phraseId) {  // Fixed: use phrase.id instead of phrase.phraseId
          targetPhrase = phrase
          targetGroupIndex = groupIndex
          targetPhraseIndex = phraseIndex
        }
      })
    }
  })
  
  if (!targetPhrase) {
    console.error('❌ STEP9: Phrase not found for regeneration:', phraseId)
    ElMessage.error('Phrase not found')
    return
  }
  
  try {
    isGenerating.value = true
    
    // Prepare single phrase data
    const phraseData = [{
      phraseId: targetPhrase.id,  // Fixed: use phrase.id
      originalFrench: targetPhrase.originalText,
      correctTranslation: targetPhrase.primaryTranslation
    }]
    
    console.log('🤖 STEP9: Regenerating distractors for single phrase:', phraseData[0])
    
    // Load prompt and process for single phrase
    const promptResponse = await window.electronAPI.readPromptFile('step9_distractors')
    if (!promptResponse.success) {
      throw new Error('Failed to load distractor prompt: ' + promptResponse.error)
    }
    
    let processedPrompt = promptResponse.content
    processedPrompt = processedPrompt.replace(/\{\{PHRASE_TRANSLATIONS_FROM_STEP_6\}\}/g, JSON.stringify(phraseData, null, 2))
    processedPrompt += `\n\nCRITICAL: Return JSON with phrase_distractors array for the single phrase.`
    
    const aiResponse = await window.electronAPI.callClaude({
      stepName: 'step9_distractors_single',
      prompt: processedPrompt
    })
    
    if (!aiResponse.success) {
      throw new Error(`AI call failed: ${aiResponse.error}`)
    }
    
    // Parse and apply response
    let cleanContent = aiResponse.content.trim()
    if (cleanContent.startsWith('```json')) {
      cleanContent = cleanContent.replace(/```json\n?/, '').replace(/\n?```$/, '')
    }
    
    const parsedResponse = JSON.parse(cleanContent)
    
    if (parsedResponse.phrase_distractors && parsedResponse.phrase_distractors.length > 0) {
      const newDistractors = parsedResponse.phrase_distractors[0].distractors || []
      translatedPhrases.value[targetGroupIndex].phrases[targetPhraseIndex].distractors = newDistractors
      dataChanged.value = true
      
      console.log('✅ STEP9: Regenerated', newDistractors.length, 'distractors for phrase:', phraseId)
      ElMessage.success(`Regenerated ${newDistractors.length} distractors`)
    }
    
  } catch (err) {
    console.error('❌ STEP9: Single phrase regeneration failed:', err)
    ElMessage.error(`Regeneration failed: ${err.message}`)
  } finally {
    isGenerating.value = false
  }
}

// Remove distractor
const removeDistractor = (phraseId, distractorIndex) => {
  console.log('➖ STEP9: Removing distractor', distractorIndex, 'from phrase:', phraseId)
  
  let phraseFound = false
  let removalSuccessful = false
  
  translatedPhrases.value.forEach((group, groupIndex) => {
    if (group.phrases && Array.isArray(group.phrases)) {
      group.phrases.forEach((phrase, phraseIndex) => {
        if (phrase.id === phraseId) {
          phraseFound = true
          console.log('✅ STEP9: Found phrase for distractor removal:', phrase.id)
          
          if (phrase.distractors && phrase.distractors.length > distractorIndex) {
            const removedDistractor = phrase.distractors[distractorIndex]
            console.log('🗑️ STEP9: Removing distractor:', removedDistractor)
            
            phrase.distractors.splice(distractorIndex, 1)
            dataChanged.value = true
            removalSuccessful = true
            
            console.log('✅ STEP9: Distractor removed successfully')
            console.log('📊 STEP9: Remaining distractors:', phrase.distractors.length)
          } else {
            console.warn('⚠️ STEP9: Invalid distractor index:', distractorIndex)
          }
        }
      })
    }
  })
  
  if (!phraseFound) {
    console.error('❌ STEP9: Phrase not found for removal:', phraseId)
  } else if (removalSuccessful) {
    console.log('🎯 STEP9: Distractor removal completed successfully')
  }
}

// Helper functions
const markDataChanged = () => {
  dataChanged.value = true
  console.log('📝 STEP9: Data marked as changed')
}

const getQualityTagType = (quality) => {
  switch (quality?.toLowerCase()) {
    case 'high': return 'success'
    case 'medium': return 'warning'
    case 'low': return 'danger'
    default: return 'info'
  }
}

const formatProgress = (percentage) => {
  return `${percentage}%`
}

// Navigation functions
const goBack = () => {
  console.log('🧭 STEP9: Going back to Step 8')
  router.push('/step8')
}

// Debug function to identify problematic phrases
const debugProblematicPhrases = () => {
  console.log('🔍 DEBUGGING: Finding phrases without distractors...')
  
  const phrasesWithoutDistractors = []
  
  translatedPhrases.value.forEach((group, groupIndex) => {
    if (group.phrases && Array.isArray(group.phrases)) {
      group.phrases.forEach((phrase, phraseIndex) => {
        if (!phrase.distractors || phrase.distractors.length === 0) {
          phrasesWithoutDistractors.push({
            id: phrase.id,
            originalText: phrase.originalText,
            primaryTranslation: phrase.primaryTranslation,
            groupIndex,
            phraseIndex,
            hasId: !!phrase.id,
            idType: typeof phrase.id,
            dataStructure: Object.keys(phrase),
            semanticUnitsAvailable: phrase.semanticUnitsData?.length || 0
          })
        }
      })
    }
  })
  
  console.log('🎯 PROBLEMATIC PHRASES:', phrasesWithoutDistractors)
  
  // Compare with working phrases
  const workingPhrases = []
  translatedPhrases.value.forEach((group, groupIndex) => {
    if (group.phrases && Array.isArray(group.phrases)) {
      group.phrases.forEach((phrase, phraseIndex) => {
        if (phrase.distractors && phrase.distractors.length > 0) {
          workingPhrases.push({
            id: phrase.id,
            hasId: !!phrase.id,
            idType: typeof phrase.id,
            distractorCount: phrase.distractors.length
          })
        }
      })
    }
  })
  
  console.log('✅ WORKING PHRASES (first 3):', workingPhrases.slice(0, 3))
  
  return phrasesWithoutDistractors
}

const saveAndProceed = async () => {
  console.log('💾 STEP9: Save and proceed to Step 10')
  
  if (!canProceed.value) {
    console.warn('⚠️ STEP9: Cannot proceed - not all phrases have distractors')
    ElMessage.warning('Please generate distractors for all phrases before proceeding')
    return
  }
  
  try {
    isLoading.value = true
    loadingMessage.value = 'Saving distractors...'
    
    // Load existing project data to preserve all steps
    console.log('📖 STEP9: Loading existing project data to preserve other steps')
    const existingData = await window.electronAPI.loadCurrentProject()
    
    let baseProjectData = {}
    if (existingData.success && existingData.data) {
      baseProjectData = existingData.data
      console.log('✅ STEP9: Existing project data loaded - preserving other steps')
    } else {
      console.log('📝 STEP9: No existing data - using current project data')
      baseProjectData = JSON.parse(JSON.stringify(projectData.value))
    }
    
    // Convert Vue reactive objects to plain objects
    console.log('📊 STEP9: Converting reactive data to plain objects')
    const translatedPhrasesPlain = JSON.parse(JSON.stringify(translatedPhrases.value))
    
    // Update the project data with distractors integrated into translatedPhrases
    const updatedProjectData = {
      ...baseProjectData,
      translatedPhrases: translatedPhrasesPlain,
      metadata: {
        ...baseProjectData.metadata,
        completedSteps: {
          ...baseProjectData.metadata?.completedSteps,
          9: {
            completed: true,
            completedAt: new Date().toISOString(),
            stepName: 'Distractors Generation',
            method: 'ai_generated_with_manual_editing',
            totalPhrases: totalPhrasesCount.value,
            phrasesWithDistractors: phrasesWithDistractors.value,
            dataSource: 'step6_phrase_translations'
          }
        }
      }
    }
    
    console.log('💾 STEP9: Calling saveCurrentProject API...')
    const saveResult = await window.electronAPI.saveCurrentProject(updatedProjectData)
    
    if (saveResult.success) {
      console.log('✅ STEP9: Distractors saved successfully')
      console.log('📁 STEP9: File saved to:', saveResult.filePath)
      
      ElMessage.success('Step 9 completed! Distractors saved successfully.')
      
      setTimeout(() => {
        console.log('🧭 STEP9: Navigating to Step 10')
        router.push('/step10')
      }, 1500)
    } else {
      console.error('❌ STEP9: Failed to save distractors:', saveResult.error)
      ElMessage.error(`Save failed: ${saveResult.error}`)
    }
    
  } catch (err) {
    console.error('❌ STEP9: Save and proceed failed:', err.message)
    ElMessage.error('Error saving step: ' + err.message)
  } finally {
    isLoading.value = false
    loadingMessage.value = ''
  }
}

// Lifecycle
onMounted(() => {
  console.log('✅ STEP9: Component mounted - starting data loading')
  loadProjectData()
})
</script>

<style scoped>
.step9-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  background-color: #1a1a1a;
  color: #e5e5e5;
  min-height: 100vh;
}

.cg-project-file {
  display: flex;
  align-items: center;
  gap: 12px;
  background-color: #2a2a2a;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  border: 1px solid #404040;
}

.cg-file-icon {
  font-size: 24px;
}

.cg-file-details {
  flex: 1;
}

.cg-file-label {
  font-size: 12px;
  color: #b0b0b0;
  margin-bottom: 2px;
}

.cg-file-path {
  font-family: 'Courier New', monospace;
  font-size: 14px;
  color: #4fc3f7;
}

.step-header {
  text-align: center;
  margin-bottom: 30px;
}

.step-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
  margin-bottom: 10px;
}

.step-number {
  background: linear-gradient(135deg, #ffd700, #ffed4e);
  color: #1a1a1a;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 20px;
}

.step-title span {
  font-size: 28px;
  color: #ffd700;
  font-weight: bold;
}

.step-description {
  color: #b0b0b0;
  font-size: 16px;
  max-width: 600px;
  margin: 0 auto;
}

.loading-section {
  margin: 30px 0;
}

.loading-text {
  margin-top: 10px;
  text-align: center;
  color: #b0b0b0;
  font-size: 16px;
}

.error-section {
  margin: 30px 0;
}

.error-alert {
  margin-bottom: 20px;
}

.main-content {
  margin: 30px 0;
}

.project-status {
  margin: 20px 0;
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
  justify-content: center;
}

.action-buttons {
  margin: 30px 0;
  text-align: center;
}

.action-buttons .el-button {
  min-width: 200px;
}

.progress-section {
  margin: 20px 0;
}

.progress-content {
  text-align: center;
}

.progress-message {
  font-size: 16px;
  color: #4fc3f7;
  margin-bottom: 10px;
}

.progress-details {
  font-size: 14px;
  color: #b0b0b0;
  margin-top: 10px;
}

.distractors-section {
  margin-top: 40px;
}

.distractors-section h3 {
  color: #ffd700;
  margin-bottom: 20px;
  font-size: 20px;
}

.text-group {
  margin-bottom: 40px;
  border: 1px solid #404040;
  border-radius: 12px;
  overflow: hidden;
  background-color: #2a2a2a;
}

.text-group-header {
  background-color: #333333;
  padding: 15px 20px;
  border-bottom: 1px solid #404040;
}

.text-group-header h4 {
  margin: 0;
  color: #ffffff;
  font-size: 18px;
}

.phrase-card {
  border-bottom: 1px solid #333333;
  background-color: #252525;
}

.phrase-card:last-child {
  border-bottom: none;
}

.phrase-header {
  padding: 20px;
  border-bottom: 1px solid #333333;
  background-color: #2a2a2a;
}

.phrase-french {
  font-size: 18px;
  color: #4fc3f7;
  font-weight: bold;
  margin-bottom: 8px;
}

.phrase-translation {
  font-size: 16px;
  color: #81c784;
  font-style: italic;
}

.semantic-breakdown {
  padding: 15px 20px;
  background-color: #1e1e1e;
  border-bottom: 1px solid #333333;
}

.semantic-header {
  font-size: 14px;
  color: #ffd700;
  margin-bottom: 10px;
  font-weight: bold;
}

.semantic-units-display {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.semantic-unit-item {
  display: inline-flex;
  align-items: flex-start;
  margin: 0 6px;
  vertical-align: top;
}

.unit-french {
  color: #4fc3f7;
  font-weight: 500;
  background-color: #1a2332;
  padding: 4px 8px;
  border-radius: 4px;
  margin-right: 4px;
}

.unit-arrow {
  color: #ffd700;
  font-weight: bold;
  margin: 0 4px;
  align-self: center;
}

.unit-translation-group {
  display: inline-flex;
  flex-direction: column;
  gap: 2px;
  align-items: flex-start;
  margin: 0 4px;
}

.unit-primary {
  color: #81c784;
  background-color: #1a2e1a;
  padding: 4px 8px;
  border-radius: 4px;
  font-weight: 500;
  font-size: 14px;
  display: block;
  line-height: 1.2;
}

.unit-alternatives {
  color: #ffb74d;
  background-color: #2d1f0d;
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 11px;
  font-style: italic;
  max-width: 200px;
  word-wrap: break-word;
  display: block;
  line-height: 1.1;
  margin-top: 2px;
}

.debug-no-alts {
  color: #666666;
  font-size: 10px;
  font-style: italic;
  opacity: 0.7;
}

.unit-separator {
  color: #666666;
  margin: 0 8px;
  font-weight: bold;
  align-self: center;
}

.distractors-content {
  padding: 20px;
}

.distractors-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.distractors-header span {
  font-size: 16px;
  color: #ffd700;
  font-weight: bold;
}

.distractors-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.distractor-item {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  padding: 15px;
  background-color: #1e1e1e;
  border-radius: 8px;
  border: 1px solid #333333;
}

.distractor-content {
  flex: 1;
}

.distractor-content .el-input {
  margin-bottom: 10px;
}

.distractor-content :deep(.el-input__wrapper) {
  background-color: #2a2a2a;
  border: 1px solid #404040;
}

.distractor-content :deep(.el-input__inner) {
  color: #e5e5e5;
  background-color: transparent;
}

.distractor-meta {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 8px;
}

.error-type {
  font-size: 12px;
  color: #b0b0b0;
  background-color: #333333;
  padding: 2px 6px;
  border-radius: 4px;
}

.distractor-explanation {
  font-size: 12px;
  color: #b0b0b0;
  font-style: italic;
  line-height: 1.4;
}

.no-distractors {
  text-align: center;
  padding: 40px 20px;
  color: #666666;
}

.navigation-buttons {
  margin-top: 40px;
  display: flex;
  justify-content: space-between;
  padding: 20px 0;
  border-top: 1px solid #404040;
}

.navigation-buttons .el-button {
  min-width: 150px;
  height: 45px;
  font-size: 16px;
}

/* Dark theme Element Plus overrides */
:deep(.el-card) {
  background-color: #2a2a2a;
  border: 1px solid #404040;
  color: #e5e5e5;
}

:deep(.el-card__body) {
  background-color: #2a2a2a;
  color: #e5e5e5;
}

:deep(.el-button--primary) {
  background-color: #ffd700;
  border-color: #ffd700;
  color: #1a1a1a;
}

:deep(.el-button--primary:hover) {
  background-color: #ffed4e;
  border-color: #ffed4e;
}

:deep(.el-button--warning) {
  background-color: #ff9800;
  border-color: #ff9800;
  color: #1a1a1a;
}

:deep(.el-button--danger) {
  background-color: #f44336;
  border-color: #f44336;
  color: #ffffff;
}

:deep(.el-progress-bar__outer) {
  background-color: #404040;
}

:deep(.el-progress-bar__inner) {
  background-color: #ffd700;
}

:deep(.el-tag--info) {
  background-color: #2196f3;
  border-color: #2196f3;
  color: #ffffff;
}

:deep(.el-tag--success) {
  background-color: #4caf50;
  border-color: #4caf50;
  color: #ffffff;
}

:deep(.el-tag--warning) {
  background-color: #ff9800;
  border-color: #ff9800;
  color: #1a1a1a;
}

:deep(.el-tag--danger) {
  background-color: #f44336;
  border-color: #f44336;
  color: #ffffff;
}

:deep(.el-empty__description) {
  color: #666666;
}

@media (max-width: 768px) {
  .step9-container {
    padding: 15px;
  }
  
  .step-title {
    flex-direction: column;
    gap: 10px;
  }
  
  .step-title span {
    font-size: 24px;
  }
  
  .project-status { 
    flex-direction: column;
    align-items: center;
  }
  
  .semantic-units-display {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }
  
  .navigation-buttons {
    flex-direction: column;
    gap: 15px;
  }
  
  .navigation-buttons .el-button {
    width: 100%;
  }
}
</style>