// backend/src/services/openai.service.js
const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/**
 * Generate structured medical summary from transcript using OpenAI
 */
async function generateMedicalSummary(transcript) {
  try {
    const prompt = `You are a medical documentation assistant. Extract and structure the following information from the medical transcript below. 
    
If any information is not mentioned or unclear, write "Not mentioned" for that field.

Please provide the information in the following JSON format:
{
  "patientName": "Full name of the patient",
  "age": "Patient's age",
  "chiefComplaintsAndObservations": "Detailed chief complaints and clinical observations",
  "medications": "List of medications mentioned, including dosage if available",
  "assessment": "Medical assessment and diagnosis",
  "carePlan": "Care plan and treatment recommendations",
  "pendingFollowUpTasks": "Any pending tasks or follow-up requirements"
}

Transcript:
${transcript}

Important: Return ONLY the JSON object, no additional text or formatting.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a medical documentation assistant that extracts structured information from medical transcripts. Always respond with valid JSON only.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 1500
    });

    const responseContent = completion.choices[0].message.content.trim();
    
    // Parse the JSON response
    let summary;
    try {
      // Remove markdown code blocks if present
      const cleanedContent = responseContent.replace(/```json\n?|\n?```/g, '');
      summary = JSON.parse(cleanedContent);
    } catch (parseError) {
      console.error('Failed to parse OpenAI response as JSON:', responseContent);
      throw new Error('Failed to parse medical summary from AI response');
    }

    // Validate required fields
    const requiredFields = [
      'patientName',
      'age',
      'chiefComplaintsAndObservations',
      'medications',
      'assessment',
      'carePlan',
      'pendingFollowUpTasks'
    ];

    for (const field of requiredFields) {
      if (!(field in summary)) {
        summary[field] = 'Not mentioned';
      }
    }

    return summary;

  } catch (error) {
    console.error('OpenAI API error:', error);
    
    if (error.response) {
      throw new Error(`OpenAI API error: ${error.response.data.error.message}`);
    } else if (error.message.includes('parse')) {
      throw error;
    } else {
      throw new Error('Failed to generate medical summary');
    }
  }
}

module.exports = {
  generateMedicalSummary
};

