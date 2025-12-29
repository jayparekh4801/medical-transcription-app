// frontend/src/app/app.component.ts
import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RecorderComponent } from './components/recorder/recorder';
import { SummaryComponent } from './components/summary/summary';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RecorderComponent, SummaryComponent],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  @ViewChild(SummaryComponent) summaryComponent!: SummaryComponent;
  
  currentTranscript: string = '';
  showSummary: boolean = false;

  /**
   * Handle transcript completion
   */
  onTranscriptComplete(transcript: string): void {
    this.currentTranscript = transcript;
    this.showSummary = true;
    
    // Trigger summary generation
    setTimeout(() => {
      this.summaryComponent.generateSummary();
    }, 100);
  }

  /**
   * Start a new recording session
   */
  startNewSession(): void {
    this.currentTranscript = '';
    this.showSummary = false;
  }
}