// frontend/src/app/services/summary.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { MedicalSummary } from '../models/summary';

@Injectable({
  providedIn: 'root'
})
export class SummaryService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  /**
   * Generate medical summary from transcript
   */
  generateSummary(transcript: string): Observable<{ success: boolean; summary: MedicalSummary; timestamp: string }> {
    return this.http.post<{ success: boolean; summary: MedicalSummary; timestamp: string }>(
      `${this.apiUrl}/summary`,
      { transcript }
    );
  }

  /**
   * Export summary to DOCX
   */
  exportToDocx(summary: MedicalSummary): Observable<Blob> {
    return this.http.post(
      `${this.apiUrl}/export`,
      { summary },
      { 
        responseType: 'blob',
        observe: 'body'
      }
    );
  }
}