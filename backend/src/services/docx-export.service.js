// backend/src/services/docx-export.service.js
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } = require('docx');

/**
 * Generate DOCX document from medical summary
 */
async function generateDocx(summary) {
  try {
    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          // Title
          new Paragraph({
            text: 'MEDICAL SUMMARY',
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: {
              after: 400
            }
          }),

          // Generated date
          new Paragraph({
            children: [
              new TextRun({
                text: `Generated: ${new Date().toLocaleString()}`,
                italics: true,
                size: 20
              })
            ],
            spacing: {
              after: 300
            }
          }),

          // Patient Name
          new Paragraph({
            text: 'PATIENT NAME',
            heading: HeadingLevel.HEADING_2,
            spacing: {
              before: 200,
              after: 100
            }
          }),
          new Paragraph({
            text: summary.patientName || 'Not mentioned',
            spacing: {
              after: 200
            }
          }),

          // Age
          new Paragraph({
            text: 'AGE',
            heading: HeadingLevel.HEADING_2,
            spacing: {
              before: 200,
              after: 100
            }
          }),
          new Paragraph({
            text: summary.age || 'Not mentioned',
            spacing: {
              after: 200
            }
          }),

          // Chief Complaints & Observations
          new Paragraph({
            text: 'CHIEF COMPLAINTS & OBSERVATIONS',
            heading: HeadingLevel.HEADING_2,
            spacing: {
              before: 200,
              after: 100
            }
          }),
          new Paragraph({
            text: summary.chiefComplaintsAndObservations || 'Not mentioned',
            spacing: {
              after: 200
            }
          }),

          // Medications
          new Paragraph({
            text: 'MEDICATIONS',
            heading: HeadingLevel.HEADING_2,
            spacing: {
              before: 200,
              after: 100
            }
          }),
          new Paragraph({
            text: summary.medications || 'Not mentioned',
            spacing: {
              after: 200
            }
          }),

          // Assessment
          new Paragraph({
            text: 'ASSESSMENT',
            heading: HeadingLevel.HEADING_2,
            spacing: {
              before: 200,
              after: 100
            }
          }),
          new Paragraph({
            text: summary.assessment || 'Not mentioned',
            spacing: {
              after: 200
            }
          }),

          // Care Plan
          new Paragraph({
            text: 'CARE PLAN',
            heading: HeadingLevel.HEADING_2,
            spacing: {
              before: 200,
              after: 100
            }
          }),
          new Paragraph({
            text: summary.carePlan || 'Not mentioned',
            spacing: {
              after: 200
            }
          }),

          // Pending Follow-Up Tasks
          new Paragraph({
            text: 'PENDING FOLLOW-UP TASKS',
            heading: HeadingLevel.HEADING_2,
            spacing: {
              before: 200,
              after: 100
            }
          }),
          new Paragraph({
            text: summary.pendingFollowUpTasks || 'Not mentioned',
            spacing: {
              after: 200
            }
          })
        ]
      }]
    });

    // Generate buffer
    const buffer = await Packer.toBuffer(doc);
    return buffer;

  } catch (error) {
    console.error('DOCX generation error:', error);
    throw new Error('Failed to generate DOCX document');
  }
}

module.exports = {
  generateDocx
};

