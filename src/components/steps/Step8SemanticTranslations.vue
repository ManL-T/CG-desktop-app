<template>
  <div class="step8-container">
    <h2>Step 8: Semantic Unit Translations</h2>
    <p class="step-description">
      Generate contextual translations for each semantic unit with multiple alternatives.
    </p>

    <!-- Progress Display -->
    <div v-if="isLoading" class="loading-section">
      <el-progress :percentage="progress" :format="formatProgress"></el-progress>
      <p class="loading-text">{{ loadingMessage }}</p>
    </div>

    <!-- Error Display -->
    <el-alert
      v-if="errorMessage"
      :title="errorMessage"
      type="error"
      :closable="false"
      class="error-alert"
    />

    <!-- Project Status -->
    <div class="project-status">
      <el-tag>Project: {{ projectData?.metadata?.projectName || 'Unknown' }}</el-tag>
      <el-tag type="info">Semantic Units: {{ totalSemanticUnits }}</el-tag>
      <el-tag v-if="semanticTranslations.length > 0" type="success">
        Translated: {{ semanticTranslations.length }}
      </el-tag>
      <el-tag type="warning" v-if="semanticUnits.length > 0">
        Expected: {{ semanticUnits.length }} units from Step 7
      </el-tag>
    </div>

    <!-- Generate Button at Top -->
    <div class="generate-button-section">
      <el-button 
        type="primary" 
        @click="generateTranslations"
        :disabled="isLoading || semanticUnits.length === 0"
        :loading="isLoading"
        size="large"
      >
        {{ semanticTranslations.length > 0 ? 'Regenerate' : 'Generate' }} Translations
      </el-button>
    </div>

    <!-- Semantic Translations Display -->
    <div v-if="semanticTranslations.length > 0" class="translations-section">
      <h3>Semantic Unit Translations</h3>
      
      <div 
        v-for="phraseGroup in groupedTranslations" 
        :key="phraseGroup.phraseId"
        class="phrase-group"
      >
        <!-- Original Phrase -->
        <div class="phrase-header">
          <h4>{{ phraseGroup.originalPhrase || `Phrase ${phraseGroup.phraseId}` }}</h4>
          <el-tag size="small">{{ phraseGroup.units.length }} units</el-tag>
        </div>

        <!-- Semantic Units for this Phrase -->
        <div class="semantic-units">
          <div 
            v-for="unit in phraseGroup.units" 
            :key="unit.unitId"
            class="semantic-unit-card"
          >
            <div class="unit-french">
              <strong>{{ unit.french }}</strong>
            </div>
            
            <!-- Primary Translation -->
            <div class="translation-section">
              <label>Primary Translation:</label>
              <el-input
                v-model="unit.primaryTranslation"
                @input="updateTranslation(unit.unitId, 'primary', $event)"
                class="translation-input"
              />
            </div>

            <!-- Alternative Translations -->
            <div class="alternatives-section">
              <label>Alternatives:</label>
              <div 
                v-for="(alt, index) in unit.alternatives" 
                :key="index"
                class="alternative-input"
              >
                <el-input
                  v-model="unit.alternatives[index]"
                  @input="updateAlternative(unit.unitId, index, $event)"
                  class="translation-input"
                />
                <el-button 
                  type="danger" 
                  size="small" 
                  @click="removeAlternative(unit.unitId, index)"
                  icon="Delete"
                />
              </div>
              <el-button 
                type="success" 
                size="small" 
                @click="addAlternative(unit.unitId)"
                icon="Plus"
              >
                Add Alternative
              </el-button>
            </div>

            <!-- Translation Notes -->
            <div class="notes-section">
              <label>Notes:</label>
              <el-input
                v-model="unit.notes"
                @input="updateNotes(unit.unitId, $event)"
                type="textarea"
                :rows="2"
                placeholder="Contextual notes or usage explanations..."
                class="notes-input"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else-if="!isLoading" class="empty-state">
      <p>No semantic translations generated yet.</p>
      <p v-if="semanticUnits.length === 0">
        No semantic units found. Please complete Step 7 first.
      </p>
    </div>

    <!-- Navigation Buttons at Bottom -->
    <div class="navigation-buttons">
      <el-button 
        type="info" 
        @click="goToPreviousStep"
        :disabled="isLoading"
        size="large"
        icon="ArrowLeft"
      >
        Previous
      </el-button>
      
      <el-button 
        type="success"
        @click="saveAndProceed"
        :disabled="isLoading || semanticTranslations.length === 0"
        size="large"
      >
        Suivant
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

