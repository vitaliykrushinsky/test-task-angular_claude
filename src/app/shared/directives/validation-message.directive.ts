import {
  DestroyRef,
  Directive,
  ElementRef,
  OnDestroy,
  OnInit,
  Renderer2,
  effect,
  inject,
  input,
} from '@angular/core';
import { NgControl } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Directive({
  selector: '[appValidationMessage]',
  standalone: true,
})
export class ValidationMessageDirective implements OnInit, OnDestroy {
  readonly appValidationMessage = input.required<string>();
  readonly submitAttempted = input(false);

  private readonly ngControl = inject(NgControl, { self: true, optional: true });
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);
  private readonly destroyRef = inject(DestroyRef);

  private errorEl: HTMLElement | null = null;

  constructor() {
    effect(() => {
      this.updateState();
    });
  }

  ngOnInit(): void {
    this.ngControl?.statusChanges
      ?.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.updateState());
  }

  ngOnDestroy(): void {
    this.removeErrorElement();
  }

  private get showError(): boolean {
    const ctrl = this.ngControl?.control;
    if (!ctrl || ctrl.status === 'PENDING') return false;
    return ctrl.invalid && (ctrl.touched || this.submitAttempted());
  }

  private updateState(): void {
    if (this.showError) {
      this.renderer.addClass(this.el.nativeElement, 'is-invalid');
      this.createErrorElement();
    } else {
      this.renderer.removeClass(this.el.nativeElement, 'is-invalid');
      this.removeErrorElement();
    }
  }

  private createErrorElement(): void {
    if (this.errorEl) return;
    this.errorEl = this.renderer.createElement('div') as HTMLElement;
    this.renderer.addClass(this.errorEl, 'invalid-feedback');
    this.renderer.addClass(this.errorEl, 'd-block');
    this.renderer.setAttribute(this.errorEl, 'role', 'alert');
    this.renderer.appendChild(this.errorEl, this.renderer.createText(this.appValidationMessage()));

    const parent = this.renderer.parentNode(this.el.nativeElement);
    this.renderer.insertBefore(parent, this.errorEl, this.el.nativeElement.nextSibling);
  }

  private removeErrorElement(): void {
    if (!this.errorEl) return;
    this.renderer.removeChild(this.renderer.parentNode(this.el.nativeElement), this.errorEl);
    this.errorEl = null;
  }
}
