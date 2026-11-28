import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Project } from '../../core/models/project.model';
import { ApiService } from '../../core/services/api.service';
import { ProjectService } from '../../core/services/project.service';
import { SubscriptionPanelComponent } from '../../features/billing/components/subscription-panel/subscription-panel.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe, RouterLink, SubscriptionPanelComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  private readonly projectService = inject(ProjectService);
  private readonly api = inject(ApiService);

  readonly projects = signal<Project[]>([]);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');
  readonly recentProjects = computed(() =>
    [...this.projects()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
  );
  readonly totalFeedback = computed(() =>
    this.projects().reduce(
      (sum, project) =>
        sum + (project._count?.feedbacks ?? project.feedbackCount ?? 0),
      0,
    ),
  );

  constructor() {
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
}
