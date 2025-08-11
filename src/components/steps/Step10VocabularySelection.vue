<template>
  <div class="step10-container">
    <!-- Project File Display -->
    <div class="cg-project-file">
      <div class="cg-file-icon">📁</div>
      <div class="cg-file-details">
        <div class="cg-file-label">CURRENT PROJECT</div>
        <div class="cg-file-path">projects/current/current.json</div>
      </div>
    </div>

    <!-- Step Header -->
    <div class="step-header">
      <div class="step-title">
        <div class="step-number">10</div>
        <span>Final Vocabulary Selection & Project Export</span>
      </div>
      <div class="step-description">
        Select final vocabulary for word challenges and export completed project
      </div>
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
    <el-alert
      v-if="error"
      :title="error"
      type="error"
      :closable="false"
      class="error-alert"
    />

    <!-- Final Review State -->
    <div v-if="showFinalReview && !exportCompleted" class="final-review-section">
      <el-card>
        <div class="review-header">
          <h3>Final Review - Selected Vocabulary Units</h3>
          <p>{{ selectedUnitsCount }} units selected for export. Review the list below and go back to edit if needed.</p>
        </div>
        
        <div class="final-units-list">
          <div 
            v-for="(unit, index) in visibleUnits" 
            :key="unit.id"
            class="final-unit-item"
          >
            <div class="unit-number">{{ index + 1 }}</div>
            <div class="unit-content">
              <div class="unit-french">{{ unit.text }}</div>
              <div class="unit-translation">{{ unit.primaryTranslation }}</div>
              <div v-if="unit.alternatives && unit.alternatives.length > 0" class="unit-alternatives">
                Alternatives: {{ unit.alternatives.filter(alt => alt.trim()).join(', ') }}
              </div>
            </div>
          </div>
        </div>
        
        <div class="review-actions">
          <el-button 
            @click="backToEditing"
            size="large"
          >
            ← Back to Edit
          </el-button>
          
          <el-button 
            @click="proceedWithExport" 
            type="primary" 
            size="large"
            :loading="isExporting"
          >
            {{ isExporting ? 'Exporting...' : 'Confirm Export' }}
          </el-button>
        </div>
      </el-card>
    </div>

    <!-- Success/Completion State -->
    <div v-if="exportCompleted" class="completion-section">
      <el-result
        icon="success"
        title="Project Export Completed Successfully!"
        :sub-title="`Project '${projectData?.metadata?.projectName || 'Unknown'}' has been exported to the finished projects folder.`"
      >
        <template #extra>
          <div class="completion-stats">
            <el-tag type="success" size="large">{{ selectedUnitsCount }} vocabulary units selected</el-tag>
            <el-tag type="info" size="large">{{ totalPhrasesCount }} phrases processed</el-tag>
            <el-tag type="warning" size="large">{{ exportedFileName }}</el-tag>
          </div>
          <div class="completion-actions">
            <el-button 
              type="primary" 
              size="large"
              @click="startNewProject"
            >
              Start New Project
            </el-button>
            <el-button 
              size="large"
              @click="viewExportedFile"
            >
              View Exported File
            </el-button>
          </div>
        </template>
      </el-result>
    </div>

    <!-- Main Content -->
    <div v-else-if="!isLoading && !error && !showFinalReview" class="main-content">
      <!-- Selection Stats -->
      <div class="selection-stats">
        <el-card>
          <div class="stats-grid">
            <div class="stat-item">
              <span class="stat-label">Total Units:</span>
              <span class="stat-value">{{ totalUnitsCount }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Selected:</span>
              <span class="stat-value">{{ selectedUnitsCount }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">For Challenge:</span>
              <span class="stat-value">{{ selectedUnitsCount }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Project:</span>
              <span class="stat-value">{{ projectData?.metadata?.projectName || 'Unknown' }}</span>
            </div>
          </div>
        </el-card>
      </div>

      <!-- Vocabulary Selection Interface -->
      <div class="vocabulary-selection">
        <h3>Semantic Units Selection</h3>
        <p class="selection-instructions">
          Review and edit translations for each semantic unit. Remove units that don't make sense for word challenges.
        </p>
        <!-- Units List -->
        <div class="units-list">
          <div 
            v-for="(unit, index) in visibleUnits" 
            :key="unit.id"
            class="unit-card"
          >
            <!-- Unit Order/Index -->
            <div class="unit-order">{{ index + 1 }}</div>

            <!-- Original Phrase Context -->
            <div class="phrase-context">
              <label>Original Phrase:</label>
              <div class="original-phrase">{{ unit.originalPhrase }}</div>
            </div>

            <!-- French Text (now editable) -->
            <div class="french-section">
              <label>French Text:</label>
              <el-input 
                v-model="unit.text" 
                placeholder="French text"
                @input="markChanged"
              />
            </div>

            <!-- Primary Translation (editable) -->
            <div class="primary-section">
              <label>Primary Translation:</label>
              <el-input 
                v-model="unit.primaryTranslation" 
                placeholder="Primary translation"
                @input="markChanged"
              />
            </div>

            <!-- Alternative Translations (editable list) -->
            <div class="alternatives-section">
              <label>Alternative Translations:</label>
              <div 
                v-for="(alt, altIndex) in unit.alternatives" 
                :key="altIndex" 
                class="alternative-item"
              >
                <el-input 
                  v-model="unit.alternatives[altIndex]"
                  placeholder="Alternative translation"
                  @input="markChanged"
                />
                <el-button 
                  @click="removeAlternative(unit.id, altIndex)"
                  type="danger" 
                  size="small"
                  icon="Delete"
                />
              </div>
              <el-button 
                @click="addAlternative(unit.id)"
                type="success" 
                size="small"
                icon="Plus"
              >
                Add Alternative
              </el-button>
            </div>

            <!-- Unit Actions -->
            <div class="unit-actions">
              <el-button 
                @click="removeUnit(unit.id)"
                type="danger"
              >
                Remove Unit
              </el-button>
              <div class="unit-source-info">
                <el-tag size="small" type="info">{{ unit.sourcePhrase }}</el-tag>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Export Controls -->
      <div class="export-controls">
        <el-card>
          <div class="export-header">
            <h3>Export Project</h3>
            <p>Complete the project and export to finished projects folder</p>
          </div>
          
          <div class="export-validation" v-if="selectedUnitsCount > 0">
            <el-alert
              :title="`Ready to export ${selectedUnitsCount} vocabulary units`"
              type="success"
              :closable="false"
            />
          </div>

          <div class="export-actions">
            <el-button 
              @click="goBack"
              size="large"
            >
              ← Previous (Step 9)
            </el-button>
            
            <el-button 
              @click="showFinalReviewScreen" 
              type="primary" 
              size="large"
              :disabled="selectedUnitsCount === 0"
            >
              Review & Export →
            </el-button>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Loading } from '@element-plus/icons-vue'

console.log('🎯 STEP10: Component initializing - Final Vocabulary Selection & Project Export')

const router = useRouter()

// Reactive data
const isLoading = ref(true)
const isExporting = ref(false)
const error = ref('')
const loadingMessage = ref('Loading project data...')
const projectData = ref({})
const semanticUnits = ref([])
const hasChanges = ref(false)
const exportCompleted = ref(false)
const exportedFileName = ref('')
const showFinalReview = ref(false)

// Computed properties
const totalUnitsCount = computed(() => {
  return semanticUnits.value.length
})

const selectedUnitsCount = computed(() => {
  return visibleUnits.value.length
})

const visibleUnits = computed(() => {
  return semanticUnits.value.filter(unit => !unit.removed)
})

const totalPhrasesCount = computed(() => {
  if (!projectData.value.semanticUnits) return 0
  let count = 0
  projectData.value.semanticUnits.forEach(textGroup => {
    if (textGroup.phrases) {
      count += textGroup.phrases.length
    }
  })
  return count
})

// Load project data and flatten semantic units
const loadProjectData = async () => {
  try {
    console.log('📖 STEP10: Loading project data from current.json')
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
    
    console.log('✅ STEP10: Project data loaded successfully')
    console.log('📊 STEP10: Project data keys:', Object.keys(response.data))
    
    projectData.value = response.data
    
    // Flatten semantic units from Step 8 structure
    console.log('🔄 STEP10: Flattening semantic units from nested structure')
    flattenSemanticUnits()
    
    console.log('📊 STEP10: Flattened', semanticUnits.value.length, 'semantic units')
    
  } catch (err) {
    console.error('❌ STEP10: Loading project data failed:', err.message)
    console.error('❌ STEP10: Full error:', err)
    error.value = `Failed to load project data: ${err.message}`
  } finally {
    isLoading.value = false
    loadingMessage.value = ''
  }
}

// Flatten semantic units maintaining original order
const flattenSemanticUnits = () => {
  console.log('🔄 STEP10: Starting semantic units flattening')
  const flattened = []
  let displayOrder = 1
  
  if (!projectData.value.semanticUnits || !Array.isArray(projectData.value.semanticUnits)) {
    console.warn('⚠️ STEP10: No semantic units found in project data')
    return
  }
  
  projectData.value.semanticUnits.forEach((textGroup, textIndex) => {
    console.log(`📝 STEP10: Processing text group ${textIndex}: "${textGroup.textTitle}"`)
    
    if (textGroup.phrases && Array.isArray(textGroup.phrases)) {
      textGroup.phrases.forEach((phrase, phraseIndex) => {
        console.log(`📋 STEP10: Processing phrase ${phraseIndex}: "${phrase.phraseId}"`)
        
        if (phrase.semanticUnits && Array.isArray(phrase.semanticUnits)) {
          phrase.semanticUnits.forEach((unit, unitIndex) => {
            // Add additional metadata for display and export
            const flattenedUnit = {
              ...unit,
              displayOrder: displayOrder++,
              sourcePhrase: phrase.phraseId,
              originalPhrase: phrase.originalFrench,
              textIndex: textIndex,
              phraseIndex: phraseIndex,
              unitIndex: unitIndex,
              removed: false, // For manual deletion
              difficulty: projectData.value.metadata?.difficulty || 'beginner'
            }
            
            // Ensure required fields have defaults
            if (!flattenedUnit.primaryTranslation) {
              flattenedUnit.primaryTranslation = ''
            }
            if (!flattenedUnit.alternatives || !Array.isArray(flattenedUnit.alternatives)) {
              flattenedUnit.alternatives = []
            }
            
            flattened.push(flattenedUnit)
            
            if (displayOrder <= 5) {
              console.log(`✅ STEP10: Flattened unit ${displayOrder - 1}:`, {
                id: flattenedUnit.id,
                text: flattenedUnit.text,
                primaryTranslation: flattenedUnit.primaryTranslation,
                alternatives: flattenedUnit.alternatives.length
              })
            }
          })
        }
      })
    }
  })
  
  console.log('📊 STEP10: Flattening complete:', flattened.length, 'units processed')
  semanticUnits.value = flattened
}

// Mark data as changed
const markChanged = () => {
  hasChanges.value = true
  console.log('📝 STEP10: Data marked as changed')
}

// Add alternative translation
const addAlternative = (unitId) => {
  console.log('➕ STEP10: Adding alternative for unit:', unitId)
  const unit = semanticUnits.value.find(u => u.id === unitId)
  if (unit) {
    unit.alternatives.push('')
    markChanged()
    console.log('✅ STEP10: Alternative added, total:', unit.alternatives.length)
  }
}

// Remove alternative translation
const removeAlternative = (unitId, index) => {
  console.log('➖ STEP10: Removing alternative', index, 'for unit:', unitId)
  const unit = semanticUnits.value.find(u => u.id === unitId)
  if (unit && unit.alternatives.length > index) {
    unit.alternatives.splice(index, 1)
    markChanged()
    console.log('✅ STEP10: Alternative removed, remaining:', unit.alternatives.length)
  }
}

// Remove entire unit (hide it completely)
const removeUnit = (unitId) => {
  console.log('🗑️ STEP10: Removing unit completely:', unitId)
  const unitIndex = semanticUnits.value.findIndex(u => u.id === unitId)
  if (unitIndex !== -1) {
    const unit = semanticUnits.value[unitIndex]
    console.log('🗑️ STEP10: Found unit to remove:', unit.text)
    
    // Mark as removed (this will hide it from visibleUnits computed)
    unit.removed = true
    markChanged()
    
    console.log('✅ STEP10: Unit marked as removed and hidden from view')
    console.log('📊 STEP10: Remaining visible units:', visibleUnits.value.length)
  }
}

// Validate export data
const validateExportData = () => {
  console.log('🔍 STEP10: ===== STARTING EXPORT VALIDATION =====')
  console.log('🔍 STEP10: projectData.value.metadata:', projectData.value.metadata)
  
  const errors = []
  const warnings = []
  
  // Check project metadata
  if (!projectData.value.metadata) {
    errors.push('Missing project metadata')
    console.error('❌ STEP10: No metadata object found')
  } else {
    console.log('📊 STEP10: Metadata exists, checking fields...')
    
    if (!projectData.value.metadata.projectName) {
      errors.push('Missing project name')
      console.error('❌ STEP10: No projectName in metadata')
    } else {
      console.log('✅ STEP10: projectName found:', projectData.value.metadata.projectName)
    }
    
    // Check for title in multiple places
    const hasTitle = projectData.value.metadata.title || 
                    projectData.value.metadata.songTitle ||
                    projectData.value.title ||
                    projectData.value.songTitle
    
    console.log('🔍 STEP10: Title check results:', {
      'metadata.title': projectData.value.metadata.title,
      'metadata.songTitle': projectData.value.metadata.songTitle, 
      'title': projectData.value.title,
      'songTitle': projectData.value.songTitle,
      hasTitle: !!hasTitle
    })
    
    if (!hasTitle) {
      warnings.push('Missing song title')
      console.warn('⚠️ STEP10: No title found in any location')
    } else {
      console.log('✅ STEP10: Title found:', hasTitle)
    }
    
    if (!projectData.value.metadata.artist) {
      warnings.push('Missing artist name')
      console.warn('⚠️ STEP10: No artist in metadata')
    } else {
      console.log('✅ STEP10: Artist found:', projectData.value.metadata.artist)
    }
  }
  
  // Check selected units
  const selectedUnits = visibleUnits.value
  if (selectedUnits.length === 0) {
    errors.push('No vocabulary units selected')
  }
  
  // Check unit translations
  selectedUnits.forEach((unit, index) => {
    if (!unit.primaryTranslation || unit.primaryTranslation.trim() === '') {
      warnings.push(`Unit ${index + 1} (${unit.text}) has no primary translation`)
    }
  })
  
  // Check data relationships
  if (!projectData.value.translatedPhrases) {
    warnings.push('Missing translated phrases data')
  }
  
  if (!projectData.value.semanticUnits) {
    errors.push('Missing semantic units structure')
  }
  
  console.log('📊 STEP10: Validation results:', {
    errors: errors.length,
    warnings: warnings.length,
    selectedUnits: selectedUnits.length
  })
  
  if (errors.length > 0) {
    console.error('❌ STEP10: Validation errors:', errors)
  }
  
  if (warnings.length > 0) {
    console.warn('⚠️ STEP10: Validation warnings:', warnings)
  }
  
  return { errors, warnings, selectedUnits }
}

// Generate units challenge array
const generateUnitsChallenge = (selectedUnits) => {
  console.log('🔧 STEP10: Generating units challenge array')
  
  const unitsChallenge = selectedUnits.map(unit => ({
    unitId: unit.id,
    sourcePhrase: unit.sourcePhrase,
    challengeText: unit.text,
    primaryTranslation: unit.primaryTranslation,
    alternatives: [...unit.alternatives].filter(alt => alt && alt.trim() !== ''),
    difficulty: unit.difficulty
  }))
  
  console.log('✅ STEP10: Generated', unitsChallenge.length, 'units for challenge')
  return unitsChallenge
}

// Clean project data for export
const cleanProjectData = (selectedUnits) => {
  console.log('🧹 STEP10: ===== STARTING PROJECT DATA CLEANING =====')
  console.log('🔍 STEP10: RAW PROJECT DATA INSPECTION:')
  console.log('📊 STEP10: projectData.value keys:', Object.keys(projectData.value))
  console.log('📊 STEP10: VOCABULARY FIELD INSPECTION:')
  console.log('📊 STEP10: wordsToUse exists:', !!projectData.value.wordsToUse, 'length:', projectData.value.wordsToUse?.length)
  console.log('📊 STEP10: words exists:', !!projectData.value.words, 'length:', projectData.value.words?.length)
  console.log('📊 STEP10: vocabulary exists:', !!projectData.value.vocabulary, 'length:', projectData.value.vocabulary?.length)
  console.log('📊 STEP10: extractedWords exists:', !!projectData.value.extractedWords, 'length:', projectData.value.extractedWords?.length)
  console.log('📊 STEP10: ALL vocabulary fields:', {
    wordsToUse: projectData.value.wordsToUse,
    words: projectData.value.words,
    vocabulary: projectData.value.vocabulary,
    extractedWords: projectData.value.extractedWords
  })
  
  const unitsChallenge = generateUnitsChallenge(selectedUnits)
  
  // Create NEW 5-BLOCK GAME-FOCUSED STRUCTURE
  const cleanedData = {
    // BLOCK 1: Song Metadata
    projectMetadata: {
      title: projectData.value.metadata?.title || 
             projectData.value.metadata?.songTitle ||
             projectData.value.title ||
             projectData.value.songTitle ||
             'Unknown Song',
      artist: projectData.value.metadata?.artist || 
              projectData.value.artist || 
              'Unknown Artist',
      difficulty: projectData.value.metadata?.difficulty || 'beginner'
    },
    
    // Original content
    originalLyrics: projectData.value.lyrics || '',
    originalVocabulary: (projectData.value.wordsToUse?.map(word => word.text)) || 
                       (projectData.value.vocabulary?.wordsToUse?.map(word => word.text)) ||
                       (Array.isArray(projectData.value.vocabulary) ? projectData.value.vocabulary.map(word => word.text) : []) ||
                       [], // Try multiple vocabulary sources
    
    // BLOCK 2: Texts (for reading comprehension)
    texts: [],
    
    // BLOCK 3: Phrases (with semantic units, NO translations/distractors)
    phrases: [],
    
    // BLOCK 4: Solutions (translations + distractors linked by phraseId)
    solutions: [],
    
    // BLOCK 5: Units Challenge (vocabulary mini-games)
    unitsChallenge: unitsChallenge
  }
  
  console.log('📝 STEP10: Building NEW 5-BLOCK game-focused structure')
  console.log('📊 STEP10: Vocabulary length:', cleanedData.originalVocabulary.length)
  
  // Find the actual text content for each text group
  const textContents = {}
  if (projectData.value.revisedTexts && Array.isArray(projectData.value.revisedTexts)) {
    console.log('📝 STEP10: Found revisedTexts for full text content')
    projectData.value.revisedTexts.forEach((textGroup, index) => {
      const textId = `text_${index + 1}`
      textContents[textId] = textGroup.content || textGroup.text || `Text ${index + 1} content`
      console.log(`📝 STEP10: Text ${index + 1} content length:`, textContents[textId].length)
    })
  } else if (projectData.value.generatedTexts && Array.isArray(projectData.value.generatedTexts)) {
    console.log('📝 STEP10: Using generatedTexts for full text content')
    projectData.value.generatedTexts.forEach((textGroup, index) => {
      const textId = `text_${index + 1}`
      textContents[textId] = textGroup.content || textGroup.text || `Text ${index + 1} content`
      console.log(`📝 STEP10: Text ${index + 1} content length:`, textContents[textId].length)
    })
  }
  
  // BLOCK 2: Build texts array (TEXTS ONLY - for reading comprehension)
  if (projectData.value.translatedPhrases && Array.isArray(projectData.value.translatedPhrases)) {
    console.log('📝 STEP10: Building texts block (reading comprehension)')
    
    cleanedData.texts = projectData.value.translatedPhrases.map((textGroup, index) => {
      const textId = `text_${index + 1}`
      
      const textData = {
        textId: textId,
        title: textGroup.textContent || textGroup.textTitle || textGroup.title || `Text ${index + 1}`,
        text: textContents[textId] || `Full text content for ${textId}`
      }
      
      console.log(`✅ STEP10: Text ${index + 1}:`, {
        textId: textData.textId,
        title: textData.title,
        textLength: textData.text.length
      })
      
      return textData
    })
  }
  
  // BLOCK 3: Build phrases array (WITH semantic units, NO translations/distractors)
  if (projectData.value.translatedPhrases && Array.isArray(projectData.value.translatedPhrases)) {
    console.log('📝 STEP10: Building phrases block (translation challenges)')
    
    const allPhrases = []
    
    projectData.value.translatedPhrases.forEach((textGroup, textIndex) => {
      if (textGroup.phrases && Array.isArray(textGroup.phrases)) {
        textGroup.phrases.forEach((phrase, phraseIndex) => {
          console.log(`📋 STEP10: Processing phrase ${phrase.id}, originalText:`, phrase.originalText)
          
          const phraseData = {
            phraseId: phrase.id,
            originalFrench: phrase.originalText, // From step 5
            semanticUnits: [] // Will be populated below, NO translations here
          }
          
        // Find semantic units for this phrase (WITH translations)
        if (projectData.value.semanticUnits && Array.isArray(projectData.value.semanticUnits)) {
          projectData.value.semanticUnits.forEach((textGroup, textIndex) => {
            if (textGroup.phrases && Array.isArray(textGroup.phrases)) {
              const matchingPhrase = textGroup.phrases.find(p => p.phraseId === phrase.id)
              if (matchingPhrase && matchingPhrase.semanticUnits) {
                phraseData.semanticUnits = matchingPhrase.semanticUnits.map(unit => {
                  // Combine primary + alternatives into single translations array
                  const translations = []
                  
                  if (unit.primaryTranslation) {
                    translations.push(unit.primaryTranslation)
                  }
                  
                  if (unit.alternatives && Array.isArray(unit.alternatives)) {
                    translations.push(...unit.alternatives.filter(alt => alt && alt.trim()))
                  }
                  
                  return {
                    unitId: unit.id,
                    frenchText: unit.text,
                    translations: translations
                  }
                })
                console.log(`✅ STEP10: Added ${phraseData.semanticUnits.length} semantic units to phrase ${phrase.id} (with translations)`)
              }
            }
          })
        }
          
          allPhrases.push(phraseData)
        })
      }
    })
    
    cleanedData.phrases = allPhrases
    console.log(`✅ STEP10: Built phrases block with ${allPhrases.length} phrases (no translations)`)
  }
  
  // BLOCK 4: Build solutions array (translations + distractors linked by phraseId)
  if (projectData.value.translatedPhrases && Array.isArray(projectData.value.translatedPhrases)) {
    console.log('📝 STEP10: Building solutions block (answer validation)')
    
    const allSolutions = []
    
    projectData.value.translatedPhrases.forEach((textGroup, textIndex) => {
      if (textGroup.phrases && Array.isArray(textGroup.phrases)) {
        textGroup.phrases.forEach((phrase, phraseIndex) => {
          console.log(`🔑 STEP10: Creating solution for phrase ${phrase.id}`)
          
          const solutionData = {
            phraseId: phrase.id,
            primaryTranslation: phrase.primaryTranslation || phrase.translations?.primary || '',
            alternatives: phrase.translations?.alternatives || [],
            distractors: (phrase.distractors || []).map(d => d.text || d) // Clean list - just the text
          }
          
          console.log(`✅ STEP10: Solution for ${phrase.id}:`, {
            primary: solutionData.primaryTranslation,
            alternativesCount: solutionData.alternatives.length,
            distractorsCount: solutionData.distractors.length
          })
          
          allSolutions.push(solutionData)
        })
      }
    })
    
    cleanedData.solutions = allSolutions
    console.log(`✅ STEP10: Built solutions block with ${allSolutions.length} solutions`)
  }
  
  console.log('📊 STEP10: NEW 5-BLOCK Export structure summary:', {
    texts: cleanedData.texts.length,
    phrases: cleanedData.phrases.length,
    solutions: cleanedData.solutions.length,
    challengeUnits: cleanedData.unitsChallenge.length,
    originalVocabulary: cleanedData.originalVocabulary.length,
    projectTitle: cleanedData.projectMetadata.title
  })
  
  // Verify data integrity
  const phrasesWithFrench = cleanedData.phrases.filter(p => p.originalFrench).length
  const solutionsWithPrimary = cleanedData.solutions.filter(s => s.primaryTranslation).length
  console.log('📊 STEP10: Data integrity check:', {
    phrasesWithFrench: `${phrasesWithFrench}/${cleanedData.phrases.length}`,
    solutionsWithPrimary: `${solutionsWithPrimary}/${cleanedData.solutions.length}`,
    vocabularyWords: cleanedData.originalVocabulary.length
  })
  
  if (cleanedData.originalVocabulary.length === 0) {
    console.error('❌ STEP10: WARNING - originalVocabulary is empty!')
  }
  
  if (phrasesWithFrench === 0) {
    console.error('❌ STEP10: WARNING - No phrases have originalFrench!')
  }
  
  if (solutionsWithPrimary === 0) {
    console.error('❌ STEP10: WARNING - No solutions have primaryTranslation!')
  }
  
  console.log('✅ STEP10: NEW 5-BLOCK game-focused export complete')
  return cleanedData
}

// Show final review screen
const showFinalReviewScreen = () => {
  console.log('👁️ STEP10: Showing final review screen')
  console.log('📊 STEP10: Units for review:', selectedUnitsCount.value)
  showFinalReview.value = true
}

// Back to editing from review
const backToEditing = () => {
  console.log('↩️ STEP10: Going back to editing mode')
  showFinalReview.value = false
}

// Proceed with export from review screen
const proceedWithExport = async () => {
  console.log('🚀 STEP10: Proceeding with export from review screen')
  
  // Generate filename first to check if it exists
  const projectName = projectData.value.metadata?.projectName || 'unknown_project'
  const exportFileName = `${projectName}.json`
  
  try {
    // Check if file already exists
    const existingFiles = await window.electronAPI.listFinishedProjects?.() || { success: false }
    const fileExists = existingFiles.success && 
                      existingFiles.projects?.some(p => p.filename === exportFileName)
    
    if (fileExists) {
      console.log('⚠️ STEP10: File already exists, asking for confirmation')
      
      const result = await ElMessageBox.confirm(
        `A file named "${exportFileName}" already exists in the finished projects folder. Do you want to replace it?`,
        'File Already Exists',
        {
          confirmButtonText: 'Replace',
          cancelButtonText: 'Cancel',
          type: 'warning',
          center: true
        }
      )
      
      if (result !== 'confirm') {
        console.log('❌ STEP10: User cancelled file replacement')
        return
      }
      
      console.log('✅ STEP10: User confirmed file replacement')
    }
    
    // Proceed with export
    finishProject()
    
  } catch (error) {
    if (error === 'cancel') {
      console.log('❌ STEP10: User cancelled export due to existing file')
      return
    }
    
    // If listFinishedProjects is not available, just proceed with export
    console.log('⚠️ STEP10: Could not check existing files, proceeding with export')
    finishProject()
  }
}

// Finish project and export (fixed cloning issue)
const finishProject = async () => {
  try {
    console.log('🚀 STEP10: Starting project finish and export')
    isExporting.value = true
    loadingMessage.value = 'Validating export data...'
    
    // Validate export data
    const validation = validateExportData()
    
    if (validation.errors.length > 0) {
      throw new Error(`Export validation failed: ${validation.errors.join(', ')}`)
    }
    
    if (validation.warnings.length > 0) {
      console.warn('⚠️ STEP10: Export warnings:', validation.warnings)
      ElMessage.warning(`Export has warnings: ${validation.warnings.join(', ')}`)
    }
    
    // Clean project data
    loadingMessage.value = 'Cleaning project data...'
    const cleanedData = cleanProjectData(validation.selectedUnits)
    
    // Generate export filename
    const projectName = projectData.value.metadata?.projectName || 'unknown_project'
    const exportFileName = `${projectName}.json`
    exportedFileName.value = exportFileName
    
    console.log('📁 STEP10: Export filename:', exportFileName)
    
    // IMPORTANT: Convert to plain objects to avoid cloning issues
    loadingMessage.value = 'Preparing export data...'
    console.log('🔄 STEP10: Converting Vue reactive objects to plain objects')
    const plainCleanedData = JSON.parse(JSON.stringify(cleanedData))
    
    // Call export API
    loadingMessage.value = 'Exporting to finished projects...'
    console.log('💾 STEP10: Calling finishProject API')
    
    const exportResponse = await window.electronAPI.finishProject({
      filename: exportFileName,
      data: plainCleanedData
    })
    
    if (!exportResponse.success) {
      throw new Error(exportResponse.error || 'Export failed')
    }
    
    console.log('✅ STEP10: Project exported successfully to:', exportResponse.filePath)
    
    // Show completion
    exportCompleted.value = true
    showFinalReview.value = false
    ElMessage.success('Project exported successfully!')
    
  } catch (err) {
    console.error('❌ STEP10: Project finish failed:', err.message)
    console.error('❌ STEP10: Full error:', err)
    error.value = `Export failed: ${err.message}`
    ElMessage.error('Export failed: ' + err.message)
  } finally {
    isExporting.value = false
    loadingMessage.value = ''
  }
}

// Navigation functions
const goBack = () => {
  console.log('🧭 STEP10: Going back to Step 9')
  router.push('/step9')
}

const startNewProject = () => {
  console.log('🧭 STEP10: Starting new project - navigating to Step 1')
  router.push('/step1')
}

const viewExportedFile = async () => {
  try {
    console.log('👁️ STEP10: Opening exported file location')
    const response = await window.electronAPI.openFinishedProjectsFolder()
    if (!response.success) {
      console.warn('⚠️ STEP10: Could not open finished projects folder:', response.error)
      ElMessage.warning('Could not open finished projects folder')
    }
  } catch (err) {
    console.error('❌ STEP10: Error opening folder:', err)
    ElMessage.error('Error opening folder')
  }
}

// Lifecycle
onMounted(() => {
  console.log('✅ STEP10: Component mounted - starting data loading')
  loadProjectData()
})
</script>

<style scoped>
.step10-container {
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

.error-alert {
  margin: 20px 0;
}

.completion-section {
  margin: 30px 0;
}

.completion-stats {
  display: flex;
  gap: 10px;
  justify-content: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.completion-actions {
  display: flex;
  gap: 15px;
  justify-content: center;
}

.final-review-section {
  margin: 30px 0;
}

.review-header {
  text-align: center;
  margin-bottom: 30px;
}

.review-header h3 {
  color: #ffd700;
  margin-bottom: 10px;
}

.review-header p {
  color: #b0b0b0;
  font-size: 16px;
}

.final-units-list {
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid #404040;
  border-radius: 8px;
  padding: 20px;
  background-color: #1a1a1a;
}

.final-unit-item {
  display: flex;
  gap: 15px;
  padding: 12px 0;
  border-bottom: 1px solid #2a2a2a;
}

.final-unit-item:last-child {
  border-bottom: none;
}

.unit-number {
  background-color: #ffd700;
  color: #1a1a1a;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 14px;
  flex-shrink: 0;
}

.unit-content {
  flex: 1;
}

.unit-french {
  font-weight: bold;
  color: #4fc3f7;
  margin-bottom: 4px;
}

.unit-translation {
  color: #e5e5e5;
  margin-bottom: 4px;
}

.unit-alternatives {
  color: #b0b0b0;
  font-size: 14px;
  font-style: italic;
}

.review-actions {
  display: flex;
  justify-content: space-between;
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #404040;
}

.selection-stats {
  margin-bottom: 30px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-label {
  color: #b0b0b0;
  font-weight: 500;
}

.stat-value {
  color: #ffd700;
  font-weight: bold;
  font-size: 18px;
}

.vocabulary-selection h3 {
  color: #ffd700;
  margin-bottom: 10px;
}

.selection-instructions {
  color: #b0b0b0;
  margin-bottom: 20px;
  font-style: italic;
}

.units-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.unit-card {
  background-color: #2a2a2a;
  border: 1px solid #404040;
  border-radius: 8px;
  padding: 20px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 20px;
  transition: all 0.3s ease;
}

.unit-order {
  background-color: #ffd700;
  color: #1a1a1a;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 16px;
}

.unit-card > div:last-child {
  grid-column: 1 / -1;
}

.phrase-context {
  margin-bottom: 15px;
  grid-column: 1 / -1;
}

.phrase-context label {
  display: block;
  color: #4fc3f7;
  font-weight: 500;
  margin-bottom: 5px;
  font-size: 14px;
}

.original-phrase {
  background-color: #0f1419;
  padding: 10px 12px;
  border-radius: 6px;
  font-style: italic;
  color: #90a4ae;
  border: 1px solid #263238;
  font-size: 15px;
  line-height: 1.4;
}

.french-section, .primary-section, .alternatives-section {
  margin-bottom: 15px;
}

.french-section label, .primary-section label, .alternatives-section label {
  display: block;
  color: #ffd700;
  font-weight: 500;
  margin-bottom: 5px;
}

.french-text {
  background-color: #1a1a1a;
  padding: 8px 12px;
  border-radius: 4px;
  font-weight: bold;
  color: #4fc3f7;
  border: 1px solid #404040;
}

.alternative-item {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
}

.alternative-item .el-input {
  flex: 1;
}

.unit-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 15px;
  border-top: 1px solid #404040;
}

.unit-source-info {
  font-size: 12px;
  color: #b0b0b0;
}

.export-controls {
  margin-top: 40px;
}

.export-header h3 {
  color: #ffd700;
  margin-bottom: 5px;
}

.export-header p {
  color: #b0b0b0;
  margin-bottom: 20px;
}

.export-validation {
  margin-bottom: 20px;
}

.export-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* Dark theme overrides for Element Plus */
:deep(.el-card) {
  background-color: #2a2a2a;
  border-color: #404040;
}

:deep(.el-input__wrapper) {
  background-color: #1a1a1a;
  border-color: #404040;
}

:deep(.el-input__inner) {
  color: #e5e5e5;
}

:deep(.el-button) {
  border-color: #404040;
}

:deep(.el-button--primary) {
  background-color: #ffd700;
  border-color: #ffd700;
  color: #1a1a1a;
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
  border-color: #404040;
  color: #e5e5e5;
}

:deep(.el-tag--success) {
  background-color: #67c23a;
  border-color: #67c23a;
  color: #fff;
}

:deep(.el-tag--info) {
  background-color: #909399;
  border-color: #909399;
  color: #fff;
}

:deep(.el-tag--warning) {
  background-color: #e6a23c;
  border-color: #e6a23c;
  color: #fff;
}

:deep(.el-alert) {
  background-color: #2a2a2a;
  border-color: #404040;
}

:deep(.el-result) {
  background-color: transparent;
  color: #e5e5e5;
}

:deep(.el-result__title) {
  color: #ffd700;
}

:deep(.el-result__subtitle) {
  color: #b0b0b0;
}

:deep(.el-progress-bar__outer) {
  background-color: #404040;
}

:deep(.el-progress-bar__inner) {
  background-color: #ffd700;
}

:deep(.el-message-box) {
  background-color: #2a2a2a;
  border-color: #404040;
  color: #e5e5e5;
}

:deep(.el-overlay) {
  background-color: rgba(0, 0, 0, 0.7);
}
</style>