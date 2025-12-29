// // backend/src/controllers/transcription.controller.js
// const { 
//   TranscribeStreamingClient, 
//   StartMedicalStreamTranscriptionCommand 
// } = require('@aws-sdk/client-transcribe-streaming');
// const { PassThrough } = require('stream');

// const transcribeClient = new TranscribeStreamingClient({
//   region: process.env.AWS_REGION || 'us-east-1',
//   credentials: {
//     accessKeyId: process.env.AWS_ACCESS_KEY_ID,
//     secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
//   }
// });

// /**
//  * Convert audio stream to async iterable for AWS Transcribe
//  */
// async function* audioStream(audioInput) {
//   for await (const chunk of audioInput) {
//     yield { AudioEvent: { AudioChunk: chunk } };
//   }
// }

// /**
//  * Handle real-time transcription stream via WebSocket
//  */
// const handleTranscriptionStream = async (ws, data) => {
//   try {
//     const audioInputStream = new PassThrough();
    
//     // Store stream reference on WebSocket for audio data handling
//     ws.transcribeStream = audioInputStream;

//     const command = new StartMedicalStreamTranscriptionCommand({
//       LanguageCode: 'en-US',
//       MediaSampleRateHertz: 16000,
//       MediaEncoding: 'pcm',
//       Specialty: 'PRIMARYCARE', // Options: PRIMARYCARE, CARDIOLOGY, NEUROLOGY, ONCOLOGY, RADIOLOGY, UROLOGY
//       Type: 'CONVERSATION', // CONVERSATION or DICTATION
//       AudioStream: audioStream(audioInputStream)
//     });

//     console.log('Sending transcription command to AWS...');
//     const response = await transcribeClient.send(command);

//     // Process transcription results
//     for await (const event of response.TranscriptResultStream) {
//       if (event.TranscriptEvent) {
//         const results = event.TranscriptEvent.Transcript.Results;
        
//         if (results && results.length > 0) {
//           const result = results[0];
          
//           if (result.Alternatives && result.Alternatives.length > 0) {
//             const transcript = result.Alternatives[0].Transcript;
            
//             // Send transcription to client
//             ws.send(JSON.stringify({
//               type: 'transcription',
//               text: transcript,
//               isPartial: !result.IsPartial,
//               timestamp: new Date().toISOString()
//             }));
//           }
//         }
//       }
//     }

//     console.log('Transcription stream completed');
//     ws.send(JSON.stringify({ 
//       type: 'complete', 
//       message: 'Transcription completed' 
//     }));

//   } catch (error) {
//     console.error('Transcription error:', error);
//     ws.send(JSON.stringify({ 
//       type: 'error', 
//       message: `Transcription failed: ${error.message}` 
//     }));
//   }
// };

// module.exports = {
//   handleTranscriptionStream
// };

// backend/src/controllers/transcription.controller.js
const { 
  TranscribeStreamingClient, 
  StartMedicalStreamTranscriptionCommand 
} = require('@aws-sdk/client-transcribe-streaming');
const { PassThrough } = require('stream');

const transcribeClient = new TranscribeStreamingClient({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

/**
 * Convert audio stream to async iterable for AWS Transcribe
 */
async function* audioStream(audioInput) {
  for await (const chunk of audioInput) {
    yield { AudioEvent: { AudioChunk: chunk } };
  }
}

/**
 * Handle real-time transcription stream via WebSocket
 */
const handleTranscriptionStream = async (ws, data) => {
  try {
    const audioInputStream = new PassThrough();
    
    // Store stream reference on WebSocket for audio data handling
    ws.transcribeStream = audioInputStream;

    const command = new StartMedicalStreamTranscriptionCommand({
      LanguageCode: 'en-US',
      MediaSampleRateHertz: 16000,
      MediaEncoding: 'pcm',
      Specialty: 'PRIMARYCARE',
      Type: 'CONVERSATION',
      AudioStream: audioStream(audioInputStream)
    });

    console.log('Sending transcription command to AWS...');
    const response = await transcribeClient.send(command);

    // Process transcription results in real-time
    for await (const event of response.TranscriptResultStream) {
      if (event.TranscriptEvent && event.TranscriptEvent.Transcript) {
        const results = event.TranscriptEvent.Transcript.Results;
        
        if (results && results.length > 0) {
          for (const result of results) {
            if (result.Alternatives && result.Alternatives.length > 0) {
              const transcript = result.Alternatives[0].Transcript;
              const isPartial = result.IsPartial;
              
              // Send real-time transcription to client
              ws.send(JSON.stringify({
                type: isPartial ? 'partial' : 'final',
                text: transcript,
                isPartial: isPartial,
                timestamp: new Date().toISOString()
              }));
              
              console.log(`[${isPartial ? 'PARTIAL' : 'FINAL'}] ${transcript}`);
            }
          }
        }
      }
    }

    console.log('Transcription stream completed');
    ws.send(JSON.stringify({ 
      type: 'complete', 
      message: 'Transcription completed' 
    }));

  } catch (error) {
    console.error('Transcription error:', error);
    ws.send(JSON.stringify({ 
      type: 'error', 
      message: `Transcription failed: ${error.message}` 
    }));
  }
};

module.exports = {
  handleTranscriptionStream
};