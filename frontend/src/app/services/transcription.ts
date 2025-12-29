// // frontend/src/app/services/transcription.service.ts
// import { Injectable } from '@angular/core';
// import { Subject, Observable } from 'rxjs';
// import { environment } from '../../environments/environment';

// export interface TranscriptionEvent {
//   type: 'transcription' | 'complete' | 'error';
//   text?: string;
//   isPartial?: boolean;
//   message?: string;
//   timestamp?: string;
// }

// @Injectable({
//   providedIn: 'root'
// })
// export class TranscriptionService {
//   private ws: WebSocket | null = null;
//   private mediaRecorder: MediaRecorder | null = null;
//   private audioContext: AudioContext | null = null;
//   private transcriptionSubject = new Subject<TranscriptionEvent>();

//   constructor() {}

//   /**
//    * Get transcription events as observable
//    */
//   getTranscriptionEvents(): Observable<TranscriptionEvent> {
//     return this.transcriptionSubject.asObservable();
//   }

//   /**
//    * Start recording and transcription
//    */
//   async startRecording(): Promise<void> {
//     try {
//       // Request microphone access
//       const stream = await navigator.mediaDevices.getUserMedia({ 
//         audio: {
//           channelCount: 1,
//           sampleRate: 16000
//         } 
//       });

//       // Create WebSocket connection
//       const wsUrl = environment.apiUrl.replace('http', 'ws').replace('/api', '');
//       this.ws = new WebSocket(wsUrl);

//       this.ws.onopen = () => {
//         console.log('WebSocket connected');
//         this.ws?.send(JSON.stringify({ type: 'start' }));
//       };

//       this.ws.onmessage = (event) => {
//         const data = JSON.parse(event.data);
//         this.transcriptionSubject.next(data);
//       };

//       this.ws.onerror = (error) => {
//         console.error('WebSocket error:', error);
//         this.transcriptionSubject.next({
//           type: 'error',
//           message: 'WebSocket connection error'
//         });
//       };

//       this.ws.onclose = () => {
//         console.log('WebSocket closed');
//       };

//       // Set up audio processing
//       this.audioContext = new AudioContext({ sampleRate: 16000 });
//       const source = this.audioContext.createMediaStreamSource(stream);
//       const processor = this.audioContext.createScriptProcessor(4096, 1, 1);

//       processor.onaudioprocess = (e) => {
//         if (this.ws?.readyState === WebSocket.OPEN) {
//           const inputData = e.inputBuffer.getChannelData(0);
//           const pcmData = this.convertToPCM16(inputData);
          
//           this.ws.send(JSON.stringify({
//             type: 'audio',
//             audio: this.arrayBufferToBase64(pcmData)
//           }));
//         }
//       };

//       source.connect(processor);
//       processor.connect(this.audioContext.destination);

//       // Store for cleanup
//       this.mediaRecorder = new MediaRecorder(stream);

//     } catch (error) {
//       console.error('Failed to start recording:', error);
//       throw error;
//     }
//   }

//   /**
//    * Stop recording and transcription
//    */
//   stopRecording(): void {
//     if (this.ws) {
//       this.ws.send(JSON.stringify({ type: 'stop' }));
//       setTimeout(() => {
//         this.ws?.close();
//         this.ws = null;
//       }, 500);
//     }

//     if (this.audioContext) {
//       this.audioContext.close();
//       this.audioContext = null;
//     }

//     if (this.mediaRecorder && this.mediaRecorder.stream) {
//       this.mediaRecorder.stream.getTracks().forEach(track => track.stop());
//       this.mediaRecorder = null;
//     }
//   }

//   /**
//    * Convert Float32Array to PCM16
//    */
//   private convertToPCM16(float32Array: Float32Array): ArrayBuffer {
//     const buffer = new ArrayBuffer(float32Array.length * 2);
//     const view = new DataView(buffer);
    
//     for (let i = 0; i < float32Array.length; i++) {
//       const s = Math.max(-1, Math.min(1, float32Array[i]));
//       view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
//     }
    
