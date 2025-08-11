// electron/main.js - CLEAN VERSION with Maximum Console Logging
import { app, BrowserWindow, ipcMain } from 'electron'
import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import Anthropic from '@anthropic-ai/sdk'


console.log('🚀 MAIN: ===== CG APP STARTING UP =====')
console.log('🚀 MAIN: Node.js version:', process.version)
console.log('🚀 MAIN: Current working directory:', process.cwd())

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const isDev = !app.isPackaged


console.log('🚀 MAIN: __dirname:', __dirname)
console.log('🚀 MAIN: isDev:', isDev)

// Load .env file directly with detailed logging
console.log('🔧 MAIN: ===== LOADING ENVIRONMENT VARIABLES =====')

const loadEnvFile = async () => {
  try {
    const envPath = path.join(process.cwd(), '.env')
    console.log('🔧 MAIN: Reading .env from:', envPath)
    
    // Check if file exists first
    try {
      await fs.access(envPath)
      console.log('✅ MAIN: .env file exists at:', envPath)
    } catch (accessError) {
      console.error('❌ MAIN: .env file does NOT exist at:', envPath)
      console.error('❌ MAIN: Access error:', accessError.message)
      return
    }
    
    const envContent = await fs.readFile(envPath, 'utf8')
    console.log('📄 MAIN: .env file content length:', envContent.length)
    console.log('📄 MAIN: .env file first 100 chars:', envContent.substring(0, 100))
    
    const envLines = envContent.split('\n')
    console.log('📄 MAIN: .env file lines count:', envLines.length)
    
    let variablesLoaded = 0
    for (const line of envLines) {
      const trimmedLine = line.trim()
      console.log('🔍 MAIN: Processing line:', `"${trimmedLine}"`)
      
      if (trimmedLine && !trimmedLine.startsWith('#')) {
        const [key, ...valueParts] = trimmedLine.split('=')
        if (key && valueParts.length > 0) {
          const value = valueParts.join('=').replace(/^["']|["']$/g, '')
          process.env[key.trim()] = value.trim()
          console.log('🔑 MAIN: Loaded env variable:', key.trim(), '- length:', value.trim().length)
          variablesLoaded++
        }
      }
    }
    
    console.log('✅ MAIN: Total environment variables loaded:', variablesLoaded)
  } catch (error) {
    console.error('❌ MAIN: Failed to load .env file:', error.message)
    console.error('❌ MAIN: Error stack:', error.stack)
  }
}

// Load environment variables before continuing
console.log('🔄 MAIN: About to load .env file...')
await loadEnvFile()
console.log('🔄 MAIN: .env file loading completed')

// Check API key - FIXED: Use CLAUDE_API_KEY to match .env file
const apiKey = process.env.CLAUDE_API_KEY
console.log('🔑 MAIN: ===== API KEY CHECK =====')
console.log('🔑 MAIN: API key loaded:', apiKey ? 'Yes' : 'No')
console.log('🔑 MAIN: API key length:', apiKey ? apiKey.length : 0)
console.log('🔑 MAIN: API key first 10 chars:', apiKey ? apiKey.substring(0, 10) + '...' : 'N/A')

// List ALL environment variables that contain 'CLAUDE'
const claudeVars = Object.keys(process.env).filter(key => key.includes('CLAUDE'))
console.log('🔧 MAIN: Environment variables containing CLAUDE:', claudeVars)

if (!apiKey) {
  console.error('❌ MAIN: ===== API KEY ERROR =====')
  console.error('❌ MAIN: CLAUDE_API_KEY not found in environment variables')
  console.error('❌ MAIN: Make sure .env file exists in project root with: CLAUDE_API_KEY=your_key_here')
  console.error('❌ MAIN: This will cause Claude API calls to fail!')
} else {
  console.log('✅ MAIN: ===== API KEY SUCCESS =====')
  console.log('✅ MAIN: CLAUDE_API_KEY loaded successfully!')
}

console.log('🚀 MAIN: CG App starting up with Smart Loading architecture')

let mainWindow

// Create main window
const createWindow = () => {
  console.log('🖥️ MAIN: Creating main window')
  
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      contextIsolation: true,
      enableRemoteModule: false,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.cjs')
    },
    show: false
  })

  const url = isDev 
    ? 'http://localhost:5173' 
    : `file://${path.join(__dirname, '../dist/index.html')}`
  
  console.log('🔗 MAIN: Loading URL:', url)
  mainWindow.loadURL(url)

  mainWindow.once('ready-to-show', () => {
    console.log('✅ MAIN: Window ready to show')
    mainWindow.show()
    
    if (isDev) {
      console.log('🛠️ MAIN: Opening DevTools in development mode')
      mainWindow.webContents.openDevTools()
    }
  })

  mainWindow.on('closed', () => {
    console.log('❌ MAIN: Window closed')
    mainWindow = null
  })
}

