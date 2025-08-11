// electron/preload.cjs - Context Bridge for Secure IPC
const { contextBridge, ipcRenderer } = require('electron')

console.log('🔗 PRELOAD: Context bridge initializing')

// Expose safe APIs to renderer process
contextBridge.exposeInMainWorld('electronAPI', {
  // Current project operations - Smart Loading architecture
  loadCurrentProject: () => {
    console.log('📖 PRELOAD: Load current project request')
    return ipcRenderer.invoke('load-current-project')
  },
  
  saveCurrentProject: (projectData) => {
    console.log('💾 PRELOAD: Save current project request')
    return ipcRenderer.invoke('save-current-project', projectData)
  },
  
  // Finished project export
  exportFinishedProject: (projectName, projectData) => {
    console.log('📤 PRELOAD: Export finished project request:', projectName)
    return ipcRenderer.invoke('export-finished-project', projectName, projectData)
  },
  
  // Claude API operations - Direct calls only
  callClaude: (requestData) => {
    console.log('🤖 PRELOAD: Claude API request for step:', requestData.stepName)
    return ipcRenderer.invoke('call-claude', requestData)
  },

  readPromptFile: (promptName) => {
    console.log('📝 PRELOAD: Read prompt file request:', promptName)
    return ipcRenderer.invoke('read-prompt-file', promptName)
  },
  
  readReferenceFile: (fileName) => {
    console.log('📚 PRELOAD: Read reference file request:', fileName)
    return ipcRenderer.invoke('read-reference-file', fileName)
  },

  // ===== STEP 10 EXPORT FUNCTIONS =====
  
  /**
   * Finish project and export to finished folder
   * @param {Object} options - Export options
   * @param {string} options.filename - Export filename
   * @param {Object} options.data - Cleaned project data for export
   */
  finishProject: (options) => {
    console.log('🚀 PRELOAD: finishProject called with filename:', options.filename)
    return ipcRenderer.invoke('finish-project', options)
  },

  /**
   * Open finished projects folder in system file manager
   */
  openFinishedProjectsFolder: () => {
    console.log('📂 PRELOAD: openFinishedProjectsFolder called')
    return ipcRenderer.invoke('open-finished-projects-folder')
  }
})

console.log('✅ PRELOAD: Context bridge exposed electronAPI with methods:')
console.log('📋 PRELOAD: - loadCurrentProject()')
console.log('📋 PRELOAD: - saveCurrentProject(projectData)')
console.log('📋 PRELOAD: - exportFinishedProject(projectName, projectData)')
console.log('📋 PRELOAD: - callClaude(requestData)')
console.log('📋 PRELOAD: - readPromptFile(promptName)')
console.log('📋 PRELOAD: - readReferenceFile(fileName)')
console.log('📋 PRELOAD: - finishProject(options) [STEP 10]')
console.log('📋 PRELOAD: - openFinishedProjectsFolder() [STEP 10]')
console.log('🎯 PRELOAD: Ready for renderer process')
console.log('🧠 PRELOAD: Smart Loading architecture implemented')