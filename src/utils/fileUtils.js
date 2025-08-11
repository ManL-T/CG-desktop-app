// src/utils/fileUtils.js - Lean Architecture File Operations (EXACTLY 5 FUNCTIONS)
console.log('📁 FILE_UTILS: Module loading - lean architecture implementation')

/**
 * Smart Loading logic - CORE FUNCTION
 * Compares session data with current.json to determine if processing is needed
 * @param {Object|null} sessionData - Current session data (form data, etc.)
 * @returns {Promise<Object>} - { projectData, needsProcessing, loadingDecision }
 */
export const smartLoadProjectData = async (sessionData) => {
  console.log('🧠 SMART LOADING: Starting comparison')
  console.log('🧠 SMART LOADING: Session data provided:', !!sessionData)
  
  try {
    // Load from current.json (previous session)
    console.log('📖 SMART LOADING: Loading current.json')
    const fileResult = await loadCurrentProject()
    
    if (!fileResult.success) {
      console.log('📭 SMART LOADING: No current.json found (first run)')
      return {
        projectData: sessionData || null,
        needsProcessing: true,
        loadingDecision: 'FIRST_RUN'
      }
    }
    
    const fileData = fileResult.data
    console.log('✅ SMART LOADING: current.json loaded successfully')
    
    // Compare session data with file data
    const sessionDataString = JSON.stringify(sessionData)
    const fileDataString = JSON.stringify(fileData)
    const needsProcessing = sessionDataString !== fileDataString
    
    console.log('🔍 SMART LOADING: Data comparison result:', needsProcessing ? 'DIFFERENT' : 'SAME')
    console.log('🔍 SMART LOADING: Decision:', needsProcessing ? 'PROCESS' : 'SKIP')
    
    return {
      projectData: sessionData || fileData,
      needsProcessing: needsProcessing,
      loadingDecision: needsProcessing ? 'PROCESS' : 'SKIP'
    }
    
  } catch (error) {
    console.error('❌ SMART LOADING: Exception occurred:', error.message)
    return {
      projectData: sessionData || null,
      needsProcessing: true,
      loadingDecision: 'ERROR',
      error: error.message
    }
  }
}

/**
 * Load current project from current.json
 * Direct wrapper for electronAPI.loadCurrentProject()
 * @returns {Promise<Object>} - { success: boolean, data?: Object, filePath?: string, firstRun?: boolean, error?: string }
 */
export const loadCurrentProject = async () => {
  console.log('📖 FILE_UTILS: Load current project request')
  
  try {
    const result = await window.electronAPI.loadCurrentProject()
    
    if (result.success) {
      console.log('✅ FILE_UTILS: Current project loaded successfully')
      console.log('📁 FILE_UTILS: File path:', result.filePath)
      console.log('📊 FILE_UTILS: Project name:', result.data?.metadata?.projectName || 'None')
    } else {
      console.log('📭 FILE_UTILS: No current project found:', result.error || 'File not found')
    }
    
    return result
    
  } catch (error) {
    console.error('❌ FILE_UTILS: Load current project exception:', error.message)
    return { success: false, error: error.message }
  }
}

/**
 * Save to current.json
 * Direct wrapper for electronAPI.saveCurrentProject()
 * @param {Object} data - Complete project data to save
 * @returns {Promise<Object>} - { success: boolean, filePath?: string, error?: string }
 */
export const saveCurrentProject = async (data) => {
  console.log('💾 FILE_UTILS: Save current project request')
  console.log('💾 FILE_UTILS: Project name:', data?.metadata?.projectName || 'Unknown')
  console.log('💾 FILE_UTILS: Data size:', JSON.stringify(data).length, 'characters')
  
  try {
    const result = await window.electronAPI.saveCurrentProject(data)
    
    if (result.success) {
      console.log('✅ FILE_UTILS: Current project saved successfully')
      console.log('📁 FILE_UTILS: Saved to:', result.filePath)
    } else {
      console.error('❌ FILE_UTILS: Save failed:', result.error)
    }
    
    return result
    
  } catch (error) {
    console.error('❌ FILE_UTILS: Save current project exception:', error.message)
    return { success: false, error: error.message }
  }
}