// App event handlers
app.whenReady().then(() => {
  console.log('✅ MAIN: App ready, creating window')
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      console.log('🔄 MAIN: Re-creating window on activate')
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  console.log('🚪 MAIN: All windows closed')
  if (process.platform !== 'darwin') {
    console.log('🛑 MAIN: Quitting app')
    app.quit()
  }
})

// Get project directories
const getProjectPaths = () => {
  const projectRootPath = path.join(process.cwd(), 'projects')
  
  const paths = {
    projectRoot: projectRootPath,
    currentProject: path.join(projectRootPath, 'current'),
    finishedProjects: path.join(projectRootPath, 'finished'),
    currentFile: path.join(projectRootPath, 'current', 'current.json')
  }
  
  console.log('📁 MAIN: Project paths configured:', paths)
  return paths
}

// Ensure directories exist
const ensureDirectories = async () => {
  console.log('📁 MAIN: Ensuring project directories exist')
  
  const paths = getProjectPaths()
  
  try {
    await fs.mkdir(paths.projectRoot, { recursive: true })
    await fs.mkdir(paths.currentProject, { recursive: true })
    await fs.mkdir(paths.finishedProjects, { recursive: true })
    
    console.log('✅ MAIN: Project directories ensured')
    return paths
  } catch (error) {
    console.error('❌ MAIN: Failed to create directories:', error.message)
    throw error
  }
}

// Initialize on startup
ensureDirectories().then(() => {
  console.log('🎯 MAIN: Project structure ready')
}).catch(error => {
  console.error('💥 MAIN: Startup failed:', error.message)
})

// IPC Handler 1: Load Current Project
ipcMain.handle('load-current-project', async () => {
  console.log('📖 MAIN: Loading current project')
  
  try {
    const paths = getProjectPaths()
    const currentPath = paths.currentFile
    
    console.log('📁 MAIN: Reading from:', currentPath)
    
    try {
      const fileContent = await fs.readFile(currentPath, 'utf8')
      const projectData = JSON.parse(fileContent)
      
      console.log('✅ MAIN: Current project loaded successfully')
      console.log('📊 MAIN: Project name:', projectData.projectName)
      console.log('📊 MAIN: Words count:', projectData.words?.length || 0)
      console.log('📊 MAIN: Completed steps:', Object.keys(projectData.metadata?.completedSteps || {}))
      
      return { 
        success: true, 
        data: projectData,
        filePath: currentPath
      }
    } catch (fileError) {
      if (fileError.code === 'ENOENT') {
        console.log('ℹ️ MAIN: No current project found (normal for first run)')
        return { 
          success: true, 
          data: null,
          filePath: currentPath
        }
      }
      throw fileError
    }
  } catch (error) {
    console.error('❌ MAIN: Load current project failed:', error.message)
    return { success: false, error: error.message }
  }
})

// IPC Handler 2: Save Current Project
ipcMain.handle('save-current-project', async (event, projectData) => {
  console.log('💾 MAIN: Saving current project')
  console.log('💾 MAIN: Project name:', projectData.projectName)
  console.log('💾 MAIN: Data size:', JSON.stringify(projectData).length, 'characters')
  
  try {
    const paths = getProjectPaths()
    const currentPath = paths.currentFile
    
    // Add timestamp
    projectData.metadata = projectData.metadata || {}
    projectData.metadata.lastSaved = new Date().toISOString()
    
    const jsonData = JSON.stringify(projectData, null, 2)
    await fs.writeFile(currentPath, jsonData, 'utf8')
    
    console.log('✅ MAIN: Current project saved successfully')
    console.log('💾 MAIN: File path:', currentPath)
    
    return { 
      success: true, 
      filePath: currentPath,
      savedAt: projectData.metadata.lastSaved
    }
  } catch (error) {
    console.error('❌ MAIN: Save current project failed:', error.message)
    return { success: false, error: error.message }
  }
})

// IPC Handler 3: Export Finished Project
ipcMain.handle('export-finished-project', async (event, finalData) => {
  console.log('📤 MAIN: Exporting finished project')
  console.log('📤 MAIN: Project name:', finalData.projectName)
  
  try {
    const paths = getProjectPaths()
    
    // Save to finished folder
    const safeProjectName = finalData.projectName.replace(/[^a-zA-Z0-9-_]/g, '_')
    const finishedPath = path.join(paths.finishedProjects, `${safeProjectName}.json`)
    
    finalData.metadata = finalData.metadata || {}
    finalData.metadata.exportedAt = new Date().toISOString()
    finalData.metadata.status = 'finished'
    
    const jsonData = JSON.stringify(finalData, null, 2)
    await fs.writeFile(finishedPath, jsonData, 'utf8')
    
    console.log('✅ MAIN: Project exported to finished folder')
    console.log('📁 MAIN: Export path:', finishedPath)
    
    return { 
      success: true, 
      exportPath: finishedPath,
      exportedAt: finalData.metadata.exportedAt
    }
  } catch (error) {
    console.error('❌ MAIN: Export finished project failed:', error.message)
    return { success: false, error: error.message }
  }
})