console.log('🎯 COMPONENT INIT: Step8SemanticTranslations')

const router = useRouter()

// Reactive Data
const projectData = ref({})
const semanticUnits = ref([])
const semanticTranslations = ref([])
const isLoading = ref(false)
const loadingMessage = ref('')
const errorMessage = ref('')
const progress = ref(0)

// Computed Properties
const totalSemanticUnits = computed(() => semanticUnits.value.length)

const groupedTranslations = computed(() => {
  console.log('📊 COMPUTING: Grouped translations from', semanticTranslations.value.length, 'translations')
  
  const groups = {}
  
  semanticTranslations.value.forEach(translation => {
    const phraseId = translation.phraseId
    if (!groups[phraseId]) {
      // Find original phrase text
      const originalPhrase = semanticUnits.value.find(unit => 
        unit.phraseId === phraseId
      )?.originalPhrase || `Phrase ${phraseId}`
      
      groups[phraseId] = {
        phraseId,
        originalPhrase,
        units: []
      }
    }
    groups[phraseId].units.push(translation)
  })
  
  console.log('📊 GROUPED: Created', Object.keys(groups).length, 'phrase groups')
  return Object.values(groups)
})

// Lifecycle
onMounted(async () => {
  console.log('🔄 MOUNTING: Step8SemanticTranslations component')
  await loadProjectData()
})

