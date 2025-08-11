<template>
  <div class="cg-container">
    <!-- Progress Indicator -->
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
      <h1 class="cg-step-title">Step 1: Project Setup</h1>
      <p class="cg-step-subtitle">Create your French learning content project</p>
    </div>

    <!-- Main Content -->
    <div class="cg-main-content">
      <!-- Two Column Layout -->
      <div class="cg-two-column">
        <!-- Left Column: Project Settings -->
        <div class="cg-panel">
          <div class="cg-panel-header">
            <span class="cg-panel-icon">⚙️</span>
            <h3 class="cg-panel-title">Project Settings</h3>
          </div>

          <div class="cg-form-group">
            <label class="cg-form-label required">Project Name</label>
            <el-input 
              v-model="formData.projectName"
              placeholder="example_french_song_beginner"
              class="cg-input-dark"
              @input="handleProjectNameChange"
            />
            <div class="cg-form-help">This will be your JSON filename (lowercase, underscores only)</div>
          </div>

          <div class="cg-form-group">
            <label class="cg-form-label required">Song Title</label>
            <el-input 
              v-model="formData.songTitle"
              placeholder="Example French Song"
              class="cg-input-dark"
            />
          </div>

          <div class="cg-form-group">
            <label class="cg-form-label required">Artist</label>
            <el-input 
              v-model="formData.artist"
              placeholder="Artist Name"
              class="cg-input-dark"
            />
          </div>

          <div class="cg-form-group">
            <label class="cg-form-label">Year</label>
            <el-input 
              v-model="formData.year"
              placeholder="2024"
              type="number"
              class="cg-input-dark"
            />
          </div>

          <div class="cg-form-group">
            <label class="cg-form-label required">Difficulty Level</label>
            <el-select 
              v-model="formData.difficulty"
              placeholder="Select difficulty"
              class="cg-select-dark"
              style="width: 100%"
            >
              <el-option label="Beginner" value="beginner" />
              <el-option label="Intermediate" value="intermediate" />
              <el-option label="Advanced" value="advanced" />
            </el-select>
          </div>

          <div class="cg-form-group">
            <label class="cg-form-label">Lyrics Source URL</label>
            <el-input 
              v-model="formData.lyricsUrl"
              placeholder="https://example.com/lyrics"
              class="cg-input-dark"
            />
            <div class="cg-form-help">Optional: URL where you found the lyrics</div>
          </div>

          <!-- Action Buttons -->
          <div class="cg-form-actions">
            <el-button @click="clearForm" class="cg-btn-secondary">
              Clear Form
            </el-button>
            <el-button @click="showDataPreview = !showDataPreview" class="cg-btn-outline">
              {{ showDataPreview ? 'Hide' : 'Show' }} Data Preview
            </el-button>
          </div>
        </div>

        <!-- Right Column: Lyrics Input -->
        <div class="cg-panel">
          <div class="cg-panel-header">
            <span class="cg-panel-icon">🎵</span>
            <h3 class="cg-panel-title">French Lyrics</h3>
          </div>

          <div class="cg-form-group">
            <label class="cg-form-label required">Song Lyrics in French</label>
            <el-input
              v-model="formData.lyrics"
              type="textarea"
              :rows="12"
              placeholder="Paste your French song lyrics here..."
              class="cg-textarea-dark"
            />
            <div class="cg-form-help">
              {{ formData.lyrics.length > 0 ? `${lyricsWordCount} words, ${lyricsLineCount} lines` : 'Minimum 50 words required' }}
              {{ formData.lyrics.length > 0 && lyricsWordCount < 50 ? ' (minimum 50 words needed)' : '' }}
            </div>
          </div>
        </div>
      </div>

      <!-- Data Preview Panel -->
      <div v-if="showDataPreview" class="cg-panel" style="margin-top: 2rem;">
        <div class="cg-panel-header">
          <span class="cg-panel-icon">🔍</span>
          <h3 class="cg-panel-title">Project Data Preview</h3>
        </div>
        <pre style="background: #000; color: #0f0; padding: 1rem; border-radius: 4px; overflow-x: auto; font-size: 0.85rem; line-height: 1.4;">{{ JSON.stringify(currentProjectData, null, 2) }}</pre>
      </div>

      <!-- Project Summary -->
      <div class="cg-project-summary">
        <div class="cg-panel-header">
          <span class="cg-panel-icon">📊</span>
          <h3 class="cg-panel-title">Project Summary</h3>
        </div>
        
        <div class="cg-summary-content">
          <div class="cg-summary-item">
            <strong>Project:</strong> {{ formData.projectName || 'Not set' }}
          </div>
          <div class="cg-summary-item">
            <strong>Song:</strong> {{ formData.songTitle ? `${formData.songTitle} - ${formData.artist}` : 'Not set' }}
          </div>
          <div class="cg-summary-item">
            <strong>Level:</strong> {{ formData.difficulty || 'Not set' }}
          </div>
          <div class="cg-summary-item">
            <strong>Content:</strong> {{ lyricsWordCount }} words, {{ lyricsLineCount }} lines
          </div>
          <div class="cg-summary-item">
            <strong>Status:</strong> {{ isFormValid ? '✅ Ready to proceed' : '⚠️ Missing required fields' }}
          </div>
          <div class="cg-summary-item" v-if="formData.lyricsUrl">
            <strong>Source:</strong> <a :href="formData.lyricsUrl" target="_blank" style="color: var(--cg-gold);">{{ formData.lyricsUrl }}</a>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Navigation -->
    <div class="cg-bottom-nav">
      <div class="cg-nav-left">
        <el-button @click="goBack" :disabled="stepNum === 1">← Précédent</el-button>
      </div>
      <div class="cg-nav-center">
        <span class="cg-step-indicator">Étape {{ stepNum }} sur 10</span>
      </div>
      <div class="cg-nav-right">
        <el-button 
          type="primary" 
          class="cg-btn-primary"
          @click="completeStep"
          :disabled="!isFormValid"
          :loading="isCompleting"
        >
          Suivant →
        </el-button>
      </div>
    </div>

    <!-- Project Clear Confirmation Dialog -->
    <el-dialog
      v-model="showProjectClearWarning"
      title="⚠️ New Project Detected"
      width="500px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :show-close="false"
    >
      <div class="project-clear-warning">
        <div class="warning-icon">🗑️</div>
        <div class="warning-content">
          <h3>Clear existing project data?</h3>
          <p>
            You're changing from project <strong>"{{ oldProjectName }}"</strong> 
            to <strong>"{{ formData.projectName }}"</strong>.
          </p>
          <p>
            This will <strong>permanently delete</strong> all data from the previous project including:
          </p>
          <ul>
            <li>✗ Extracted vocabulary (Step 2)</li>
            <li>✗ Generated texts (Step 3)</li>
            <li>✗ Revised texts (Step 4)</li>
            <li>✗ Extracted phrases (Step 5)</li>
            <li>✗ All subsequent work (Steps 6-10)</li>
          </ul>
          <p><strong>This action cannot be undone!</strong></p>
        </div>
      </div>
      
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancelProjectClear" size="large">
            ← Keep "{{ oldProjectName }}"
          </el-button>
          <el-button 
            type="danger" 
            @click="confirmProjectClear" 
            size="large"
          >
            🗑️ Clear & Start "{{ formData.projectName }}"
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { smartLoadProjectData, saveCurrentProject, hasDataChanged, validateProjectData, loadCurrentProject } from '@utils/fileUtils'

