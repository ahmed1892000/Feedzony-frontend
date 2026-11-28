import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ProjectService } from './project.service';

describe('ProjectService', () => {
  let service: ProjectService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProjectService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ProjectService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads projects from the configured API', () => {
    service.getProjects().subscribe((projects) => expect(projects).toEqual([]));
    http.expectOne('http://localhost:3000/api/v1/projects').flush([]);
  });

  it('creates, updates, reads, and deletes projects through their API routes', () => {
    const request = {
      name: 'Customer feedback',
      businessName: 'Feedzony',
      collectCustomerName: true,
      collectCustomerEmail: true,
      requireVerification: false,
      allowAnonymous: false,
    };

    service.createProject(request).subscribe();
    const create = http.expectOne('http://localhost:3000/api/v1/projects');
    expect(create.request.method).toBe('POST');
    expect(create.request.body).toEqual(request);
    create.flush({});

    service.getProjectById('project-1').subscribe();
    expect(http.expectOne('http://localhost:3000/api/v1/projects/project-1').request.method).toBe('GET');

    service.updateProject('project-1', { name: 'Updated name' }).subscribe();
    const update = http.expectOne('http://localhost:3000/api/v1/projects/project-1');
    expect(update.request.method).toBe('PATCH');
    expect(update.request.body).toEqual({ name: 'Updated name' });
    update.flush({});

    service.deleteProject('project-1').subscribe();
    const remove = http.expectOne('http://localhost:3000/api/v1/projects/project-1');
    expect(remove.request.method).toBe('DELETE');
    remove.flush({});
  });
});
