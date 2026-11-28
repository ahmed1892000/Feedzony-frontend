import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Project } from '../../core/models/project.model';
import { ApiService } from '../../core/services/api.service';
import { ProjectService } from '../../core/services/project.service';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [DatePipe, ReactiveFormsModule, RouterLink],
  templateUrl: './project-detail.component.html',
  styleUrl: './project-detail.component.css',
})
export class ProjectDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly projectService = inject(ProjectService);
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);

  readonly project = signal<Project | null>(null);
  readonly isLoading = signal(true);
  readonly isEditing = signal(false);
  readonly isSaving = signal(false);
  readonly isDeleting = signal(false);
  readonly copied = signal(false);
  readonly errorMessage = signal('');

  readonly editForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    businessName: ['', Validators.required],
    description: '',
    collectCustomerName: [true],
    collectCustomerEmail: [true],
    requireVerification: [false],
    allowAnonymous: [false],
  });

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.load(id);
  }

  load(id: string): void {
    this.projectService.getProjectById(id).subscribe({
      next: (project) => {
        this.project.set(project);
        this.editForm.patchValue({
          name: project.name,
          businessName: project.businessName,
          description: project.description ?? '',
          collectCustomerName: project.form?.collectCustomerName ?? true,
          collectCustomerEmail: project.form?.collectCustomerEmail ?? true,
          requireVerification: project.form?.requireVerification ?? false,
          allowAnonymous: project.form?.allowAnonymous ?? false,
        });
        this.isLoading.set(false);
      },
      error: (error: unknown) => {
        this.errorMessage.set(this.api.getErrorMessage(error));
        this.isLoading.set(false);
      },
    });
  }

  publicUrl(): string {
    const project = this.project();
    return project?.publicSlug && project.publicSlug !== 'undefined'
      ? `${window.location.origin}/feedback/${project.publicSlug}`
      : '';
  }

  copy(): void {
    const url = this.publicUrl();
    if (!url) {
      this.errorMessage.set('This project has no public feedback link yet.');
      return;
    }
    if (!navigator.clipboard?.writeText) {
      this.errorMessage.set('Clipboard access is unavailable. Please copy the public link manually.');
      return;
    }
    navigator.clipboard.writeText(url).then(
      () => {
        this.copied.set(true);
        window.setTimeout(() => this.copied.set(false), 2000);
      },
      () => this.errorMessage.set('Could not copy the public link. Please copy it manually.'),
    );
  }

  save(): void {
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }
    const project = this.project();
    if (!project || this.isSaving()) return;
    const value = this.editForm.getRawValue();
    this.isSaving.set(true);
    this.errorMessage.set('');
    this.projectService
      .updateProject(project.id, { ...value, description: value.description || undefined })
      .subscribe({
        next: (updated) => {
          this.project.set(updated);
          this.isEditing.set(false);
          this.isSaving.set(false);
        },
        error: (error: unknown) => {
          this.errorMessage.set(this.api.getErrorMessage(error));
          this.isSaving.set(false);
        },
      });
  }

  deleteProject(): void {
    const project = this.project();
    if (!project || this.isDeleting() || !window.confirm(`Delete "${project.name}"?`)) return;
    this.isDeleting.set(true);
    this.projectService.deleteProject(project.id).subscribe({
      next: () => this.router.navigate(['/projects']),
      error: (error: unknown) => {
        this.errorMessage.set(this.api.getErrorMessage(error));
        this.isDeleting.set(false);
      },
    });
  }
}
