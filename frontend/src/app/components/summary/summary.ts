// frontend/src/app/components/summary/summary.component.ts
import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SummaryService } from '../../services/summary';
import { MedicalSummary } from '../../models/summary';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-summary',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './summary.html',
  styleUrls: ['./summary.css']
})
export class SummaryComponent {
  @Input() transcript: string = '';
  
  summary: MedicalSummary | null = null;
  isGenerating = false;
  isExporting = false;
  errorMessage = '';

  constructor(private summaryService: SummaryService, private cdr: ChangeDetectorRef) {}

  /**
   * Generate summary from transcript
   */
  generateSummary(): void {
    if (!this.transcript.trim()) {
      this.errorMessage = 'No transcript available to generate summary';
      return;
    }

    this.isGenerating = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.summaryService.generateSummary(this.transcript).subscribe({
      next: (response) => {
        this.summary = response.summary;
        this.isGenerating = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Summary generation error:', error);
        this.errorMessage = 'Failed to generate summary. Please try again.';
        this.isGenerating = false;
      }
    });
  }

  /**
   * Export summary to DOCX
   */
  exportToDocx(): void {
    if (!this.summary) {
      this.errorMessage = 'No summary available to export';
      return;
    }

    this.isExporting = true;
    this.errorMessage = '';

    this.summaryService.exportToDocx(this.summary).subscribe({
      next: (blob) => {
        const fileName = `medical-summary-${new Date().getTime()}.docx`;
        saveAs(blob, fileName);
        this.isExporting = false;
      },
      error: (error) => {
        console.error('Export error:', error);
        this.errorMessage = 'Failed to export document. Please try again.';
        this.isExporting = false;
      }
    });
  }
}