// Methods
const loadProjectData = async () => {
  try {
    console.log('📖 LOADING: Project data for Step 8')
    
    const response = await window.electronAPI.loadCurrentProject()
    if (!response.success) {
      throw new Error(response.error)
    }
    
    if (!response.data) {
      throw new Error('No current project found')
    }
    
    projectData.value = response.data
    console.log('📊 DATA: Project data loaded, completed steps:', projectData.value.metadata?.completedSteps || {})
    
    // Extract semantic units from Step 7
    console.log('🔍 DEBUG: Full project data structure:', Object.keys(projectData.value))
    console.log('🔍 DEBUG: Semantic units field exists:', !!projectData.value.semanticUnits)
    console.log('🔍 DEBUG: Semantic units type:', typeof projectData.value.semanticUnits)
    
    if (projectData.value.semanticUnits) {
      console.log('🔍 DEBUG: Semantic units structure length:', projectData.value.semanticUnits.length)
      console.log('🔍 DEBUG: First semantic unit structure:', projectData.value.semanticUnits[0])
      
      // Step 7 saves in nested structure: textGroups -> phrases -> semanticUnits
      // We need to flatten this into a single array for Step 8 processing
      // AND extract any existing translations from previous Step 8 runs
      const flattenedUnits = []
      const existingTranslations = []
      
      projectData.value.semanticUnits.forEach((textGroup, textIndex) => {
        console.log(`🔄 FLATTENING: Processing text group ${textIndex} - "${textGroup.textTitle}"`)
        console.log(`📊 TEXT GROUP ${textIndex}: Contains ${textGroup.phrases?.length || 0} phrases`)
        
        if (textGroup.phrases && Array.isArray(textGroup.phrases)) {
          textGroup.phrases.forEach((phrase, phraseIndex) => {
            console.log(`📝 PHRASE ${phraseIndex}: "${phrase.phraseId}" with ${phrase.semanticUnits?.length || 0} units`)
            
            if (phrase.semanticUnits && Array.isArray(phrase.semanticUnits)) {
              phrase.semanticUnits.forEach((unit, unitIndex) => {
                // Create flattened unit structure for Step 8
                const flatUnit = {
                  unitId: unit.id,
                  french: unit.text,
                  phraseId: phrase.phraseId,
                  originalPhrase: phrase.originalFrench,
                  textIndex: textIndex,
                  textTitle: textGroup.textTitle
                }
                flattenedUnits.push(flatUnit)
                
                // EXTRACT EXISTING TRANSLATIONS if they exist from previous Step 8 run
                if (unit.primaryTranslation) {
                  const existingTranslation = {
                    unitId: unit.id,
                    phraseId: phrase.phraseId,
                    french: unit.text,
                    primaryTranslation: unit.primaryTranslation,
                    alternatives: Array.isArray(unit.alternatives) ? [...unit.alternatives] : [],
                    notes: unit.notes || '',
                    originalPhrase: phrase.originalFrench
                  }
                  existingTranslations.push(existingTranslation)
                  
                  if (existingTranslations.length <= 5) {
                    console.log(`🔄 EXTRACTED: Existing translation for ${unit.id}:`, {
                      french: unit.text,
                      primary: unit.primaryTranslation,
                      alternatives: unit.alternatives?.length || 0
                    })
                  }
                }
                
                if (flattenedUnits.length <= 5) {
                  console.log(`➕ ADDED UNIT ${flattenedUnits.length}:`, flatUnit)
                }
              })
            }
          })
        }
      })
      
      semanticUnits.value = flattenedUnits
      console.log('✅ FLATTENING COMPLETE: Total units extracted:', semanticUnits.value.length)
      console.log('📊 SEMANTIC UNITS: Successfully flattened from nested structure')
      
      // Load existing translations if found
      if (existingTranslations.length > 0) {
        semanticTranslations.value = existingTranslations
        console.log('✅ TRANSLATIONS LOADED: Found', existingTranslations.length, 'existing translations from previous Step 8 run')
        console.log('🔄 SESSION RECOVERY: Step 8 can resume from where it left off')
      } else {
        console.log('📝 TRANSLATIONS: No existing translations found - fresh start for Step 8')
      }
      
      if (semanticUnits.value.length < 50) {
        console.warn('⚠️ WARNING: Expected more semantic units. Only found:', semanticUnits.value.length)
      } else {
        console.log('🎯 SUCCESS: Found expected number of semantic units:', semanticUnits.value.length)
      }
      
    } else {
      console.warn('⚠️ WARNING: No semantic units found in project data')
      console.log('🔍 DEBUG: Available project data keys:', Object.keys(projectData.value))
    }
    
    // Load existing translations if any
    if (projectData.value.semanticTranslations && Array.isArray(projectData.value.semanticTranslations)) {
      semanticTranslations.value = projectData.value.semanticTranslations
      console.log('📊 TRANSLATIONS: Loaded existing', semanticTranslations.value.length, 'translations')
    }
    
  } catch (error) {
    console.error('❌ ERROR: Loading project data -', error.message)
    errorMessage.value = `Failed to load project data: ${error.message}`
  }
}