console.log('🎯 STEP1: Component initializing with PROJECT CLEARING LOGIC')

// Step configuration
const stepNum = 1
const router = useRouter()
const isCompleting = ref(false)
const showDataPreview = ref(false)

// Smart Loading state
const originalData = ref(null)

// Project clearing state
const isNewProject = ref(false)
const oldProjectName = ref('')
const showProjectClearWarning = ref(false)

// Form data - Following French→English direction
const formData = ref({
  projectName: '',
  songTitle: '',
  artist: '',
  year: '',
  difficulty: '',
  lyricsUrl: '',
  lyrics: ''
})

// Computed properties
const currentProjectData = computed(() => ({
  metadata: {
    projectName: formData.value.projectName,
    songTitle: formData.value.songTitle,
    artist: formData.value.artist,
    year: parseInt(formData.value.year) || null,
    difficulty: formData.value.difficulty,
    lyricsUrl: formData.value.lyricsUrl || null,
    lastUpdated: new Date().toISOString()
  },
  lyrics: formData.value.lyrics
}))

const lyricsWordCount = computed(() => {
  if (!formData.value.lyrics) return 0
  return formData.value.lyrics.trim().split(/\s+/).filter(word => word.length > 0).length
})

const lyricsLineCount = computed(() => {
  if (!formData.value.lyrics) return 0
  return formData.value.lyrics.trim().split('\n').filter(line => line.trim().length > 0).length
})

