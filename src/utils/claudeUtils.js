// src/utils/claudeUtils.js - Direct Claude API Operations Only
console.log('🤖 CLAUDE_UTILS: Module loading')

/**
 * Load prompt from text file
 * @param {string} stepName - Name of the step (e.g., 'step2_word_extraction')
 * @returns {Promise<string>} - Prompt text content
 */
export const loadPrompt = async (stepName) => {
  console.log('📝 CLAUDE_UTILS: Loading prompt for:', stepName)
  
  try {
    // In a real implementation, this would load from prompts/stepName.txt
    // For now, we'll use a basic prompt structure
    const promptPath = `/prompts/${stepName}.txt`
    console.log('📁 CLAUDE_UTILS: Prompt path:', promptPath)
    
    // TODO: Implement actual file loading from prompts directory
    // This is a placeholder that shows the structure
    const basicPrompt = `Prompt for ${stepName} - Load from ${promptPath}`
    
    console.log('✅ CLAUDE_UTILS: Prompt loaded, length:', basicPrompt.length)
    return basicPrompt
    
  } catch (error) {
    console.error('❌ CLAUDE_UTILS: Failed to load prompt:', error.message)
    throw new Error(`Failed to load prompt for ${stepName}: ${error.message}`)
  }
}

/**
 * Call Claude API with prompt and variables - Direct operation
 * @param {string} stepName - Name of the processing step
 * @param {string} prompt - Prompt text to send
 * @param {Object} variables - Variables to replace in prompt
 * @returns {Promise<Object>} - { success: boolean, content?: string, error?: string }
 */
export const callClaude = async (stepName, prompt, variables = {}) => {
  console.log('🤖 CLAUDE_UTILS: Claude API call for step:', stepName)
  console.log('🤖 CLAUDE_UTILS: Prompt length:', prompt.length, 'characters')
  console.log('🤖 CLAUDE_UTILS: Variables:', Object.keys(variables))
  
  try {
    const result = await window.electronAPI.callClaude({
      stepName,
      prompt,
      variables
    })
    
    if (result.success) {
      console.log('✅ CLAUDE_UTILS: API call successful, response length:', result.content.length)
    } else {
      console.error('❌ CLAUDE_UTILS: API call failed:', result.error)
    }
    
    return result
    
  } catch (error) {
    console.error('❌ CLAUDE_UTILS: API call exception:', error.message)
    return { success: false, error: error.message }
  }
}

/**
 * Process step with AI - Complete workflow
 * @param {string} stepName - Name of the step to process
 * @param {Object} inputData - Input data for processing
 * @param {Object} variables - Additional variables for prompt
 * @returns {Promise<Object>} - { success: boolean, data?: Object, error?: string }
 */
export const processStepWithAI = async (stepName, inputData, variables = {}) => {
  console.log('🔄 CLAUDE_UTILS: Starting AI processing for step:', stepName)
  console.log('📊 CLAUDE_UTILS: Input data size:', JSON.stringify(inputData).length, 'characters')
  
  try {
    // Step 1: Load prompt
    console.log('📝 CLAUDE_UTILS: Loading prompt...')
    const prompt = await loadPrompt(stepName)
    
    // Step 2: Prepare variables
    const allVariables = {
      ...variables,
      inputData: inputData
    }
    console.log('🔧 CLAUDE_UTILS: Variables prepared:', Object.keys(allVariables))
    
    // Step 3: Call Claude API
    console.log('🤖 CLAUDE_UTILS: Calling Claude API...')
    const apiResult = await callClaude(stepName, prompt, allVariables)
    
    if (!apiResult.success) {
      return { success: false, error: apiResult.error }
    }
    
    // Step 4: Parse response
    console.log('📊 CLAUDE_UTILS: Parsing AI response...')
    try {
      const parsedData = JSON.parse(apiResult.content)
      console.log('✅ CLAUDE_UTILS: AI processing completed successfully')
      console.log('📋 CLAUDE_UTILS: Response data keys:', Object.keys(parsedData))
      
      return { success: true, data: parsedData }
      
    } catch (parseError) {
      console.error('❌ CLAUDE_UTILS: Failed to parse AI response:', parseError.message)
      console.error('🔍 CLAUDE_UTILS: Raw response:', apiResult.content.substring(0, 200) + '...')
      
      return { 
        success: false, 
        error: `Failed to parse AI response: ${parseError.message}`,
        rawResponse: apiResult.content
      }
    }
    
  } catch (error) {
    console.error('❌ CLAUDE_UTILS: AI processing failed:', error.message)
    return { success: false, error: error.message }
  }
}