const generateTranslations = async () => {
  try {
    console.log('🤖 AI: Starting semantic translation generation')
    isLoading.value = true
    errorMessage.value = ''
    progress.value = 0
    loadingMessage.value = 'Preparing semantic units for translation...'
    
    // Load prompt
    console.log('📝 LOADING PROMPT: step8_semantic_translations')
    const promptResponse = await window.electronAPI.readPromptFile('step8_semantic_translations')
    if (!promptResponse.success) {
      throw new Error(promptResponse.error)
    }
    
    const basePrompt = promptResponse.content
    console.log('📝 PROMPT: Loaded, length:', basePrompt.length)
    
    // Process in batches of 10
    const batchSize = 10
    const allTranslations = []
    const totalBatches = Math.ceil(semanticUnits.value.length / batchSize)
    
    console.log(`🔄 BATCH PROCESSING: ${semanticUnits.value.length} units in ${totalBatches} batches of ${batchSize}`)
    
    for (let i = 0; i < semanticUnits.value.length; i += batchSize) {
      const batch = semanticUnits.value.slice(i, i + batchSize)
      const batchNumber = Math.floor(i / batchSize) + 1
      
      console.log(`📦 PROCESSING BATCH: ${batchNumber}/${totalBatches} (${batch.length} units)`)
      loadingMessage.value = `Processing batch ${batchNumber}/${totalBatches}...`
      
      // Prepare batch data for prompt
      const batchData = batch.map(unit => ({
        unitId: unit.unitId,
        french: unit.french,
        phraseId: unit.phraseId,
        originalPhrase: unit.originalPhrase
      }))
      
      const finalPrompt = basePrompt.replace('{{SEMANTIC_UNITS}}', JSON.stringify(batchData, null, 2))
      
      console.log('🤖 AI CALL: Batch', batchNumber, 'prompt length:', finalPrompt.length)
      
      // Call Claude API
      const response = await window.electronAPI.callClaude({ prompt: finalPrompt })
      if (!response.success) {
        throw new Error(response.error)
      }
      
      console.log('🤖 AI RESPONSE: Batch', batchNumber, 'received, length:', response.content.length)
      
      // Parse response
      let batchTranslations
      try {
        batchTranslations = JSON.parse(response.content)
        if (!Array.isArray(batchTranslations)) {
          throw new Error('Response is not an array')
        }
      } catch (parseError) {
        console.error('❌ PARSE ERROR: Batch', batchNumber, '-', parseError.message)
        console.error('🔍 RAW RESPONSE:', response.content)
        throw new Error(`Failed to parse AI response for batch ${batchNumber}: ${parseError.message}. Raw response: ${response.content.substring(0, 200)}...`)
      }
      
      console.log('✅ BATCH SUCCESS:', batchNumber, 'processed', batchTranslations.length, 'translations')
      allTranslations.push(...batchTranslations)
      
      // Update progress
      progress.value = Math.round(((i + batchSize) / semanticUnits.value.length) * 100)
    }
    
    console.log('✅ AI COMPLETE: Generated', allTranslations.length, 'semantic translations')
    
    // Validate and structure translations
    const structuredTranslations = allTranslations.map(translation => ({
      unitId: translation.unitId,
      phraseId: translation.phraseId,
      french: translation.french,
      primaryTranslation: translation.primaryTranslation || '',
      alternatives: Array.isArray(translation.alternatives) ? translation.alternatives : [],
      notes: translation.notes || '',
      originalPhrase: translation.originalPhrase || ''
    }))
    
    semanticTranslations.value = structuredTranslations
    
    console.log('📊 TRANSLATIONS: Structured', semanticTranslations.value.length, 'translations')
    ElMessage.success(`Generated translations for ${semanticTranslations.value.length} semantic units`)
    
  } catch (error) {
    console.error('❌ ERROR: Translation generation failed -', error.message)
    errorMessage.value = `Translation generation failed: ${error.message}`
    ElMessage.error(error.message)
  } finally {
    isLoading.value = false
    loadingMessage.value = ''
    progress.value = 0
  }
}

const updateTranslation = (unitId, type, value) => {
  console.log('📝 UPDATE: Translation for unit', unitId, '- type:', type)
  const translation = semanticTranslations.value.find(t => t.unitId === unitId)
  if (translation) {
    translation.primaryTranslation = value
    console.log('✅ UPDATE: Primary translation updated')
  }
}

const updateAlternative = (unitId, index, value) => {
  console.log('📝 UPDATE: Alternative', index, 'for unit', unitId)
  const translation = semanticTranslations.value.find(t => t.unitId === unitId)
  if (translation && translation.alternatives[index] !== undefined) {
    translation.alternatives[index] = value
    console.log('✅ UPDATE: Alternative updated')
  }
}

const addAlternative = (unitId) => {
  console.log('➕ ADD: New alternative for unit', unitId)
  const translation = semanticTranslations.value.find(t => t.unitId === unitId)
  if (translation) {
    translation.alternatives.push('')
    console.log('✅ ADD: Alternative added, total:', translation.alternatives.length)
  }
}

const removeAlternative = (unitId, index) => {
  console.log('➖ REMOVE: Alternative', index, 'for unit', unitId)
  const translation = semanticTranslations.value.find(t => t.unitId === unitId)
  if (translation && translation.alternatives.length > index) {
    translation.alternatives.splice(index, 1)
    console.log('✅ REMOVE: Alternative removed, remaining:', translation.alternatives.length)
  }
}

