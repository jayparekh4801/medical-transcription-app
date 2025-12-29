// // frontend/src/app/components/recorder/recorder.component.ts
// import { Component, OnDestroy, Output, EventEmitter } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';
// import { TranscriptionService, TranscriptionEvent } from '../../services/transcription';
// import { Subscription } from 'rxjs';

// @Component({
//   selector: 'app-recorder',
//   standalone: true,
//   imports: [CommonModule, FormsModule],
//   templateUrl: './recorder.html',
//   styleUrls: ['./recorder.css']
// })
// export class RecorderComponent implements OnDestroy {
//   @Output() transcriptComplete = new EventEmitter<string>();

//   isRecording = false;
//   transcript = '';
//   currentTranscript = '';
//   errorMessage = '';
//   private transcriptionSubscription?: Subscription;

//   constructor(private transcriptionService: TranscriptionService) {}

//   /**
//    * Start recording
//    */
//   async startRecording(): Promise<void> {
//     try {
//       this.errorMessage = '';
//       this.transcript = '';
//       this.currentTranscript = '';
//       this.isRecording = true;

//       // Subscribe to transcription events
//       this.transcriptionSubscription = this.transcriptionService
//         .getTranscriptionEvents()
//         .subscribe({
//           next: (event: TranscriptionEvent) => {
//             this.handleTranscriptionEvent(event);
//           },
//           error: (error) => {
//             console.error('Transcription error:', error);
//             this.errorMessage = 'Transcription error occurred';
//             this.isRecording = false;
//           }
//         });

//       // Start recording
//       await this.transcriptionService.startRecording();

//     } catch (error) {
//       console.error('Failed to start recording:', error);
//       this.errorMessage = 'Failed to access microphone. Please check permissions.';
//       this.isRecording = false;
//     }
//   }

//   /**
//    * Stop recording
//    */
//   stopRecording(): void {
//     this.isRecording = false;
//     this.transcriptionService.stopRecording();
    
//     if (this.transcriptionSubscription) {
//       this.transcriptionSubscription.unsubscribe();
//     }
//   }

//   /**
//    * Handle transcription events
//    */
//   private handleTranscriptionEvent(event: TranscriptionEvent): void {
//     switch (event.type) {
//       case 'transcription':
//         if (event.text) {
//           this.currentTranscript = event.text;
//           // Update full transcript
//           if (!event.isPartial) {
//             this.transcript = this.currentTranscript;
//           }
//         }
//         break;

//       case 'complete':
//         console.log('Transcription completed');
//         break;

//       case 'error':
//         this.errorMessage = event.message || 'An error occurred';
//         this.isRecording = false;
//         break;
//     }
//   }

//   /**
//    * Submit transcript for summary generation
//    */
//   submitTranscript(): void {
//     if (this.transcript.trim()) {
//       this.transcriptComplete.emit(this.transcript);
//     }
//   }

//   /**
//    * Reset and start fresh
//    */
//   startFresh(): void {
//     this.transcript = '';
//     this.currentTranscript = '';
//     this.errorMessage = '';
//   }

//   ngOnDestroy(): void {
//     if (this.transcriptionSubscription) {
//       this.transcriptionSubscription.unsubscribe();
//     }
//     if (this.isRecording) {
//       this.stopRecording();
//     }
//   }
// }

// frontend/src/app/components/recorder/recorder.component.ts
import { Component, OnDestroy, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranscriptionService, TranscriptionEvent } from '../../services/transcription';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-recorder',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './recorder.html',
  styleUrls: ['./recorder.css']
})
export class RecorderComponent implements OnDestroy {
  @Output() transcriptComplete = new EventEmitter<string>();

  isRecording = false;
  finalTranscript = '';      // Confirmed text (green)
  partialTranscript = '';    // Being spoken (gray)
  fullTranscript = '';       // Complete text after stopping
  errorMessage = '';
  displayTranscript = '';
  baseTranscript = '';
  private transcriptionSubscription?: Subscription;

  constructor(private transcriptionService: TranscriptionService, private cdr: ChangeDetectorRef) {}

  /**
   * Start recording
   */
  async startRecording(): Promise<void> {
    try {
      this.errorMessage = '';
      this.finalTranscript = '';
      this.partialTranscript = '';
      this.fullTranscript = '';
      this.displayTranscript = '';
      this.baseTranscript = '';
      this.isRecording = true;

      // Subscribe to transcription events
      this.transcriptionSubscription = this.transcriptionService
        .getTranscriptionEvents()
        .subscribe({
          next: (event: TranscriptionEvent) => {
            this.handleTranscriptionEvent(event);
            this.cdr.detectChanges();
            // console.log(this.partialTranscript)
          },
          error: (error) => {
            console.error('Transcription error:', error);
            this.errorMessage = 'Transcription error occurred';
            this.isRecording = false;
            this.cdr.detectChanges();
          }
        });

      // Start recording
      await this.transcriptionService.startRecording();

    } catch (error) {
      console.error('Failed to start recording:', error);
      this.errorMessage = 'Failed to access microphone. Please check permissions.';
      this.isRecording = false;
    }
  }

  /**
   * Stop recording
   */
  stopRecording(): void {
    this.isRecording = false;
    this.transcriptionService.stopRecording();
    
    if (this.transcriptionSubscription) {
      this.transcriptionSubscription.unsubscribe();
    }

    // Get final transcript
    // const transcript = this.transcriptionService.getCurrentTranscript();
    // if (transcript) {
    //   this.fullTranscript = transcript;
    // } else if (this.finalTranscript) {
    //   this.fullTranscript = this.finalTranscript;
    // }

    this.fullTranscript = this.displayTranscript

    // Clear real-time display
    this.finalTranscript = '';
    this.partialTranscript = '';
  }

  /**
   * Handle transcription events
   */
  private handleTranscriptionEvent(event: TranscriptionEvent): void {
    console.log('Transcription event:', event.type, event.text);

    switch (event.type) {
      case 'partial':
        // Partial/interim transcription - currently being spoken (gray)
        if (event.text) {
          this.partialTranscript = event.text;
          this.displayTranscript = this.baseTranscript + this.partialTranscript;
        }
        break;

      case 'final':
        // Final confirmed transcription (green)
        if (event.text) {
          this.displayTranscript = this.baseTranscript + event.text;
          this.baseTranscript = this.displayTranscript;
          // this.finalTranscript = event.text;
          this.partialTranscript = ''; // Clear partial since it's now final
        }
        break;

      case 'complete':
        console.log('Transcription completed');
        break;

      case 'error':
        this.errorMessage = event.message || 'An error occurred';
        this.isRecording = false;
        break;
    }
  }

  /**
   * Submit transcript for summary generation
   */
  submitTranscript(): void {
    if (this.fullTranscript.trim()) {
      this.transcriptComplete.emit(this.fullTranscript);
    }
  }

  /**
   * Reset and start fresh
   */
  startFresh(): void {
    this.finalTranscript = '';
    this.partialTranscript = '';
    this.fullTranscript = '';
    this.errorMessage = '';
  }

  ngOnDestroy(): void {
    if (this.transcriptionSubscription) {
      this.transcriptionSubscription.unsubscribe();
    }
    if (this.isRecording) {
      this.stopRecording();
    }
  }
}