/**
 * Validate AI response structure
 * @param {Object} responseData - Parsed AI response
 * @param {string} expectedType - Expected response type
 * @returns {Object} - { valid: boolean, errors: string[] }
 */
export const validateAIResponse = (responseData, expectedType) => {
  console.log('🔍 CLAUDE_UTILS: Validating AI response type:', expectedType)
  
  const errors = []
  
  if (!responseData) {
    errors.push('Response data is null or undefined')
    return { valid: false, errors }
  }
  
  // Type-specific validation
  switch (expectedType) {
    case 'words':
      if (!Array.isArray(responseData)) {
        errors.push('Expected array of words')
      } else if (responseData.length === 0) {
        errors.push('Word array is empty')
      } else {
        // Check first word structure
        const firstWord = responseData[0]
        if (!firstWord.text || !firstWord.type || !firstWord.category) {
          errors.push('Invalid word object structure')
        }
      }
      break
      
    case 'texts':
      if (!Array.isArray(responseData)) {
        errors.push('Expected array of texts')
      }
      break
      
    case 'phrases':
      if (!Array.isArray(responseData)) {
        errors.push('Expected array of phrases')
      }
      break
      
    default:
      console.warn('⚠️ CLAUDE_UTILS: Unknown validation type:', expectedType)
  }
  
  const isValid = errors.length === 0
  
  if (isValid) {
    console.log('✅ CLAUDE_UTILS: AI response validation passed')
  } else {
    console.error('❌ CLAUDE_UTILS: AI response validation failed:', errors)
  }
  
  return { valid: isValid, errors }
}

/**
 * Retry AI operation with exponential backoff
 * @param {Function} operation - Operation to retry
 * @param {number} maxRetries - Maximum number of retries
 * @returns {Promise<Object>} - Operation result
 */
export const retryAIOperation = async (operation, maxRetries = 3) => {
  console.log('🔄 CLAUDE_UTILS: Starting retry operation, max retries:', maxRetries)
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`🤖 CLAUDE_UTILS: Attempt ${attempt}/${maxRetries}`)
      const result = await operation()
      
      if (result.success) {
        console.log(`✅ CLAUDE_UTILS: Operation succeeded on attempt ${attempt}`)
        return result
      } else {
        console.warn(`⚠️ CLAUDE_UTILS: Attempt ${attempt} failed:`, result.error)
        if (attempt === maxRetries) {
          return result
        }
      }
      
    } catch (error) {
      console.error(`❌ CLAUDE_UTILS: Attempt ${attempt} exception:`, error.message)
      
      if (attempt === maxRetries) {
        return { success: false, error: error.message }
      }
      
      // Exponential backoff
      const delay = Math.pow(2, attempt) * 1000
      console.log(`⏳ CLAUDE_UTILS: Waiting ${delay}ms before retry...`)
      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }
}

console.log('✅ CLAUDE_UTILS: Module loaded with functions:')
console.log('📋 CLAUDE_UTILS: - loadPrompt(stepName)')
console.log('📋 CLAUDE_UTILS: - callClaude(stepName, prompt, variables)')
console.log('📋 CLAUDE_UTILS: - processStepWithAI(stepName, inputData, variables)')
console.log('📋 CLAUDE_UTILS: - validateAIResponse(responseData, expectedType)')
console.log('📋 CLAUDE_UTILS: - retryAIOperation(operation, maxRetries)')