/**
 * Change detection for Smart Loading - CRITICAL
 * Compares two data objects using JSON.stringify()
 * @param {Object|null} original - Original data
 * @param {Object|null} current - Current data
 * @param {string} stepName - Step name for logging
 * @returns {boolean} - True if data has changed
 */
export const hasDataChanged = (original, current, stepName) => {
  console.log(`🔍 CHANGE DETECTION: Checking changes for ${stepName}`)
  console.log(`🔍 CHANGE DETECTION: Original data exists:`, !!original)
  console.log(`🔍 CHANGE DETECTION: Current data exists:`, !!current)
  
  if (!original && !current) {
    console.log(`💡 CHANGE DETECTION: Both null - no changes`)
    return false
  }
  
  if (!original || !current) {
    console.log(`🔄 CHANGE DETECTION: One is null - changes detected`)
    return true
  }
  
  const originalString = JSON.stringify(original)
  const currentString = JSON.stringify(current)
  const hasChanged = originalString !== currentString
  
  console.log(`🔍 CHANGE DETECTION: ${stepName} - ${hasChanged ? 'CHANGES DETECTED' : 'NO CHANGES'}`)
  
  if (hasChanged) {
    console.log(`🔄 CHANGE DETECTION: Original length:`, originalString.length)
    console.log(`🔄 CHANGE DETECTION: Current length:`, currentString.length)
  }
  
  return hasChanged
}

/**
 * Data validation
 * Basic validation of required project fields
 * @param {Object} projectData - Project data to validate
 * @returns {Object} - { valid: boolean, errors: string[] }
 */
export const validateProjectData = (projectData) => {
  console.log('🔍 VALIDATION: Starting project data validation')
  
  const errors = []
  
  // Check if projectData exists
  if (!projectData) {
    errors.push('Project data is null or undefined')
    console.error('❌ VALIDATION: Project data is null')
    return { valid: false, errors }
  }
  
  // Check metadata
  if (!projectData.metadata) {
    errors.push('Missing metadata object')
    console.error('❌ VALIDATION: Missing metadata')
  } else {
    // Check required metadata fields
    if (!projectData.metadata.projectName) {
      errors.push('Missing project name')
      console.error('❌ VALIDATION: Missing project name')
    }
    
    if (!projectData.metadata.songTitle) {
      errors.push('Missing song title')
      console.error('❌ VALIDATION: Missing song title')
    }
    
    if (!projectData.metadata.artist) {
      errors.push('Missing artist')
      console.error('❌ VALIDATION: Missing artist')
    }
    
    if (!projectData.metadata.difficulty) {
      errors.push('Missing difficulty level')
      console.error('❌ VALIDATION: Missing difficulty')
    }
  }
  
  // Check lyrics
  if (!projectData.lyrics || typeof projectData.lyrics !== 'string' || projectData.lyrics.trim().length === 0) {
    errors.push('Missing or empty lyrics')
    console.error('❌ VALIDATION: Missing or empty lyrics')
  }
  
  const isValid = errors.length === 0
  
  if (isValid) {
    console.log('✅ VALIDATION: All validation checks passed')
  } else {
    console.error('❌ VALIDATION: Validation failed with errors:', errors)
  }
  
  return { valid: isValid, errors }
}

// Module loading complete
console.log('✅ FILE_UTILS: Module loaded with EXACTLY 5 functions:')
console.log('📋 FILE_UTILS: 1. smartLoadProjectData(sessionData)')
console.log('📋 FILE_UTILS: 2. loadCurrentProject()')
console.log('📋 FILE_UTILS: 3. saveCurrentProject(data)')
console.log('📋 FILE_UTILS: 4. hasDataChanged(original, current, stepName)')
console.log('📋 FILE_UTILS: 5. validateProjectData(projectData)')
console.log('🧠 FILE_UTILS: Smart Loading architecture implemented')
console.log('🚫 FILE_UTILS: NO prohibited functions - lean architecture maintained')