const isFormValid = computed(() => {
  const valid = formData.value.projectName && 
         formData.value.songTitle && 
         formData.value.artist && 
         formData.value.difficulty && 
         formData.value.lyrics &&
         formData.value.lyrics.length >= 50 &&
         /^[a-z0-9_]+$/.test(formData.value.projectName)
  
  console.log('🔍 STEP1: Form validation check:', {
    projectName: !!formData.value.projectName,
    songTitle: !!formData.value.songTitle,
    artist: !!formData.value.artist,
    difficulty: !!formData.value.difficulty,
    lyrics: formData.value.lyrics.length >= 50,
    projectNameFormat: /^[a-z0-9_]+$/.test(formData.value.projectName),
    overall: valid
  })
  
  return valid
})

// Smart Loading implementation
const loadProjectData = async () => {
  console.log('🧠 STEP1: Starting Smart Loading process')
  
  try {
    // No session data on initial load
    const smartResult = await smartLoadProjectData(null)
    console.log('🧠 STEP1: Smart Loading result:', smartResult.loadingDecision)
    
    // Store original data for comparison
    originalData.value = smartResult.projectData
    
    // Pre-populate form if data exists
    if (smartResult.projectData) {
      console.log('✅ STEP1: Pre-populating form from current.json')
      const data = smartResult.projectData
      
      formData.value = {
        projectName: data.metadata?.projectName || '',
        songTitle: data.metadata?.songTitle || '',
        artist: data.metadata?.artist || '',
        year: data.metadata?.year?.toString() || '',
        difficulty: data.metadata?.difficulty || '',
        lyricsUrl: data.metadata?.lyricsUrl || '',
        lyrics: data.lyrics || ''
      }
      
      console.log('📊 STEP1: Form populated with existing data:', {
        projectName: formData.value.projectName,
        songTitle: formData.value.songTitle,
        hasLyrics: !!formData.value.lyrics
      })
    } else {
      console.log('📝 STEP1: No existing data - form remains empty')
    }
    
  } catch (error) {
    console.error('❌ STEP1: Smart Loading failed:', error)
    ElMessage.error('Error loading project data: ' + error.message)
  }
}

// PROJECT CLEARING FUNCTIONS

// Simple handleProjectNameChange function (just formatting)
const handleProjectNameChange = () => {
  console.log('👤 STEP1: Project name changed to:', formData.value.projectName)
  
  // Auto-format project name only
  formData.value.projectName = formData.value.projectName
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_]/g, '')
}

// Check if project name change requires clearing old data
const checkForProjectChange = async () => {
  console.log('🔍 STEP1: Checking for project change...')
  
  try {
    // Load existing project data
    const currentFileData = await loadCurrentProject()
    
    if (currentFileData.success && currentFileData.data?.metadata?.projectName) {
      const existingProjectName = currentFileData.data.metadata.projectName
      const newProjectName = formData.value.projectName
      
      console.log('📊 STEP1: Project comparison:', {
        existing: existingProjectName,
        new: newProjectName,
        isDifferent: existingProjectName !== newProjectName
      })
      
      if (existingProjectName !== newProjectName && newProjectName.length > 0) {
        console.log('🆕 STEP1: NEW PROJECT DETECTED!')
        console.log(`🔄 STEP1: Changing from "${existingProjectName}" to "${newProjectName}"`)
        
        // Store old project name for confirmation dialog
        oldProjectName.value = existingProjectName
        isNewProject.value = true
        showProjectClearWarning.value = true
        
        console.log('⚠️ STEP1: Will show project clear confirmation dialog')
      } else {
        console.log('🔄 STEP1: Same project or empty name - no clearing needed')
        isNewProject.value = false
        showProjectClearWarning.value = false
      }
    } else {
      console.log('📭 STEP1: No existing project found - first project setup')
      isNewProject.value = false
      showProjectClearWarning.value = false
    }
  } catch (error) {
    console.error('❌ STEP1: Error checking for project change:', error)
  }
}