// IPC Handler 4: Call Claude API
ipcMain.handle('call-claude', async (event, { stepName, prompt, variables = {} }) => {
  console.log('🤖 MAIN: ===== CLAUDE API CALL =====')
  console.log('🤖 MAIN: Claude API call for step:', stepName)
  console.log('🤖 MAIN: Prompt length:', prompt.length, 'characters')
  console.log('🤖 MAIN: Variables:', Object.keys(variables))
  
  try {
    // Check API key again at call time - FIXED: Use CLAUDE_API_KEY
    const currentApiKey = process.env.CLAUDE_API_KEY
    console.log('🤖 MAIN: API key check at call time:', currentApiKey ? 'Present' : 'Missing')
    console.log('🤖 MAIN: API key length at call time:', currentApiKey ? currentApiKey.length : 0)
    
    if (!currentApiKey) {
      const errorMsg = 'CLAUDE_API_KEY not configured. Check your .env file.'
      console.error('❌ MAIN: API key missing at call time:', errorMsg)
      return { success: false, error: errorMsg }
    }
    
    // Replace variables in prompt
    let processedPrompt = prompt
    for (const [key, value] of Object.entries(variables)) {
      const placeholder = `{{${key}}}`
      processedPrompt = processedPrompt.replace(new RegExp(placeholder, 'g'), JSON.stringify(value))
      console.log('🔄 MAIN: Replaced variable:', key)
    }
    
    console.log('🤖 MAIN: Creating Anthropic client...')
    const anthropic = new Anthropic({
      apiKey: currentApiKey
    })
    
    console.log('🤖 MAIN: Sending request to Claude...')
    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 4000,
      messages: [{
        role: 'user',
        content: processedPrompt
      }]
    })
    
    const content = response.content[0].text
    console.log('✅ MAIN: Claude response received, length:', content.length, 'characters')
    
    return { success: true, content }
  } catch (error) {
    console.error('❌ MAIN: Claude API call failed:', error.message)
    console.error('❌ MAIN: Error stack:', error.stack)
    return { success: false, error: error.message }
  }
})

// IPC Handler: Read Prompt File
ipcMain.handle('read-prompt-file', async (event, promptName) => {
  console.log('📝 MAIN: Reading prompt file:', promptName)
  
  try {
    const promptPath = path.join(process.cwd(), 'prompts', `${promptName}.txt`)
    console.log('📁 MAIN: Prompt file path:', promptPath)
    
    // Check if file exists first
    try {
      await fs.access(promptPath)
      console.log('✅ MAIN: Prompt file exists at:', promptPath)
    } catch (accessError) {
      console.error('❌ MAIN: Prompt file does NOT exist at:', promptPath)
      return { success: false, error: `Prompt file not found: ${promptName}.txt` }
    }
    
    const content = await fs.readFile(promptPath, 'utf8')
    console.log('✅ MAIN: Prompt file loaded, length:', content.length)
    console.log('📄 MAIN: Prompt preview:', content.substring(0, 100) + '...')
    
    return { success: true, content }
  } catch (error) {
    console.error('❌ MAIN: Failed to read prompt file:', error.message)
    return { success: false, error: error.message }
  }
})

console.log('📋 MAIN: Available handlers: load-current-project, save-current-project, export-finished-project, call-claude, read-prompt-file')

