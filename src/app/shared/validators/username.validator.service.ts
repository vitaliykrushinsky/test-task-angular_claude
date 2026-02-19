import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
import { Observable, of, timer } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';

import { CheckUserResponseData } from '../interface/responses';

@Injectable({ providedIn: 'root' })
export class UsernameValidatorService {
  private readonly http = inject(HttpClient);

  validate(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      if (!control.value) return of(null);
      return timer(500).pipe(
        switchMap(() =>
          this.http.post<CheckUserResponseData>('/api/checkUsername', { username: control.value })
        ),
        map(res => (res.isAvailable ? null : { usernameTaken: true })),
        catchError(() => of(null)),
      );
    };
  }
}
