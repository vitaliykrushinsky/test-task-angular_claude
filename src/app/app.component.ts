import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AbstractControl, FormArray, FormBuilder, FormGroup, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Observable } from 'rxjs';

import { Country } from './shared/enum/country';
import { CheckUserResponseData } from './shared/interface/responses';

function countryValidator(): ValidatorFn {
  const valid = new Set<string>(Object.values(Country));
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    return valid.has(control.value) ? null : { invalidCountry: true };
  };
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  private readonly http = inject(HttpClient);
  private readonly fb = inject(FormBuilder);

  readonly submitAttempted = signal(false);
  readonly forms: FormArray = this.fb.array([this.createFormGroup()]);

  get formGroups(): FormGroup[] {
    return this.forms.controls as FormGroup[];
  }

  addForm(): void {
    this.forms.push(this.createFormGroup());
  }

  removeForm(index: number): void {
    this.forms.removeAt(index);
  }

  submitAll(): void {
    this.submitAttempted.set(true);
    if (this.forms.invalid) return;
    console.log('Submitting all forms:', this.forms.value);
  }

  checkUser(username: string): Observable<CheckUserResponseData> {
    return this.http.post<CheckUserResponseData>('/api/checkUsername', { username });
  }

  private createFormGroup(): FormGroup {
    return this.fb.group({
      country: ['', countryValidator()],
      username: [''],
      birthday: [''],
    });
  }
}