//     return buffer;
//   }

//   /**
//    * Convert ArrayBuffer to Base64
//    */
//   private arrayBufferToBase64(buffer: ArrayBuffer): string {
//     const bytes = new Uint8Array(buffer);
//     let binary = '';
//     for (let i = 0; i < bytes.byteLength; i++) {
//       binary += String.fromCharCode(bytes[i]);
//     }
//     return btoa(binary);
//   }
// }

// frontend/src/app/services/transcription.service.ts
import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface TranscriptionEvent {
  type: 'partial' | 'final' | 'complete' | 'error';
  text?: string;
  isPartial?: boolean;
  message?: string;
  timestamp?: string;
}

@Injectable({
  providedIn: 'root'
})
export class TranscriptionService {
  private ws: WebSocket | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private audioContext: AudioContext | null = null;
  private transcriptionSubject = new Subject<TranscriptionEvent>();
  private fullTranscript = '';

  constructor() {}

  /**
   * Get transcription events as observable
   */
  getTranscriptionEvents(): Observable<TranscriptionEvent> {
    return this.transcriptionSubject.asObservable();
  }

  /**
   * Start recording and transcription
   */
  async startRecording(): Promise<void> {
    try {
      // Reset full transcript
      this.fullTranscript = '';

      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          channelCount: 1,
          sampleRate: 16000
        } 
      });

      // Create WebSocket connection
      const wsUrl = environment.apiUrl.replace('http', 'ws').replace('/api', '');
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.ws?.send(JSON.stringify({ type: 'start' }));
      };

      this.ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        console.log('Received from backend:', data);
        
        // Update full transcript with final results
        if (data.type === 'final' && data.text) {
          this.fullTranscript = data.text;
        }
        
        this.transcriptionSubject.next(data);
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.transcriptionSubject.next({
          type: 'error',
          message: 'WebSocket connection error'
        });
      };

      this.ws.onclose = () => {
        console.log('WebSocket closed');
      };

      // Set up audio processing
      this.audioContext = new AudioContext({ sampleRate: 16000 });
      const source = this.audioContext.createMediaStreamSource(stream);
      const processor = this.audioContext.createScriptProcessor(4096, 1, 1);

      processor.onaudioprocess = (e) => {
        if (this.ws?.readyState === WebSocket.OPEN) {
          const inputData = e.inputBuffer.getChannelData(0);
          const pcmData = this.convertToPCM16(inputData);
          
          this.ws.send(JSON.stringify({
            type: 'audio',
            audio: this.arrayBufferToBase64(pcmData)
          }));
        }
      };

      source.connect(processor);
      processor.connect(this.audioContext.destination);

      // Store for cleanup
      this.mediaRecorder = new MediaRecorder(stream);

    } catch (error) {
      console.error('Failed to start recording:', error);
      throw error;
    }
  }

  /**
   * Stop recording and transcription
   */
  stopRecording(): void {
    if (this.ws) {
      this.ws.send(JSON.stringify({ type: 'stop' }));
      setTimeout(() => {
        this.ws?.close();
        this.ws = null;
      }, 500);
    }

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }

    if (this.mediaRecorder && this.mediaRecorder.stream) {
      this.mediaRecorder.stream.getTracks().forEach(track => track.stop());
      this.mediaRecorder = null;
    }
  }

  /**
   * Get current full transcript
   */
  getCurrentTranscript(): string {
    return this.fullTranscript;
  }

  /**
   * Convert Float32Array to PCM16
   */
  private convertToPCM16(float32Array: Float32Array): ArrayBuffer {
    const buffer = new ArrayBuffer(float32Array.length * 2);
    const view = new DataView(buffer);
    
    for (let i = 0; i < float32Array.length; i++) {
      const s = Math.max(-1, Math.min(1, float32Array[i]));
      view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
    
    return buffer;
  }

  /**
   * Convert ArrayBuffer to Base64
   */
  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }
}