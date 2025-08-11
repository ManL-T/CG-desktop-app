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
      <h1 class="cg-step-title">Step 4: Text Revision</h1>
      <p class="cg-step-subtitle">Review and improve generated French texts with AI analysis and manual editing</p>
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
            <strong>Texts to Review:</strong> {{ workingTexts.length }} texts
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
            <strong>Revision Status:</strong> {{ hasRevisedTexts ? '✅ Previously revised - ready for editing' : '🆕 First time - AI analysis needed' }}
          </div>
          <div v-if="hasRevisedTexts" class="cache-info">
            <strong>Existing revisions:</strong> {{ revisedTexts.length }} texts already reviewed
          </div>
        </div>
      </div>

      <!-- AI Analysis Controls -->
      <div v-if="needsAIAnalysis && !isAnalyzing && currentAnalysis.length === 0" class="cg-panel" style="text-align: center; margin-bottom: 2rem;">
        <div class="cg-panel-header">
          <span class="cg-panel-icon">🤖</span>
          <h3 class="cg-panel-title">AI Text Analysis</h3>
        </div>
        <p style="margin-bottom: 1rem; color: var(--cg-text-secondary);">
          Run AI analysis to get improvement suggestions for each text
        </p>
        <div style="margin-bottom: 1rem;">
          <div class="analysis-info">
            <p><strong>Analysis Categories:</strong></p>
            <p>• Grammatical Correctness (verb conjugations, agreements)</p>
            <p>• Natural Flow and Coherence (logical progression, transitions)</p>
            <p>• Vocabulary Usage (context appropriateness, register)</p>
            <p>• Sentence Structure (variety, clarity, punctuation)</p>
            <p>• Learning Optimization (clarity, engagement, educational value)</p>
          </div>
        </div>
        <el-button 
          type="primary" 
          size="large"
          class="cg-btn-primary"
          @click="analyzeTexts"
          :disabled="!canStartAnalysis"
        >
          🤖 Analyze Texts with AI
        </el-button>
      </div>

      <!-- Analysis Progress -->
      <div v-if="isAnalyzing" class="cg-panel" style="text-align: center; margin-bottom: 2rem;">
        <div class="cg-panel-header">
          <span class="cg-panel-icon">⏳</span>
          <h3 class="cg-panel-title">AI Analysis in Progress</h3>
        </div>
        <div class="analysis-progress">
          <p>Analyzing text {{ currentAnalysisIndex + 1 }} of {{ generatedTexts.length }}</p>
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: analysisProgress + '%' }"></div>
          </div>
          <p style="margin-top: 1rem; color: var(--cg-text-secondary);">
            {{ currentAnalysisText }}
          </p>
        </div>
      </div>

      <!-- Text Revision Interface -->
      <div v-if="showEditingInterface" class="revision-container">
        <!-- Revision Summary -->
        <div class="cg-panel" style="margin-bottom: 2rem;">
          <div class="cg-panel-header">
            <span class="cg-panel-icon">📝</span>
            <h3 class="cg-panel-title">Text Revision Interface</h3>
            <div style="margin-left: auto; display: flex; gap: 1rem;">
              <el-button @click="resetAllTexts" size="small" v-if="hasRevisedTexts">
                🔄 Reset All to Original
              </el-button>
              <el-button @click="showDataPreview = !showDataPreview" size="small">
                {{ showDataPreview ? '🙈 Hide' : '👁️ Show' }} Data
              </el-button>
            </div>
          </div>
          
          <div class="revision-stats">
            <div class="stat-item">
              <span class="stat-label">Total Texts:</span>
              <span class="stat-value">{{ workingTexts.length }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Modified:</span>
              <span class="stat-value">{{ modifiedTextsCount }}</span>
            </div>
            <div class="stat-item" v-if="currentAnalysis.length > 0">
              <span class="stat-label">Average Quality:</span>
              <span class="stat-value">{{ averageQualityScore }}%</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Ready to Proceed:</span>
              <span class="stat-value">{{ canProceed ? '✅ Yes' : '⚠️ Save changes first' }}</span>
            </div>
          </div>
        </div>

        <!-- Individual Text Cards -->
        <div class="text-revision-grid">
          <div v-for="(text, index) in workingTexts" :key="text.id" class="text-revision-card">
            <!-- Text Header -->
            <div class="text-header">
              <h4 class="text-title">{{ text.title }}</h4>
              <div class="text-meta">
                <span class="text-format">{{ text.format }}</span>
                <span class="text-context">{{ text.contextType }}</span>
                <span v-if="isTextModified(text)" class="modified-badge">Modified</span>
              </div>
            </div>

            <!-- AI Analysis Results -->
            <div v-if="getAnalysisForText(text.id)" class="analysis-results">
              <div class="analysis-header">
                <span class="analysis-icon">🤖</span>
                <strong>AI Analysis Results</strong>
              </div>
              
              <div class="analysis-scores">
                <div class="score-item" v-for="(score, category) in getAnalysisForText(text.id).scores" :key="category">
                  <span class="score-label">{{ formatScoreCategory(category) }}:</span>
                  <span class="score-value" :class="getScoreClass(score)">{{ score }}%</span>
                </div>
                <div class="score-item overall">
                  <span class="score-label">Overall:</span>
                  <span class="score-value" :class="getScoreClass(getAnalysisForText(text.id).overallScore)">
                    {{ getAnalysisForText(text.id).overallScore }}%
                  </span>
                </div>
              </div>

              <!-- AI Suggestions -->
              <div v-if="getAnalysisForText(text.id).suggestions && getAnalysisForText(text.id).suggestions.length > 0" class="suggestions-section">
                <div class="suggestions-header">
                  <span class="suggestions-icon">💡</span>
                  <strong>Improvement Suggestions ({{ getAnalysisForText(text.id).suggestions.length }})</strong>
                </div>
                <div class="suggestions-list">
                  <div v-for="suggestion in getAnalysisForText(text.id).suggestions" :key="suggestion.lineIndex || suggestion.id" class="suggestion-item">
                    <div class="suggestion-header">
                      <span class="suggestion-type" :class="`type-${suggestion.type}`">{{ suggestion.type }}</span>
                      <span class="suggestion-severity" :class="`severity-${suggestion.severity}`">{{ suggestion.severity }}</span>
                    </div>
                    <div class="suggestion-content">
                      <p><strong>Issue:</strong> {{ suggestion.issue }}</p>
                      <p v-if="suggestion.current"><strong>Current:</strong> "{{ suggestion.current }}"</p>
                      <p v-if="suggestion.suggestion"><strong>Suggested:</strong> "{{ suggestion.suggestion }}"</p>
                      <p v-if="suggestion.reason"><strong>Reason:</strong> {{ suggestion.reason }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Text Editing Interface -->
            <div class="text-editing">
              <div class="editing-header">
                <span class="editing-icon">✏️</span>
                <strong>Edit Text ({{ getCurrentContent(text).length }} lines)</strong>
                <div class="editing-actions">
                  <el-button size="small" @click="resetTextToOriginal(text.id)" v-if="isTextModified(text)">
                    🔄 Reset to Original
                  </el-button>
                </div>
              </div>
              
              <div class="line-editing">
                <div v-for="(line, lineIndex) in getCurrentContent(text)" :key="lineIndex" class="editable-line">
                  <div class="line-number">{{ lineIndex + 1 }}</div>
                  <div class="line-content">
                    <input 
                      v-if="editingLine === `${text.id}-${lineIndex}`"
                      v-model="editingText"
                      @keyup.enter="saveLine(text.id, lineIndex)"
                      @keyup.escape="cancelEdit"
                      @blur="saveLine(text.id, lineIndex)"
                      class="line-input"
                      ref="lineInput"
                    >
                    <span 
                      v-else
                      @click="startEdit(text.id, lineIndex, line)"
                      class="line-text"
                      :class="{ 'modified-line': isLineModified(text, lineIndex) }"
                    >
                      {{ line }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Text Statistics -->
            <div class="text-stats">
              <div class="stat">
                <span class="stat-label">Lines:</span>
                <span class="stat-value">{{ getCurrentContent(text).length }}</span>
              </div>
              <div class="stat">
                <span class="stat-label">Words:</span>
                <span class="stat-value">{{ getCurrentContent(text).join(' ').split(' ').length }}</span>
              </div>
              <div class="stat">
                <span class="stat-label">Vocabulary:</span>
                <span class="stat-value">{{ (text.vocabularyUsed || []).length }}</span>
              </div>
            </div>

            <!-- NEW: Original Vocabulary Display (matching Step 3 style) -->
            <div class="text-vocabulary">
              <div class="vocab-header">
                <span class="vocab-icon">📝</span>
                <strong>Original Vocabulary Used ({{ getOriginalVocabularyForText(text).length }}):</strong>
              </div>
              <div class="vocab-used">
                <span 
                  v-for="word in getOriginalVocabularyForText(text)"
                  :key="word"
                  class="vocab-word"
                >
                  {{ word }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Save Changes Panel -->
        <div v-if="hasUnsavedChanges" class="cg-panel save-changes-panel">
          <div class="cg-panel-header">
            <span class="cg-panel-icon">💾</span>
            <h3 class="cg-panel-title">Unsaved Changes Detected</h3>
          </div>
          <div class="save-changes-content">
            <p>You have made changes to {{ modifiedTextsCount }} text(s). Save your changes to preserve the revisions.</p>
            <div class="save-actions">
              <el-button @click="discardChanges">
                🗑️ Discard Changes
              </el-button>
              <el-button type="primary" class="cg-btn-primary" @click="saveChanges" :loading="isSaving">
                💾 Save Changes
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <!-- Data Preview Panel -->
      <div v-if="showDataPreview" class="cg-panel" style="margin-top: 2rem;">
        <div class="cg-panel-header">
          <span class="cg-panel-icon">🔍</span>
          <h3 class="cg-panel-title">Text Revision Data Preview</h3>
        </div>
        <pre class="cg-data-preview">{{ JSON.stringify({ 
          revisedTexts: revisedTexts.slice(0, 1),
          hasRevisedTexts,
          needsAIAnalysis,
          analysisCount: currentAnalysis.length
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
            ← Go Back to Step 3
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
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { smartLoadProjectData, saveCurrentProject, hasDataChanged } from '@utils/fileUtils'

console.log('🎯 STEP4: Component initializing - Text Revision with AI Analysis + Manual Editing + Original Vocabulary Tracking')

// Step configuration
const stepNum = 4
const router = useRouter()
const route = useRoute()

// Loading states
const isLoading = ref(true)
const isAnalyzing = ref(false)
const isCompleting = ref(false)
const isSaving = ref(false)
const loadingMessage = ref('Loading project data...')
const showDataPreview = ref(false)
const error = ref(null)

// Smart Loading state
const needsAIAnalysis = ref(false)
const loadingDecision = ref(null)
const originalData = ref(null)

// Project data
const projectData = ref(null)
const generatedTexts = ref([])
const revisedTexts = ref([])

// AI Analysis state
const currentAnalysis = ref([])
const currentAnalysisIndex = ref(0)
const currentAnalysisText = ref('')

// Editing state
const editingLine = ref(null)
const editingText = ref('')
const hasUnsavedChanges = ref(false)
const workingTexts = ref([]) // The texts currently being worked on
const hasGeneratedTextsChanged = ref(false)


// Computed properties
const hasRevisedTexts = computed(() => {
  return revisedTexts.value && revisedTexts.value.length > 0
})

const showEditingInterface = computed(() => {
  return workingTexts.value.length > 0 && (!needsAIAnalysis.value || currentAnalysis.value.length > 0)
})

const canStartAnalysis = computed(() => {
  return generatedTexts.value.length > 0
})

const analysisProgress = computed(() => {
  if (!isAnalyzing.value || generatedTexts.value.length === 0) return 0
  return Math.round((currentAnalysisIndex.value / generatedTexts.value.length) * 100)
})

const modifiedTextsCount = computed(() => {
  return workingTexts.value.filter(text => isTextModified(text)).length
})

const averageQualityScore = computed(() => {
  if (currentAnalysis.value.length === 0) return 0
  const totalScore = currentAnalysis.value.reduce((sum, analysis) => sum + (analysis.overallScore || 0), 0)
  return Math.round(totalScore / currentAnalysis.value.length)
})

const canProceed = computed(() => {
  // Can proceed if we have working texts and no unsaved changes
  return workingTexts.value.length > 0 && !hasUnsavedChanges.value
})

// Smart Loading implementation
const loadProjectData = async () => {
  console.log('🧠 STEP4: Starting Smart Loading process')
  isLoading.value = true
  loadingMessage.value = 'Loading project data with Smart Loading...'
  error.value = null
  
  try {
    // Get any session data from router
    const sessionData = route.query.data ? JSON.parse(route.query.data) : null
    console.log('📊 STEP4: Session data from router:', !!sessionData)
    
    // Smart Loading comparison
    const smartResult = await smartLoadProjectData(sessionData)
    console.log('🧠 STEP4: Smart Loading result:', smartResult.loadingDecision)
    
    // Store Smart Loading results
    loadingDecision.value = smartResult.loadingDecision
    originalData.value = smartResult.projectData
    projectData.value = smartResult.projectData
    
    // Load generated texts from Step 3
    if (projectData.value?.generatedTexts) {
      generatedTexts.value = projectData.value.generatedTexts
      console.log('✅ STEP4: Generated texts loaded:', generatedTexts.value.length)
    } else {
      console.warn('⚠️ STEP4: No generated texts found')
      error.value = 'No generated texts found. Please complete Step 3 first.'
      return
    }
    
    // Load existing revised texts if available
// Load existing revised texts if available
    if (projectData.value?.revisedTexts) {
    revisedTexts.value = projectData.value.revisedTexts
    console.log('✅ STEP4: Revised texts loaded:', revisedTexts.value.length)
    
    // 🔥 KEY FIX: Compare generated texts with the source used for revised texts
    const revisedTextsSource = revisedTexts.value.map(text => text.originalContent || text.content || [])
    const currentGeneratedTexts = generatedTexts.value.map(text => text.content || [])
    
    // Use hasDataChanged to detect if generated texts are different
    const textsChanged = hasDataChanged(revisedTextsSource, currentGeneratedTexts, 'STEP4_CONTENT_COMPARISON')
    
    if (textsChanged) {
        console.log('🔄 STEP4: Generated texts have changed - new analysis needed')
        hasGeneratedTextsChanged.value = true
        needsAIAnalysis.value = true
        
        // Prepare working texts from new generated texts
        workingTexts.value = generatedTexts.value.map(text => ({
        ...text,
        originalTextId: text.id,
        originalContent: [...text.content],
        revisedContent: [...text.content],
        changes: [],
        revisedAt: null,
        revisedBy: null
        }))
        
        console.log('📝 STEP4: Prepared working texts from NEW generated texts')
    } else {
        console.log('💡 STEP4: Generated texts unchanged - using existing revised texts')
        hasGeneratedTextsChanged.value = false
        needsAIAnalysis.value = false
        workingTexts.value = [...revisedTexts.value]
    }
    
    } else {
    console.log('📝 STEP4: No existing revised texts - AI analysis needed')
    hasGeneratedTextsChanged.value = false
    needsAIAnalysis.value = true
    
    // Use generated texts as starting point
    workingTexts.value = generatedTexts.value.map(text => ({
        ...text,
        originalTextId: text.id,
        originalContent: [...text.content],
        revisedContent: [...text.content], // Start with copy of original
        changes: [],
        revisedAt: null,
        revisedBy: null
    }))
    }
    
    console.log('📊 STEP4: Working texts prepared:', workingTexts.value.length)
    
    if (smartResult.error) {
      error.value = smartResult.error
    }
    
  } catch (err) {
    console.error('❌ STEP4: Smart Loading failed:', err)
    error.value = `Failed to load project data: ${err.message}`
    ElMessage.error('Error loading project data')
  } finally {
    isLoading.value = false
  }
}

// MAIN AI ANALYSIS FUNCTION
const analyzeTexts = async () => {
  console.log('🤖 STEP4: Starting AI text analysis')
  
  if (!canStartAnalysis.value) {
    console.warn('⚠️ STEP4: Cannot start analysis - no texts available')
    ElMessage.warning('No texts available for analysis')
    return
  }
  
  isAnalyzing.value = true
  currentAnalysisIndex.value = 0
  currentAnalysis.value = []
  
  try {
    console.log('📝 STEP4: Loading analysis prompt...')
    
    // Load the revision prompt
    const promptResponse = await window.electronAPI.readPromptFile('step4_text_revision')
    
    if (!promptResponse.success) {
      console.error('❌ STEP4: Failed to load analysis prompt:', promptResponse.error)
      ElMessage.error('Failed to load text analysis prompt: ' + promptResponse.error)
      return
    }
    
    console.log('✅ STEP4: Analysis prompt loaded successfully')
    
    // Analyze each text individually
    for (let i = 0; i < generatedTexts.value.length; i++) {
      const text = generatedTexts.value[i]
      currentAnalysisIndex.value = i
      currentAnalysisText.value = `Analyzing "${text.title}"...`
      
      console.log(`🤖 STEP4: Analyzing text ${i + 1}/${generatedTexts.value.length}: ${text.title}`)
      
      // Prepare text for analysis
      const textForAnalysis = {
        title: text.title,
        content: text.content,
        format: text.format,
        vocabularyUsed: text.vocabularyUsed || [],
        difficulty: projectData.value.metadata?.difficulty || 'beginner'
      }
      
      // Replace prompt variables
      let processedPrompt = promptResponse.content
      processedPrompt = processedPrompt.replace(/\{\{TEXT_CONTENT\}\}/g, JSON.stringify(textForAnalysis))
      processedPrompt = processedPrompt.replace(/\{\{DIFFICULTY\}\}/g, textForAnalysis.difficulty)
      
      console.log(`📊 STEP4: Processed prompt length for text ${i + 1}:`, processedPrompt.length)
      
      // Call Claude API for analysis
      const requestData = {
        stepName: 'text_revision_analysis',
        prompt: processedPrompt,
        variables: {}
      }
      
      console.log(`🤖 STEP4: Sending analysis request for text ${i + 1}...`)
      const response = await window.electronAPI.callClaude(requestData)
      
      if (!response.success) {
        console.error(`❌ STEP4: Analysis failed for text ${i + 1}:`, response.error)
        ElMessage.error(`Analysis failed for "${text.title}": ${response.error}`)
        continue
      }
      
      // Parse analysis response
      try {
        console.log(`📊 STEP4: Parsing analysis response for text ${i + 1}...`)
        const analysisResult = JSON.parse(response.content)
        
        // Validate analysis structure
        if (!analysisResult.scores || typeof analysisResult.overallScore !== 'number') {
          throw new Error('Invalid analysis response structure')
        }
        
        // Store analysis result
        currentAnalysis.value.push({
          textId: text.id,
          ...analysisResult
        })
        
        console.log(`✅ STEP4: Analysis completed for text ${i + 1}, overall score:`, analysisResult.overallScore)
        
      } catch (parseError) {
        console.error(`❌ STEP4: Failed to parse analysis for text ${i + 1}:`, parseError.message)
        console.error('🔍 STEP4: Raw response preview:', response.content?.substring(0, 300) + '...')
        ElMessage.error(`Failed to parse analysis for "${text.title}"`)
      }
    }
    
    console.log('✅ STEP4: AI analysis completed for all texts')
    console.log('📊 STEP4: Analysis results:', {
        totalTexts: generatedTexts.value.length,
        successfulAnalyses: currentAnalysis.value.length,
        averageScore: averageQualityScore.value
    })
    // 🔥 NEW: CRITICAL FIX - Convert workingTexts to revisedTexts and mark as unsaved
  console.log('🔄 STEP4: ANALYSIS COMPLETE - Converting workingTexts to revisedTexts')
  console.log('📊 STEP4: workingTexts.value length before conversion:', workingTexts.value.length)
  
  if (workingTexts.value.length > 0) {
    // Convert workingTexts to revisedTexts
    revisedTexts.value = [...workingTexts.value]
    console.log('✅ STEP4: ANALYSIS COMPLETE - workingTexts converted to revisedTexts')
    console.log('📊 STEP4: revisedTexts.value length after conversion:', revisedTexts.value.length)
    
    // Mark as having unsaved changes to trigger save
    hasUnsavedChanges.value = true
    console.log('🔄 STEP4: ANALYSIS COMPLETE - Marked as having unsaved changes')
    
    // Auto-save the analyzed texts
    console.log('💾 STEP4: ANALYSIS COMPLETE - Auto-saving analyzed texts')
    try {
      await saveChanges()
      console.log('✅ STEP4: ANALYSIS COMPLETE - Auto-save successful')
    } catch (saveError) {
      console.error('❌ STEP4: ANALYSIS COMPLETE - Auto-save failed:', saveError)
      ElMessage.error('Failed to save analysis results: ' + saveError.message)
    }
  } else {
    console.error('❌ STEP4: ANALYSIS COMPLETE - workingTexts is empty, cannot convert')
  }
  
  if (currentAnalysis.value.length > 0) {
    ElMessage.success(`Analysis completed! Average quality score: ${averageQualityScore.value}%`)
  } else {
    ElMessage.warning('Analysis completed but no valid results obtained')
  }
    
    if (currentAnalysis.value.length > 0) {
      ElMessage.success(`AI analysis completed! Average quality score: ${averageQualityScore.value}%`)
    } else {
      ElMessage.warning('Analysis completed but no valid results obtained')
    }
    
  } catch (error) {
    console.error('❌ STEP4: AI analysis failed with exception:', error.message)
    console.error('❌ STEP4: Error stack:', error.stack)
    ElMessage.error('AI analysis failed: ' + error.message)
  } finally {
    isAnalyzing.value = false
    currentAnalysisText.value = ''
    console.log('🏁 STEP4: AI analysis process completed')
  }
}

// Helper functions for editing interface
const getCurrentContent = (text) => {
  return text.revisedContent || text.content || []
}

const isTextModified = (text) => {
  const original = text.originalContent || text.content || []
  const current = text.revisedContent || text.content || []
  return JSON.stringify(original) !== JSON.stringify(current)
}

const isLineModified = (text, lineIndex) => {
  const original = text.originalContent || text.content || []
  const current = text.revisedContent || text.content || []
  return original[lineIndex] !== current[lineIndex]
}

const getAnalysisForText = (textId) => {
  return currentAnalysis.value.find(analysis => analysis.textId === textId)
}

// NEW: Function to get original vocabulary for a text (matching Step 3 approach)
const getOriginalVocabularyForText = (text) => {
  console.log('📝 STEP4: Getting original vocabulary for text:', text.title)
  
  const textVocab = text.vocabularyUsed || []
  const originalWords = projectData.value?.vocabulary?.wordsToUse || []
  const originalWordTexts = originalWords.map(w => w.text)
  
  console.log('📝 STEP4: Text vocabulary:', textVocab.length, 'words')
  console.log('📝 STEP4: Original words available:', originalWordTexts.length, 'words')
  
  // Filter to only show words that are in the original vocabulary
  const matchedWords = textVocab.filter(word => originalWordTexts.includes(word))
  
  console.log('📝 STEP4: Matched original vocabulary:', matchedWords.length, 'words -', matchedWords)
  
  return matchedWords
}

const startEdit = async (textId, lineIndex, currentText) => {
  console.log('✏️ STEP4: Starting line edit:', { textId, lineIndex, currentText })
  
  editingLine.value = `${textId}-${lineIndex}`
  editingText.value = currentText
  
  // Focus input on next tick
  await nextTick()
  const inputs = document.querySelectorAll('.line-input')
  if (inputs.length > 0) {
    inputs[0].focus()
    inputs[0].select()
  }
}

const saveLine = (textId, lineIndex) => {
  console.log('💾 STEP4: Saving line edit:', { textId, lineIndex, newText: editingText.value })
  
  // Find the text in working texts
  const textIndex = workingTexts.value.findIndex(t => t.id === textId || t.originalTextId === textId)
  if (textIndex === -1) {
    console.error('❌ STEP4: Text not found for line save:', textId)
    return
  }
  
  const text = workingTexts.value[textIndex]
  const currentContent = [...getCurrentContent(text)]
  const originalText = currentContent[lineIndex]
  
  // Update the line
  currentContent[lineIndex] = editingText.value.trim()
  
  // Update the text object
  workingTexts.value[textIndex] = {
    ...text,
    revisedContent: currentContent,
    revisedAt: new Date().toISOString(),
    revisedBy: 'user_manual_edit'
  }
  
  // Track the change
  if (originalText !== editingText.value.trim()) {
    const existingChangeIndex = text.changes.findIndex(c => c.lineIndex === lineIndex)
    const change = {
      lineIndex,
      type: 'manual_edit',
      original: originalText,
      revised: editingText.value.trim(),
      changedAt: new Date().toISOString()
    }
    
    if (existingChangeIndex >= 0) {
      text.changes[existingChangeIndex] = change
    } else {
      text.changes.push(change)
    }
    
    hasUnsavedChanges.value = true
    console.log('📝 STEP4: Change tracked for line', lineIndex)
  }
  
  // Clear editing state
  editingLine.value = null
  editingText.value = ''
  
  console.log('✅ STEP4: Line save completed')
}

const cancelEdit = () => {
  console.log('❌ STEP4: Canceling line edit')
  editingLine.value = null
  editingText.value = ''
}

const resetTextToOriginal = (textId) => {
  console.log('🔄 STEP4: Resetting text to original:', textId)
  
  // Find the text
  const textIndex = workingTexts.value.findIndex(t => t.id === textId || t.originalTextId === textId)
  if (textIndex === -1) {
    console.error('❌ STEP4: Text not found for reset:', textId)
    return
  }
  
  const text = workingTexts.value[textIndex]
  const originalContent = text.originalContent || text.content || []
  
  // Reset to original
  workingTexts.value[textIndex] = {
    ...text,
    revisedContent: [...originalContent],
    changes: [],
    revisedAt: new Date().toISOString(),
    revisedBy: 'user_reset'
  }
  
  hasUnsavedChanges.value = true
  console.log('✅ STEP4: Text reset to original')
  ElMessage.info(`Text "${text.title}" reset to original version`)
}

const resetAllTexts = () => {
  console.log('🔄 STEP4: Resetting all texts to original')
  
  workingTexts.value = workingTexts.value.map(text => ({
    ...text,
    revisedContent: [...(text.originalContent || text.content || [])],
    changes: [],
    revisedAt: new Date().toISOString(),
    revisedBy: 'user_reset_all'
  }))
  
  hasUnsavedChanges.value = true
  console.log('✅ STEP4: All texts reset to original')
  ElMessage.info('All texts reset to original versions')
}

const saveChanges = async () => {
  console.log('💾 STEP4: ===========================================')
  console.log('💾 STEP4: SAVE OPERATION STARTING')
  console.log('💾 STEP4: ===========================================')
  
  if (!hasUnsavedChanges.value) {
    console.log('💡 STEP4: No unsaved changes to save')
    ElMessage.info('No changes to save')
    return
  }
  
  isSaving.value = true
  
  try {
    // 🔍 STEP 1: Validate workingTexts data BEFORE processing
    console.log('🔍 STEP4: VALIDATION - Checking workingTexts data')
    console.log('🔍 STEP4: workingTexts.value length:', workingTexts.value.length)
    console.log('🔍 STEP4: workingTexts.value structure:', JSON.stringify(workingTexts.value.slice(0, 1), null, 2))
    
    if (!workingTexts.value || workingTexts.value.length === 0) {
      throw new Error('No working texts to save - workingTexts is empty')
    }
    
    // 🔍 STEP 2: Load existing data to preserve other steps
    console.log('📖 STEP4: LOADING - Getting existing project data to preserve other steps')
    const existingData = await window.electronAPI.loadCurrentProject()
    
    let baseProjectData = {}
    if (existingData.success && existingData.data) {
      baseProjectData = existingData.data
      console.log('✅ STEP4: LOADING - Existing project data loaded successfully')
      console.log('📊 STEP4: LOADING - Existing data keys:', Object.keys(baseProjectData))
      console.log('📊 STEP4: LOADING - Existing vocabulary count:', baseProjectData.vocabulary?.wordsToUse?.length || 0)
      console.log('📊 STEP4: LOADING - Existing generatedTexts count:', baseProjectData.generatedTexts?.length || 0)
    } else {
      console.log('📝 STEP4: LOADING - No existing data found, using current project data')
      baseProjectData = JSON.parse(JSON.stringify(projectData.value))
    }
    
    // 🔍 STEP 3: Convert Vue reactive data to plain objects (CRITICAL)
    console.log('📊 STEP4: SERIALIZATION - Converting Vue reactive data to plain objects')
    console.log('📊 STEP4: SERIALIZATION - workingTexts.value before conversion:', typeof workingTexts.value)
    
    let revisedTextsData
    try {
      revisedTextsData = JSON.parse(JSON.stringify(workingTexts.value))
      console.log('✅ STEP4: SERIALIZATION - Vue reactive conversion successful')
      console.log('📊 STEP4: SERIALIZATION - revisedTextsData length:', revisedTextsData.length)
      console.log('📊 STEP4: SERIALIZATION - First revised text sample:', JSON.stringify(revisedTextsData[0], null, 2))
    } catch (serializationError) {
      console.error('❌ STEP4: SERIALIZATION - Vue reactive conversion failed:', serializationError)
      throw new Error('Failed to serialize workingTexts: ' + serializationError.message)
    }
    
    // 🔍 STEP 4: Calculate revision metrics
    console.log('📊 STEP4: METRICS - Calculating revision metrics')
    const totalChanges = revisedTextsData.reduce((sum, text) => sum + (text.changes?.length || 0), 0)
    const revisionMetrics = {
      totalTextsRevised: revisedTextsData.length,
      totalChanges: totalChanges,
      averageQualityScore: averageQualityScore.value || 0,
      revisedAt: new Date().toISOString()
    }
    console.log('📊 STEP4: METRICS - Calculated metrics:', revisionMetrics)
    
    // 🔍 STEP 5: Merge data preserving ALL existing fields (CRITICAL)
    console.log('📊 STEP4: MERGING - Creating updated project data structure')
    const updatedProjectData = {
      ...baseProjectData, // Preserve ALL existing data (vocabulary, generatedTexts, etc.)
      revisedTexts: revisedTextsData,
      revisionMetrics: revisionMetrics
    }
    
    // 🔍 STEP 6: Final validation before save
    console.log('🔍 STEP4: FINAL VALIDATION - Checking merged data structure')
    console.log('📊 STEP4: FINAL - Total data keys:', Object.keys(updatedProjectData))
    console.log('📊 STEP4: FINAL - Has vocabulary:', !!updatedProjectData.vocabulary)
    console.log('📊 STEP4: FINAL - Has generatedTexts:', !!updatedProjectData.generatedTexts)
    console.log('📊 STEP4: FINAL - Has revisedTexts:', !!updatedProjectData.revisedTexts)
    console.log('📊 STEP4: FINAL - revisedTexts count:', updatedProjectData.revisedTexts?.length || 0)
    console.log('📊 STEP4: FINAL - Data size (chars):', JSON.stringify(updatedProjectData).length)
    
    if (!updatedProjectData.revisedTexts || updatedProjectData.revisedTexts.length === 0) {
      throw new Error('CRITICAL: revisedTexts is missing or empty in final data structure')
    }
    
    // 🔍 STEP 7: Save to current.json
    console.log('💾 STEP4: SAVING - Calling electronAPI.saveCurrentProject')
    const saveResult = await window.electronAPI.saveCurrentProject(updatedProjectData)
    
    console.log('💾 STEP4: SAVING - Save operation completed')
    console.log('💾 STEP4: SAVING - Save result:', saveResult)
    
    if (saveResult.success) {
      console.log('✅ STEP4: SAVE SUCCESS - Text revisions saved successfully!')
      console.log('📁 STEP4: SAVE SUCCESS - File saved to:', saveResult.filePath)
      
      // Update our data references
      revisedTexts.value = [...revisedTextsData]
      hasUnsavedChanges.value = false
      
      console.log('📊 STEP4: SAVE SUCCESS - Updated local state')
      console.log('📊 STEP4: SAVE SUCCESS - revisedTexts.value length:', revisedTexts.value.length)
      
      ElMessage.success('Text revisions saved successfully!')
      
    } else {
      console.error('❌ STEP4: SAVE FAILED - electronAPI returned failure:', saveResult.error)
      ElMessage.error(`Save failed: ${saveResult.error}`)
    }
    
  } catch (err) {
    console.error('❌ STEP4: SAVE EXCEPTION - Save failed with exception:', err)
    console.error('❌ STEP4: SAVE EXCEPTION - Error message:', err.message)
    console.error('❌ STEP4: SAVE EXCEPTION - Error stack:', err.stack)
    ElMessage.error('Failed to save text revisions: ' + err.message)
  } finally {
    isSaving.value = false
    console.log('🏁 STEP4: SAVE COMPLETE - Save operation finished')
    console.log('💾 STEP4: ===========================================')
  }
}

const discardChanges = () => {
  console.log('🗑️ STEP4: Discarding unsaved changes')
  
  // Reset working texts to last saved state
  if (hasRevisedTexts.value) {
    workingTexts.value = [...revisedTexts.value]
  } else {
    // Reset to original generated texts
    workingTexts.value = generatedTexts.value.map(text => ({
      ...text,
      originalTextId: text.id,
      originalContent: [...text.content],
      revisedContent: [...text.content],
      changes: [],
      revisedAt: null,
      revisedBy: null
    }))
  }
  
  hasUnsavedChanges.value = false
  console.log('✅ STEP4: Changes discarded')
  ElMessage.info('Changes discarded')
}

// Utility functions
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

const formatScoreCategory = (category) => {
  const categories = {
    grammar: 'Grammar',
    flow: 'Flow',
    vocabulary: 'Vocabulary',
    cultural: 'Cultural',
    learning: 'Learning'
  }
  return categories[category] || category
}

const getScoreClass = (score) => {
  if (score >= 90) return 'score-excellent'
  if (score >= 80) return 'score-good'
  if (score >= 70) return 'score-fair'
  if (score >= 60) return 'score-poor'
  return 'score-bad'
}

const goBack = () => {
  console.log('🧭 STEP4: Going back to Step 3')
  
  if (hasUnsavedChanges.value) {
    ElMessage.warning('You have unsaved changes. Please save or discard them before navigating.')
    return
  }
  
  router.push('/step3')
}

const completeStep = async () => {
  console.log('🎯 STEP4: ===========================================')
  console.log('🎯 STEP4: COMPLETE STEP STARTING')
  console.log('🎯 STEP4: ===========================================')
  
  if (!canProceed.value) {
    console.warn('⚠️ STEP4: Cannot proceed - has unsaved changes')
    ElMessage.warning('Please save your changes before proceeding to the next step')
    return
  }
  
  isCompleting.value = true
  
  try {
    // 🔍 STEP 1: Ensure all changes are saved
    if (hasUnsavedChanges.value) {
      console.log('💾 STEP4: COMPLETE - Auto-saving unsaved changes before proceeding')
      await saveChanges()
    }
    
    // 🔍 STEP 2: Verify save was successful
    if (hasUnsavedChanges.value) {
      console.error('❌ STEP4: COMPLETE - Still has unsaved changes after save attempt')
      ElMessage.error('Failed to save changes. Please try saving manually.')
      return
    }
    
    // 🔍 STEP 3: Update completion metadata (CRITICAL - was missing!)
    console.log('🎯 STEP4: COMPLETE - Updating completion metadata')
    
    // Load current project data to preserve other steps
    const existingData = await window.electronAPI.loadCurrentProject()
    let baseProjectData = {}
    if (existingData.success && existingData.data) {
      baseProjectData = existingData.data
      console.log('✅ STEP4: COMPLETE - Loaded existing data for metadata update')
    }
    
    // Update completion metadata with proper dataCount
    const updatedProjectData = {
      ...baseProjectData,
      metadata: {
        ...baseProjectData.metadata,
        completedSteps: {
          ...baseProjectData.metadata?.completedSteps,
          4: {
            completed: true,
            completedAt: new Date().toISOString(),
            stepName: 'Text Revision',
            dataCount: revisedTexts.value.length, // FIXED: Use actual count
            totalChanges: revisedTexts.value.reduce((sum, text) => sum + (text.changes?.length || 0), 0),
            averageQualityScore: averageQualityScore.value || 0
          }
        },
        lastUpdated: new Date().toISOString()
      }
    }
    
    console.log('🎯 STEP4: COMPLETE - Metadata update structure:', {
      stepCompleted: 4,
      dataCount: updatedProjectData.metadata.completedSteps[4].dataCount,
      totalChanges: updatedProjectData.metadata.completedSteps[4].totalChanges
    })
    
    // Save the completion metadata
    const saveResult = await window.electronAPI.saveCurrentProject(updatedProjectData)
    
    if (!saveResult.success) {
      console.error('❌ STEP4: COMPLETE - Failed to save completion metadata:', saveResult.error)
      ElMessage.error('Failed to save step completion. Please try again.')
      return
    }
    
    console.log('✅ STEP4: COMPLETE - Step marked as complete in metadata')
    console.log('✅ STEP4: COMPLETE - All changes saved, proceeding to next step')
    ElMessage.success('Step 4 completed! Text revisions finalized.')
    
    // 🔍 STEP 4: Navigate to next step
    setTimeout(() => {
      console.log('🧭 STEP4: COMPLETE - Attempting navigation to Step 5')
      
      try {
        router.push('/step5')
        console.log('✅ STEP4: COMPLETE - Navigation to Step 5 successful')
      } catch (routeError) {
        console.warn('⚠️ STEP4: COMPLETE - Step 5 route not found - showing info message')
        ElMessage.info('Step 5: Phrase Extraction - Coming soon! Route not implemented yet.')
      }
    }, 1500)
    
  } catch (err) {
    console.error('❌ STEP4: COMPLETE - Step completion failed:', err)
    console.error('❌ STEP4: COMPLETE - Error details:', err.message)
    ElMessage.error('Error completing step: ' + err.message)
  } finally {
    isCompleting.value = false
    console.log('🏁 STEP4: COMPLETE - Complete step operation finished')
    console.log('🎯 STEP4: ===========================================')
  }
}

const verifySavedData = async () => {
  console.log('🔍 STEP4: VERIFY - Checking if data was actually saved to file')
  
  try {
    const savedData = await window.electronAPI.loadCurrentProject()
    
    if (savedData.success && savedData.data) {
      console.log('✅ STEP4: VERIFY - File data loaded successfully')
      console.log('📊 STEP4: VERIFY - Has revisedTexts:', !!savedData.data.revisedTexts)
      console.log('📊 STEP4: VERIFY - revisedTexts count:', savedData.data.revisedTexts?.length || 0)
      console.log('📊 STEP4: VERIFY - Step 4 completion status:', savedData.data.metadata?.completedSteps?.[4] || 'not found')
      
      if (!savedData.data.revisedTexts) {
        console.error('❌ STEP4: VERIFY - CRITICAL: revisedTexts missing from saved file!')
        return false
      }
      
      return true
    } else {
      console.error('❌ STEP4: VERIFY - Failed to load saved data:', savedData.error)
      return false
    }
  } catch (error) {
    console.error('❌ STEP4: VERIFY - Exception while verifying:', error)
    return false
  }
}

console.log('🔧 STEP4: Debug and fix code loaded - ready for implementation')

// Lifecycle
onMounted(() => {
  console.log('✅ STEP4: Component mounted - starting Smart Loading')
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

.analysis-info {
  background: var(--cg-bg-secondary);
  padding: 1rem;
  border-radius: 8px;
  text-align: left;
  max-width: 500px;
  margin: 0 auto;
}

.analysis-info p {
  margin: 0.5rem 0;
  color: var(--cg-text-secondary);
}

.analysis-info p:first-child {
  color: var(--cg-gold);
  font-weight: 600;
  margin-bottom: 1rem;
}

.analysis-progress {
  max-width: 400px;
  margin: 0 auto;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: var(--cg-bg-secondary);
  border-radius: 4px;
  overflow: hidden;
  margin: 1rem 0;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--cg-gold), var(--cg-gold-light));
  border-radius: 4px;
  transition: width 0.3s ease;
}

.revision-container {
  margin-top: 2rem;
}

.revision-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 1rem;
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

.text-revision-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
}

.text-revision-card {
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
  align-items: center;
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

.modified-badge {
  background: #f59e0b;
  color: white;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: var(--cg-text-xs);
  font-weight: 500;
}

.analysis-results {
  margin: 1rem 0;
  padding: 1rem;
  background: var(--cg-bg-secondary);
  border-radius: 8px;
  border-left: 3px solid var(--cg-gold);
}

.analysis-header, .suggestions-header, .editing-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  color: var(--cg-gold);
  font-weight: 600;
}

.analysis-scores {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.score-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem;
  background: var(--cg-bg-black);
  border-radius: 4px;
}

.score-item.overall {
  grid-column: 1 / -1;
  background: var(--cg-bg-tertiary);
  border: 1px solid var(--cg-gold);
}

.score-label {
  color: var(--cg-text-secondary);
  font-size: var(--cg-text-sm);
}

.score-value {
  font-weight: 600;
  font-size: var(--cg-text-sm);
}

.score-excellent { color: #10b981; }
.score-good { color: var(--cg-gold); }
.score-fair { color: #f59e0b; }
.score-poor { color: #f97316; }
.score-bad { color: #ef4444; }

.suggestions-section {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--cg-border-light);
}

.suggestions-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.suggestion-item {
  background: var(--cg-bg-black);
  padding: 1rem;
  border-radius: 4px;
  border-left: 3px solid #f59e0b;
}

.suggestion-header {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.suggestion-type, .suggestion-severity {
  padding: 0.125rem 0.5rem;
  border-radius: 12px;
  font-size: var(--cg-text-xs);
  font-weight: 500;
  text-transform: uppercase;
}

.type-grammar { background: #3b82f6; color: white; }
.type-flow { background: #10b981; color: white; }
.type-vocabulary { background: #8b5cf6; color: white; }
.type-structure { background: #f59e0b; color: white; }
.type-learning { background: #ec4899; color: white; }

.severity-minor { background: #10b981; color: white; }
.severity-moderate { background: #f59e0b; color: white; }
.severity-major { background: #ef4444; color: white; }

.suggestion-content p {
  margin: 0.25rem 0;
  color: var(--cg-text-secondary);
  font-size: var(--cg-text-sm);
}

.suggestion-content strong {
  color: var(--cg-text-primary);
}

.text-editing {
  margin: 1rem 0;
  padding: 1rem;
  background: var(--cg-bg-secondary);
  border-radius: 8px;
}

.editing-header {
  justify-content: space-between;
  margin-bottom: 1rem;
}

.editing-actions {
  margin-left: auto;
}

.line-editing {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.editable-line {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.line-number {
  width: 30px;
  text-align: right;
  color: var(--cg-text-muted);
  font-family: var(--cg-font-mono);
  font-size: var(--cg-text-sm);
  flex-shrink: 0;
}

.line-content {
  flex: 1;
}

.line-input {
  width: 100%;
  padding: 0.5rem;
  background: var(--cg-bg-black);
  border: 1px solid var(--cg-gold);
  border-radius: 4px;
  color: var(--cg-text-primary);
  font-family: var(--cg-font-family);
  font-size: var(--cg-text-sm);
}

.line-input:focus {
  outline: none;
  box-shadow: 0 0 0 2px rgba(218, 165, 32, 0.2);
}

.line-text {
  display: block;
  padding: 0.5rem;
  cursor: pointer;
  border-radius: 4px;
  border: 1px solid transparent;
  transition: all 0.2s ease;
  color: var(--cg-text-primary);
  line-height: 1.5;
}

.line-text:hover {
  background: var(--cg-bg-black);
  border-color: var(--cg-border-light);
}

.line-text.modified-line {
  background: rgba(245, 158, 11, 0.1);
  border-color: #f59e0b;
}

.text-stats {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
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

/* NEW: Original Vocabulary Display (matching Step 3 exactly) */
.text-vocabulary {
  margin: 1rem 0;
  padding: 1rem;
  background: var(--cg-bg-secondary);
  border-radius: 8px;
  border-left: 3px solid var(--cg-gold);
}

.vocab-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
  color: var(--cg-gold);
  font-weight: 600;
  font-size: var(--cg-text-sm);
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

.save-changes-panel {
  margin-top: 2rem;
  border: 2px solid var(--cg-gold);
  background: rgba(218, 165, 32, 0.1);
}

.save-changes-content {
  text-align: center;
}

.save-changes-content p {
  margin-bottom: 1rem;
  color: var(--cg-text-primary);
}

.save-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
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

@media (max-width: 1024px) {
  .analysis-scores {
    grid-template-columns: 1fr;
  }
  
  .revision-stats {
    flex-direction: column;
  }
  
  .text-stats {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .cg-summary-content {
    grid-template-columns: 1fr;
  }
  
  .save-actions {
    flex-direction: column;
  }
}

@media (max-width: 768px) {
  .text-meta {
    flex-direction: column;
    gap: 0.5rem;
    align-items: flex-start;
  }
  
  .editable-line {
    flex-direction: column;
    align-items: stretch;
    gap: 0.5rem;
  }
  
  .line-number {
    width: auto;
    text-align: left;
  }
}
</style>