// Clear old project data
const clearOldProjectData = async () => {
  console.log('🗑️ STEP1: Clearing old project data...')
  
  try {
    // Create minimal new project structure
    const newProjectData = {
      metadata: {
        projectName: formData.value.projectName,
        songTitle: formData.value.songTitle || '',
        artist: formData.value.artist || '',
        year: formData.value.year ? parseInt(formData.value.year) : null,
        difficulty: formData.value.difficulty || '',
        lyricsUrl: formData.value.lyricsUrl || null,
        version: '1.0.0',
        createdAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString()
      },
      lyrics: formData.value.lyrics || ''
      // NO vocabulary, generatedTexts, revisedTexts, extractedPhrases, etc.
    }
    
    console.log('💾 STEP1: Saving clean project data')
    const saveResult = await saveCurrentProject(newProjectData)
    
    if (saveResult.success) {
      console.log('✅ STEP1: Old project data cleared successfully')
      console.log(`🆕 STEP1: Started fresh project: "${formData.value.projectName}"`)
      
      // Update original data reference
      originalData.value = newProjectData
      
      ElMessage.success(`Cleared "${oldProjectName.value}" and started "${formData.value.projectName}"`)
    } else {
      console.error('❌ STEP1: Failed to clear old project data:', saveResult.error)
      ElMessage.error('Failed to clear old project data')
    }
  } catch (error) {
    console.error('❌ STEP1: Error clearing project data:', error)
    ElMessage.error('Error clearing project data: ' + error.message)
  }
}

// Handle project clear confirmation
const confirmProjectClear = async () => {
  console.log('✅ STEP1: User confirmed project clearing')
  showProjectClearWarning.value = false
  
  await clearOldProjectData()
  
  isNewProject.value = false
  oldProjectName.value = ''
}

// Cancel project clear (revert name)
const cancelProjectClear = () => {
  console.log('❌ STEP1: User cancelled project clearing - reverting name')
  
  // Revert to old project name
  formData.value.projectName = oldProjectName.value
  
  showProjectClearWarning.value = false
  isNewProject.value = false
  oldProjectName.value = ''
  
  ElMessage.info('Project name reverted - continuing with existing project')
}

// STANDARD FUNCTIONS

const clearForm = () => {
  console.log('👤 STEP1: Clearing form data')
  
  formData.value = {
    projectName: '',
    songTitle: '',
    artist: '',
    year: '',
    difficulty: '',
    lyricsUrl: '',
    lyrics: ''
  }
  
  showDataPreview.value = false
  ElMessage.info('Form cleared')
}

const goBack = () => {
  console.log('🧭 STEP1: Go back clicked (disabled for step 1)')
}

