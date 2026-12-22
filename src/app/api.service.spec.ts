import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../environments/environment';
import { ApiService } from './api.service';

describe('ApiService', () => {
  let service: ApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('requests live fixtures from the backend', () => {
    service.getLiveScores().subscribe();

    const request = httpMock.expectOne(
      `${environment.apiBaseUrl}/football/fixtures?live=all`
    );

    expect(request.request.method).toBe('GET');
    request.flush({ response: [] });
  });

  it('requests fixtures for tomorrow with the São Paulo timezone', () => {
    const expectedDate = new Date();
    expectedDate.setDate(expectedDate.getDate() + 1);

    service.getUpcomingGames().subscribe();

    const expectedUrl = `${environment.apiBaseUrl}/football/fixtures?date=${formatDate(expectedDate)}&timezone=America/Sao_Paulo`;
    const request = httpMock.expectOne(expectedUrl);

    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('date')).toBe(formatDate(expectedDate));
    expect(request.request.params.get('timezone')).toBe('America/Sao_Paulo');
    request.flush({ response: [] });
  });

  it('requests fixtures for yesterday with the São Paulo timezone', () => {
    const expectedDate = new Date();
    expectedDate.setDate(expectedDate.getDate() - 1);

    service.getRecentGames().subscribe();

    const request = httpMock.expectOne(
      (candidate) =>
        candidate.url === `${environment.apiBaseUrl}/football/fixtures`
        && candidate.params.has('date')
    );

    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('date')).toBe(formatDate(expectedDate));
    expect(request.request.params.get('timezone')).toBe('America/Sao_Paulo');
    request.flush({ response: [] });
  });
});

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}
