// backend/src/controllers/summary.controller.js
const openaiService = require('../services/openai.service');
const docxService = require('../services/docx-export.service');

/**
 * Generate medical summary from transcript
 */
const createSummary = async (req, res, next) => {
  try {
    const { transcript } = req.body;

    if (!transcript || transcript.trim().length === 0) {
      return res.status(400).json({ 
        error: 'Transcript is required and cannot be empty' 
      });
    }

    console.log('Generating summary for transcript...');
    const summary = await openaiService.generateMedicalSummary(transcript);
    console.log(summary)

    res.json({
      success: true,
      summary,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Summary generation error:', error);
    next(error);
  }
};

/**
 * Export summary to DOCX format
 */
const exportSummary = async (req, res, next) => {
  try {
    const { summary } = req.body;

    if (!summary) {
      return res.status(400).json({ 
        error: 'Summary data is required' 
      });
    }

    console.log('Generating DOCX document...');
    const docBuffer = await docxService.generateDocx(summary);

    // Set headers for file download
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename=medical-summary-${Date.now()}.docx`);
    res.setHeader('Content-Length', docBuffer.length);

    res.send(docBuffer);

  } catch (error) {
    console.error('DOCX export error:', error);
    next(error);
  }
};

module.exports = {
  createSummary,
  exportSummary
};