const updateNotes = (unitId, value) => {
  console.log('📝 UPDATE: Notes for unit', unitId)
  const translation = semanticTranslations.value.find(t => t.unitId === unitId)
  if (translation) {
    translation.notes = value
    console.log('✅ UPDATE: Notes updated')
  }
}

const goToPreviousStep = () => {
  console.log('🧭 NAVIGATION: Going back to Step 7')
  router.push('/step7')
}

const saveAndProceed = async () => {
  try {
    console.log('💾 SAVE: Starting Step 8 save and proceed')
    isLoading.value = true
    loadingMessage.value = 'Saving semantic translations...'
    
    // CRITICAL: Preserve the original Step 7 nested structure and add translations to it
    console.log('🔄 PRESERVING: Original Step 7 semantic units structure')
    
    // Convert Vue reactive objects to plain objects to avoid cloning issues
    const plainProjectData = JSON.parse(JSON.stringify(projectData.value))
    const plainTranslations = JSON.parse(JSON.stringify(semanticTranslations.value))
    
    console.log('📊 CONVERTING: Vue reactive objects to plain objects for serialization')
    
    const updatedSemanticUnits = plainProjectData.semanticUnits
    
    // Add translations to the nested structure at the unit level
    console.log('➕ ADDING: Translations to each semantic unit in nested structure')
    let translationsApplied = 0
    
    updatedSemanticUnits.forEach((textGroup, textIndex) => {
      console.log(`🔄 PROCESSING: Text group ${textIndex} - "${textGroup.textTitle}"`)
      
      if (textGroup.phrases && Array.isArray(textGroup.phrases)) {
        textGroup.phrases.forEach((phrase, phraseIndex) => {
          console.log(`📝 PROCESSING: Phrase "${phrase.phraseId}"`)
          
          if (phrase.semanticUnits && Array.isArray(phrase.semanticUnits)) {
            phrase.semanticUnits.forEach((unit, unitIndex) => {
              // Find the corresponding translation for this unit
              const translation = plainTranslations.find(t => t.unitId === unit.id)
              
              if (translation) {
                // Add translation data to the original unit structure
                unit.primaryTranslation = translation.primaryTranslation
                unit.alternatives = Array.isArray(translation.alternatives) ? [...translation.alternatives] : []
                unit.notes = translation.notes || ''
                unit.translatedAt = new Date().toISOString()
                
                translationsApplied++
                
                if (translationsApplied <= 5) {
                  console.log(`✅ APPLIED: Translation to unit ${unit.id}:`, {
                    french: unit.text,
                    primary: unit.primaryTranslation,
                    alternatives: unit.alternatives.length
                  })
                }
              } else {
                console.warn(`⚠️ WARNING: No translation found for unit ${unit.id}`)
              }
            })
          }
        })
      }
    })
    
    console.log('📊 TRANSLATIONS APPLIED: Total:', translationsApplied, 'out of', plainTranslations.length)
    
    // Preserve all existing data and update the semantic units with translations
    const updatedData = {
      ...plainProjectData,
      semanticUnits: updatedSemanticUnits  // Replace with enhanced structure
    }
    
    // Mark step as complete
    if (!updatedData.metadata.completedSteps) {
      updatedData.metadata.completedSteps = {}
    }
    
    updatedData.metadata.completedSteps[8] = {
      completed: true,
      completedAt: new Date().toISOString(),
      stepName: 'Semantic Translations',
      dataCount: translationsApplied,
      totalUnits: semanticUnits.value.length
    }
    
    console.log('💾 SAVE: Data prepared with enhanced semantic units structure')
    console.log('📊 SAVE: Applied', translationsApplied, 'translations to nested structure')
    
    // Save to current.json using the correct API
    const saveResponse = await window.electronAPI.saveCurrentProject(updatedData)
    if (!saveResponse.success) {
      throw new Error(saveResponse.error)
    }
    
    console.log('✅ SAVE: Project saved successfully')
    console.log('🎯 COMPLETE: Step 8 marked as complete')
    console.log('🔧 STRUCTURE: Original Step 7 structure preserved with added translations')
    
    ElMessage.success(`Semantic translations saved! Applied ${translationsApplied} translations to semantic units.`)
    
    // Navigate to Step 9
    console.log('🧭 NAVIGATION: Moving to Step 9')
    router.push('/step9')
    
  } catch (error) {
    console.error('❌ ERROR: Save and proceed failed -', error.message)
    errorMessage.value = `Failed to save: ${error.message}`
    ElMessage.error(error.message)
  } finally {
    isLoading.value = false
    loadingMessage.value = ''
  }
}

