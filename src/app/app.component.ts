import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { Observable } from 'rxjs';

import { CheckUserResponseData } from './shared/interface/responses';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  private readonly http = inject(HttpClient);
  private readonly fb = inject(FormBuilder);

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
    console.log('Submitting all forms:', this.forms.value);
  }

  checkUser(username: string): Observable<CheckUserResponseData> {
    return this.http.post<CheckUserResponseData>('/api/checkUsername', { username });
  }

  private createFormGroup(): FormGroup {
    return this.fb.group({
      country: [''],
      username: [''],
      birthday: [''],
    });
  }
}
