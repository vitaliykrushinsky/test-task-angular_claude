import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { Observable, Subscription, interval } from 'rxjs';
import { take } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { Country } from './shared/enum/country';
import { CheckUserResponseData, SubmitFormResponseData } from './shared/interface/responses';
import { UsernameValidatorService } from './shared/validators/username.validator.service';

const COUNTDOWN_SECONDS = 5;

function countryValidator(): ValidatorFn {
  const valid = new Set<string>(Object.values(Country));
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    return valid.has(control.value) ? null : { invalidCountry: true };
  };
}

function birthdayValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    const todayStr = new Date().toISOString().split('T')[0];
    return control.value > todayStr ? { futureDate: true } : null;
  };
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly fb = inject(FormBuilder);
  private readonly usernameValidator = inject(UsernameValidatorService);
  private readonly destroyRef = inject(DestroyRef);

  readonly maxForms = 10;
  readonly submitAttempted = signal(false);
  readonly isSubmitting = signal(false);
  readonly countdown = signal(0);
  readonly invalidFormsCount = signal(0);
  readonly forms: FormArray = this.fb.array([this.createFormGroup()]);

  private countdownSub: Subscription | null = null;

  get formGroups(): FormGroup[] {
    return this.forms.controls as FormGroup[];
  }

  constructor() {
    this.destroyRef.onDestroy(() => this.countdownSub?.unsubscribe());
  }

  ngOnInit(): void {
    this.forms.statusChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.invalidFormsCount.set(
          this.forms.controls.filter(g => g.status === 'INVALID').length,
        );
      });
  }

  addForm(): void {
    if (this.forms.length >= this.maxForms) return;
    this.forms.push(this.createFormGroup());
  }

  removeForm(index: number): void {
    this.forms.removeAt(index);
  }

  submitAll(): void {
    this.submitAttempted.set(true);
    if (this.forms.invalid) return;

    this.isSubmitting.set(true);
    this.forms.disable();
    this.countdown.set(COUNTDOWN_SECONDS);

    this.countdownSub = interval(1000)
      .pipe(take(COUNTDOWN_SECONDS))
      .subscribe({
        next: () => this.countdown.update(c => c - 1),
        complete: () => this.onCountdownComplete(),
      });
  }

  cancel(): void {
    this.countdownSub?.unsubscribe();
    this.countdownSub = null;
    this.isSubmitting.set(false);
    this.countdown.set(0);
    this.forms.enable();
  }

  checkUser(username: string): Observable<CheckUserResponseData> {
    return this.http.post<CheckUserResponseData>('/api/checkUsername', { username });
  }

  private onCountdownComplete(): void {
    const formValues = this.forms.getRawValue();

    this.http.post<SubmitFormResponseData>('/api/submitForm', { forms: formValues })
      .subscribe(res => console.log('Submit response:', res));

    this.countdownSub = null;
    this.isSubmitting.set(false);
    this.countdown.set(0);
    this.submitAttempted.set(false);
    this.forms.clear();
    this.forms.push(this.createFormGroup());
  }

  private createFormGroup(): FormGroup {
    return this.fb.group({
      country: ['', countryValidator()],
      username: ['', [], [this.usernameValidator.validate()]],
      birthday: ['', birthdayValidator()],
    });
  }
}
