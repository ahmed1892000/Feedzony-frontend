import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Project } from '../../core/models/project.model';
import { ApiService } from '../../core/services/api.service';
import { ProjectService } from '../../core/services/project.service';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [DatePipe, RouterLink],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.css',
})
export class ProjectsComponent {
  private readonly projectService = inject(ProjectService);
  private readonly api = inject(ApiService);

  readonly projects = signal<Project[]>([]);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');
  readonly copiedId = signal('');

  constructor() {
    this.load();
  }

  load(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.projectService.getProjects().subscribe({
      next: (projects) => {
        this.projects.set(projects);
        this.isLoading.set(false);
      },
      error: (error: unknown) => {
        this.errorMessage.set(this.api.getErrorMessage(error));
        this.isLoading.set(false);
      },
    });
  }

  feedbackCount(project: Project): number {
    return project._count?.feedbacks ?? project.feedbackCount ?? 0;
  }

  publicUrl(project: Project): string {
    if (!project.publicSlug || project.publicSlug === 'undefined') return '';
    return `${window.location.origin}/feedback/${project.publicSlug}`;
  }

  copy(project: Project): void {
    const url = this.publicUrl(project);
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
        this.copiedId.set(project.id);
        window.setTimeout(() => this.copiedId.set(''), 2000);
      },
      () => this.errorMessage.set('Could not copy the public link. Please copy it manually.'),
    );
  }

  deleteProject(project: Project): void {
    if (!window.confirm(`Delete "${project.name}"? This cannot be undone.`)) return;
    this.projectService.deleteProject(project.id).subscribe({
      next: () => this.load(),
      error: (error: unknown) => this.errorMessage.set(this.api.getErrorMessage(error)),
    });
  }
}
