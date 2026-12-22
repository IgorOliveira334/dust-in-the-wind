import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);

  private readonly url = `${environment.apiBaseUrl}/football/fixtures`;

  private getSaoPauloDate(offsetDays = 0): string {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(new Date());

    const part = (type: Intl.DateTimeFormatPartTypes) =>
      parts.find(item => item.type === type)?.value ?? '';

    // Faz a soma no calendário de São Paulo, independentemente do fuso do aparelho.
    const target = new Date(Date.UTC(
      Number(part('year')),
      Number(part('month')) - 1,
      Number(part('day')) + offsetDays
    ));

    const year = target.getUTCFullYear();
    const month = String(target.getUTCMonth() + 1).padStart(2, '0');
    const day = String(target.getUTCDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  getLiveScores() {
    return this.http.get<any>(`${this.url}?live=all`);
  }

  // Partidas de amanhã no calendário de São Paulo.
  getUpcomingGames() {
    const date = this.getSaoPauloDate(1);

    return this.http.get<any>(
      `${this.url}?date=${date}&timezone=America/Sao_Paulo`
    );
  }

  // Partidas de ontem no calendário de São Paulo.
  getRecentGames() {
    const date = this.getSaoPauloDate(-1);

    return this.http.get<any>(
      `${this.url}?date=${date}&timezone=America/Sao_Paulo`
    );
  }
}