// Enhanced completeStep function with project change check
const completeStep = async () => {
  console.log('🎯 STEP1: Complete step request')
  
  if (!isFormValid.value) {
    console.warn('⚠️ STEP1: Form invalid, cannot save')
    ElMessage.warning('Please fill in all required fields correctly')
    return
  }
  
  // FIRST: Check for project name change when user clicks "Suivant"
  console.log('🔍 STEP1: Checking for project change before proceeding...')
  await checkForProjectChange()
  
  // If dialog is showing, stop here until user decides
  if (showProjectClearWarning.value) {
    console.log('⚠️ STEP1: Project change dialog shown - waiting for user decision')
    return // Wait for user confirmation
  }
  
  isCompleting.value = true
  
  try {
    let projectDataToSave
    
    if (isNewProject.value) {
      // For new project: use clean data (already saved in clearOldProjectData)
      console.log('🆕 STEP1: Proceeding with new project - using clean data')
      projectDataToSave = originalData.value
    } else {
      // For existing project: preserve other steps' data
      console.log('🔄 STEP1: Updating existing project - preserving other steps')
      
      const currentFileData = await loadCurrentProject()
      let baseProjectData = {}
      
      if (currentFileData.success && currentFileData.data) {
        baseProjectData = currentFileData.data
        console.log('✅ STEP1: Preserving existing data from other steps')
      }
      
      projectDataToSave = {
        ...baseProjectData,
        metadata: {
          ...baseProjectData.metadata,
          projectName: formData.value.projectName,
          songTitle: formData.value.songTitle,
          artist: formData.value.artist,
          year: formData.value.year ? parseInt(formData.value.year) : null,
          difficulty: formData.value.difficulty,
          lyricsUrl: formData.value.lyricsUrl || null,
          lastUpdated: new Date().toISOString(),
          createdAt: baseProjectData.metadata?.createdAt || new Date().toISOString()
        },
        lyrics: formData.value.lyrics
      }
    }
    
    // Check if data has changed
    const dataChanged = hasDataChanged(originalData.value, projectDataToSave, 'STEP1')
    
    if (!dataChanged) {
      console.log('💡 STEP1: No changes detected - skipping save')
      ElMessage.info('No changes to save - proceeding to next step')
    } else {
      console.log('💾 STEP1: Saving project data')
      const saveResult = await saveCurrentProject(projectDataToSave)
      
      if (saveResult.success) {
        console.log('✅ STEP1: Project saved successfully')
        ElMessage.success('Step 1 completed! Project saved successfully.')
      } else {
        console.error('❌ STEP1: Save failed:', saveResult.error)
        ElMessage.error(`Save failed: ${saveResult.error}`)
        return
      }
    }
    
    // Navigate to Step 2
    setTimeout(() => {
      console.log('🧭 STEP1: Navigating to Step 2')
      router.push('/step2')
    }, 1500)
    
  } catch (error) {
    console.error('❌ STEP1: Step completion failed:', error)
    ElMessage.error('Error completing step: ' + error.message)
  } finally {
    isCompleting.value = false
  }
}

// Lifecycle
onMounted(() => {
  console.log('✅ STEP1: Component mounted - starting Smart Loading')
  loadProjectData()
})
</script>

<style scoped>
/* Project Clear Warning Dialog */
.project-clear-warning {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  text-align: left;
}

.warning-icon {
  font-size: 2rem;
  margin-top: 0.5rem;
}

.warning-content h3 {
  color: #e74c3c;
  margin: 0 0 1rem 0;
  font-size: 1.2rem;
}

.warning-content p {
  margin: 0.5rem 0;
  line-height: 1.5;
  color: #333;
}

.warning-content ul {
  margin: 1rem 0;
  padding-left: 1.5rem;
}

.warning-content li {
  margin: 0.25rem 0;
  color: #e74c3c;
}

.dialog-footer {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}

.dialog-footer .el-button {
  flex: 1;
}

/* Existing styles - keeping all original styling */
.project-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.project-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: var(--cg-bg-secondary);
  border-radius: 8px;
  border: 1px solid var(--cg-border-light);
  cursor: pointer;
  transition: all 0.2s ease;
}

.project-item:hover {
  background: var(--cg-bg-tertiary);
  border-color: var(--cg-gold);
}

.project-info {
  flex: 1;
}

.project-name {
  color: var(--cg-gold);
  font-weight: 600;
  font-size: var(--cg-text-lg);
  margin-bottom: 0.25rem;
}

.project-details {
  color: var(--cg-text-primary);
  font-size: var(--cg-text-base);
  margin-bottom: 0.25rem;
}

.project-meta {
  color: var(--cg-text-muted);
  font-size: var(--cg-text-sm);
}

.project-action {
  margin-left: 1rem;
}

@media (max-width: 768px) {
  .project-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .project-action {
    margin-left: 0;
    align-self: stretch;
  }
  
  .project-action .el-button {
    width: 100%;
  }
}
</style>