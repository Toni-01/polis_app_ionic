import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpHeaders,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  ServerStatus,
  ServerErrorEnum,
  ResponseWithStatusDto,
  ErrorSeverityEnum,
} from '../models/common.dto';
import { ToastController } from '@ionic/angular';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private defaultHeaders = new HttpHeaders({
    'Content-Type': 'application/json',
    Accept: 'application/json',
  });

  constructor(
    private http: HttpClient,
    private toastController: ToastController
  ) {}

  private formatErrors(error: HttpErrorResponse) {
    console.error('ApiService Error:', error);

    const clientErrorStatus: ServerStatus = {
      code: ServerErrorEnum.UNKNOWN_ERROR,
      severity:
        error.status >= 500 ? ErrorSeverityEnum.FATAL : ErrorSeverityEnum.ERROR,
      message:
        error.error?.message ||
        error.message ||
        'An unexpected error occurred.',
      action: 'Please try again later or contact support.',
    };

    this.presentErrorToast([clientErrorStatus]);

    const errorResponse: ResponseWithStatusDto = {
      status: [clientErrorStatus],
    };

    return throwError(() => errorResponse);
  }

  private async presentErrorToast(statuses: ServerStatus[]) {
    if (statuses && statuses.length > 0) {
      for (const status of statuses) {
        if (status.code === ServerErrorEnum.OK) continue;

        const toast = await this.toastController.create({
          message: `${status.message} ${status.action || ''}`,
          duration: 5000,
          color:
            status.severity === ErrorSeverityEnum.ERROR ||
            status.severity === ErrorSeverityEnum.FATAL
              ? 'danger'
              : status.severity === ErrorSeverityEnum.WARNING
              ? 'warning'
              : 'medium',
          position: 'top',
          buttons: [{ text: 'Dismiss', role: 'cancel' }],
        });
        await toast.present();
      }
    }
  }

  private handleResponse<T extends ResponseWithStatusDto>(response: T): T {
    if (response.status && response.status.length > 0) {
      const significantStatuses = response.status.filter(
        (s) => s.code !== ServerErrorEnum.OK
      );
      if (significantStatuses.length > 0) {
        this.presentErrorToast(significantStatuses);
      } else if (
        response.status.some(
          (s) => s.code === ServerErrorEnum.OK && response.status.length === 1
        )
      ) {
      }
    }
    return response;
  }

  post<T extends ResponseWithStatusDto>(
    path: string,
    body: object = {}
  ): Observable<T> {
    return this.http
      .post<T>(`${environment.apiUrl}${path}`, JSON.stringify(body), {
        headers: this.defaultHeaders,
      })
      .pipe(
        tap((response) => this.handleResponse(response)),
        catchError(this.formatErrors.bind(this))
      );
  }

  get<T extends ResponseWithStatusDto>(path: string): Observable<T> {
    return this.http
      .get<T>(`${environment.apiUrl}${path}`, { headers: this.defaultHeaders })
      .pipe(
        tap((response) => this.handleResponse(response)),
        catchError(this.formatErrors.bind(this))
      );
  }
}
