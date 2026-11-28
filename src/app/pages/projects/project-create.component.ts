import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { ProjectService } from '../../core/services/project.service';

@Component({
  selector: 'app-project-create',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './project-create.component.html',
  styleUrl: './project-create.component.css',
})
export class ProjectCreateComponent {
  private readonly fb = inject(FormBuilder);
  private readonly projectService = inject(ProjectService);
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);

  readonly isSubmitting = signal(false);
  readonly errorMessage = signal('');

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(120)]],
    businessName: ['', [Validators.required, Validators.maxLength(120)]],
    description: ['', Validators.maxLength(1000)],
    collectCustomerName: [true],
    collectCustomerEmail: [true],
    requireVerification: [false],
    allowAnonymous: [false],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.isSubmitting.set(true);
    this.errorMessage.set('');
    const value = this.form.getRawValue();
    this.projectService.createProject({
      ...value,
      description: value.description || undefined,
    }).subscribe({
      next: (project) => this.router.navigate(['/projects', project.id]),
      error: (error: unknown) => {
        this.errorMessage.set(this.api.getErrorMessage(error, 'Project creation failed.'));
        this.isSubmitting.set(false);
      },
    });
  }
}