const formatProgress = (percentage) => {
  return `${percentage}%`
}
</script>

<style scoped>
.step8-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  background-color: #1a1a1a;
  color: #e5e5e5;
  min-height: 100vh;
}

.step-description {
  margin: 10px 0 20px 0;
  color: #b0b0b0;
  font-size: 14px;
}

.loading-section {
  margin: 20px 0;
  padding: 20px;
  background-color: #2a2a2a;
  border-radius: 8px;
  border: 1px solid #404040;
}

.loading-text {
  margin-top: 10px;
  text-align: center;
  color: #b0b0b0;
}

.error-alert {
  margin: 20px 0;
}

.project-status {
  margin: 20px 0;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.action-buttons {
  margin: 20px 0;
  display: flex;
  gap: 10px;
}

.translations-section {
  margin-top: 30px;
}

.translations-section h3 {
  color: #e5e5e5;
  margin-bottom: 20px;
}

.phrase-group {
  margin-bottom: 30px;
  border: 1px solid #404040;
  border-radius: 8px;
  overflow: hidden;
  background-color: #2a2a2a;
}

.phrase-header {
  background-color: #333333;
  padding: 15px 20px;
  border-bottom: 1px solid #404040;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.phrase-header h4 {
  margin: 0;
  color: #ffffff;
  font-size: 16px;
}

.semantic-units {
  padding: 0;
}

.semantic-unit-card {
  padding: 20px;
  border-bottom: 1px solid #333333;
  background-color: #2a2a2a;
}

.semantic-unit-card:last-child {
  border-bottom: none;
}

.unit-french {
  margin-bottom: 15px;
  font-size: 18px;
  color: #4fc3f7;
  font-weight: bold;
}

.translation-section,
.alternatives-section,
.notes-section {
  margin-bottom: 15px;
}

.translation-section label,
.alternatives-section label,
.notes-section label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
  color: #e5e5e5;
  font-size: 14px;
}

.translation-input,
.notes-input {
  width: 100%;
}

.translation-input :deep(.el-input__wrapper) {
  background-color: #1a1a1a;
  border: 1px solid #404040;
}

.translation-input :deep(.el-input__inner) {
  color: #e5e5e5;
  background-color: transparent;
}

.notes-input :deep(.el-textarea__inner) {
  background-color: #1a1a1a;
  color: #e5e5e5;
  border: 1px solid #404040;
}

.alternative-input {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 10px;
}

.alternative-input .translation-input {
  flex: 1;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #b0b0b0;
  background-color: #2a2a2a;
  border-radius: 8px;
  border: 1px solid #404040;
}

.empty-state p {
  margin: 10px 0;
}

/* Dark theme for Element Plus components */
:deep(.el-button--primary) {
  background-color: #409eff;
  border-color: #409eff;
}

:deep(.el-button--success) {
  background-color: #67c23a;
  border-color: #67c23a;
}

:deep(.el-button--danger) {
  background-color: #f56c6c;
  border-color: #f56c6c;
}

:deep(.el-tag) {
  background-color: #404040;
  color: #e5e5e5;
  border: 1px solid #606060;
}

:deep(.el-tag--info) {
  background-color: #333333;
  color: #b0b0b0;
}

:deep(.el-tag--success) {
  background-color: #2d5a2d;
  color: #67c23a;
}

:deep(.el-tag--warning) {
  background-color: #5a4a2d;
  color: #e6a23c;
}

:deep(.el-progress) {
  background-color: #2a2a2a;
}

:deep(.el-progress-bar__outer) {
  background-color: #404040;
}
</style>