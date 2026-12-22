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

  it('requests fixtures for tomorrow using the São Paulo calendar date', () => {
    service.getUpcomingGames().subscribe();

    const expectedUrl = `${environment.apiBaseUrl}/football/fixtures?date=${dateInSaoPaulo(1)}&timezone=America/Sao_Paulo`;
    const request = httpMock.expectOne(expectedUrl);

    expect(request.request.method).toBe('GET');
    expect(request.request.urlWithParams).toBe(expectedUrl);
    request.flush({ response: [] });
  });

  it('requests fixtures for yesterday using the São Paulo calendar date', () => {
    service.getRecentGames().subscribe();

    const expectedUrl = `${environment.apiBaseUrl}/football/fixtures?date=${dateInSaoPaulo(-1)}&timezone=America/Sao_Paulo`;
    const request = httpMock.expectOne(expectedUrl);

    expect(request.request.method).toBe('GET');
    expect(request.request.urlWithParams).toBe(expectedUrl);
    request.flush({ response: [] });
  });
});

function dateInSaoPaulo(offsetDays: number): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());

  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find(item => item.type === type)?.value ?? '';

  const date = new Date(Date.UTC(
    Number(part('year')),
    Number(part('month')) - 1,
    Number(part('day')) + offsetDays
  ));

  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}