// IPC Handler: Read Reference File
ipcMain.handle('read-reference-file', async (event, fileName) => {
  console.log('📚 MAIN: Reading reference file:', fileName)
  
  try {
    console.log('📁 MAIN: Current working directory:', process.cwd())
    const referencePath = path.join(process.cwd(), 'reference', `${fileName}.txt`)
    console.log('📁 MAIN: Reference file path:', referencePath)
    
    // Check if file exists first
    try {
      await fs.access(referencePath)
      console.log('✅ MAIN: Reference file exists at:', referencePath)
    } catch (accessError) {
      console.error('❌ MAIN: Reference file does NOT exist at:', referencePath)
      console.error('❌ MAIN: Access error:', accessError.message)
      return { success: false, error: `Reference file not found: ${fileName}.txt` }
    }
    
    const content = await fs.readFile(referencePath, 'utf8')
    console.log('✅ MAIN: Reference file loaded, length:', content.length)
    console.log('📄 MAIN: Reference preview:', content.substring(0, 100) + '...')
    
    return { success: true, content }
  } catch (error) {
    console.error('❌ MAIN: Failed to read reference file:', error.message)
    return { success: false, error: error.message }
  }
})
// Finish project and export to finished folder
ipcMain.handle('finish-project', async (event, { filename, data }) => {
  try {
    console.log('🚀 IPC: finish-project called with filename:', filename)
    console.log('📊 IPC: Export data keys:', Object.keys(data))
    
    // Ensure finished projects directory exists
    const finishedDir = path.join(process.cwd(), 'projects', 'finished')
    console.log('📁 IPC: Finished projects directory:', finishedDir)
    
    try {
      await fs.access(finishedDir)
      console.log('✅ IPC: Finished directory exists')
    } catch (error) {
      console.log('📁 IPC: Creating finished directory')
      await fs.mkdir(finishedDir, { recursive: true })
      console.log('✅ IPC: Finished directory created')
    }
    
    // Generate safe filename
    const safeFilename = filename.replace(/[^a-z0-9.-]/gi, '_').toLowerCase()
    const exportPath = path.join(finishedDir, safeFilename)
    console.log('💾 IPC: Export path:', exportPath)
    
    // Check if file already exists
    try {
      await fs.access(exportPath)
      console.log('⚠️ IPC: File already exists, will overwrite:', exportPath)
    } catch (error) {
      console.log('✅ IPC: File does not exist, safe to create')
    }
    
    // Write export data
    console.log('💾 IPC: Writing export data to file')
    // Generate JSON with pretty formatting
    let exportContent = JSON.stringify(data, null, 2)

    // Compact only the originalVocabulary array to single line
    if (data.originalVocabulary && Array.isArray(data.originalVocabulary)) {
      const compactVocab = JSON.stringify(data.originalVocabulary)
      exportContent = exportContent.replace(
        /"originalVocabulary":\s*\[\s*[\s\S]*?\s*\]/,
        `"originalVocabulary": ${compactVocab}`
      )
    }
    console.log('📊 IPC: Export content size:', exportContent.length, 'characters')
    
    await fs.writeFile(exportPath, exportContent, 'utf8')
    console.log('✅ IPC: Export file written successfully')
    
    // Verify file was written correctly
    const verification = await fs.readFile(exportPath, 'utf8')
    const verificationData = JSON.parse(verification)
    console.log('🔍 IPC: Export verification - file size:', verification.length)
    console.log('🔍 IPC: Export verification - data keys:', Object.keys(verificationData))
    
    // Log export statistics
    console.log('📈 IPC: Export statistics:', {
      filename: safeFilename,
      fileSize: `${Math.round(verification.length / 1024)}KB`,
      exportedAt: data.projectMetadata?.exportedAt,
      challengeUnits: data.unitsChallenge?.length || 0,
      selectedTexts: data.selectedTexts?.length || 0
    })
    
    return {
      success: true,
      filePath: exportPath,
      filename: safeFilename,
      fileSize: verification.length
    }
    
  } catch (error) {
    console.error('❌ IPC: finish-project error:', error.message)
    console.error('❌ IPC: finish-project stack:', error.stack)
    
    return {
      success: false,
      error: `Export failed: ${error.message}`
    }
  }
})

// Open finished projects folder in system file manager
ipcMain.handle('open-finished-projects-folder', async (event) => {
  try {
    console.log('📂 IPC: open-finished-projects-folder called')
    
    const finishedDir = path.join(process.cwd(), 'projects', 'finished')
    console.log('📁 IPC: Opening folder:', finishedDir)
    
    // Check if directory exists
    try {
      await fs.access(finishedDir)
    } catch (error) {
      console.log('📁 IPC: Finished directory does not exist, creating it')
      await fs.mkdir(finishedDir, { recursive: true })
    }
    
    // Import shell dynamically to avoid conflicts
    const { shell } = await import('electron')
    
    // Open folder in system file manager
    await shell.openPath(finishedDir)
    console.log('✅ IPC: Finished projects folder opened')
    
    return { success: true }
    
  } catch (error) {
    console.error('❌ IPC: open-finished-projects-folder error:', error.message)
    
    return {
      success: false,
      error: `Could not open folder: ${error.message}`
    }
  }
})

console.log('✅ IPC: Step 10 export handlers registered')
console.log('🔧 IPC: Available export functions:')
console.log('   - finish-project: Export completed project to finished folder')
console.log('   - open-finished-projects-folder: Open finished projects in file manager')