import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CreateProjectRequest, Project, UpdateProjectRequest } from '../models/project.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ApiService);

  createProject(request: CreateProjectRequest): Observable<Project> {
    return this.http.post<Project>(`${this.api.baseUrl}/projects`, request);
  }

  getProjects(): Observable<Project[]> {
    return this.http.get<Project[]>(`${this.api.baseUrl}/projects`);
  }

  getProjectById(id: string): Observable<Project> {
    return this.http.get<Project>(`${this.api.baseUrl}/projects/${id}`);
  }

  updateProject(id: string, request: UpdateProjectRequest): Observable<Project> {
    return this.http.patch<Project>(`${this.api.baseUrl}/projects/${id}`, request);
  }

  deleteProject(id: string): Observable<{ message?: string }> {
    return this.http.delete<{ message?: string }>(`${this.api.baseUrl}/projects/${id}`);
  }
}
