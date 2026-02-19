import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NgbTypeaheadModule } from '@ng-bootstrap/ng-bootstrap';
import { Observable } from 'rxjs';
import { debounceTime, distinctUntilChanged, map } from 'rxjs/operators';

import { Country } from '../shared/enum/country';
import { ValidationMessageDirective } from '../shared/directives/validation-message.directive';

@Component({
  selector: 'app-form-card',
  standalone: true,
  imports: [ReactiveFormsModule, NgbTypeaheadModule, ValidationMessageDirective],
  templateUrl: './form-card.component.html',
  styleUrl: './form-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormCardComponent {
  readonly cardForm = input.required<FormGroup>();
  readonly cardIndex = input.required<number>();
  readonly submitAttempted = input(false);
  readonly isSubmitting = input(false);
  readonly remove = output<void>();

  private readonly countries = Object.values(Country);

  readonly searchCountry = (text$: Observable<string>): Observable<string[]> =>
    text$.pipe(
      debounceTime(150),
      distinctUntilChanged(),
      map(term =>
        term.length === 0
          ? []
          : this.countries.filter(c => c.toLowerCase().includes(term.toLowerCase()))
      )
    );
}
