import { Injectable, ServiceUnavailableException } from '@nestjs/common';

type ApiEnvelope<T> = { status?: { code?: number }; data?: T };
type Division = { division: string; divisionbn?: string; coordinates?: string };
type District = { district: string; upazilla: string[]; coordinates?: string };

const API_BASE = 'https://bdapis.com/api/v1.2';
const CACHE_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class LocationsService {
  private divisionsCache?: { expiresAt: number; value: Division[] };
  private readonly divisionCache = new Map<string, { expiresAt: number; value: District[] }>();

  async divisions() {
    if (this.divisionsCache && this.divisionsCache.expiresAt > Date.now()) return this.divisionsCache.value;
    const value = await this.request<Division[]>('/divisions');
    this.divisionsCache = { expiresAt: Date.now() + CACHE_MS, value };
    return value;
  }

  async division(name: string) {
    const divisions = await this.divisions();
    const selected = divisions.find((item) => item.division.toLowerCase() === name.trim().toLowerCase());
    if (!selected) return [];
    const key = selected.division.toLowerCase();
    const cached = this.divisionCache.get(key);
    if (cached && cached.expiresAt > Date.now()) return cached.value;
    const value = await this.request<District[]>(`/division/${encodeURIComponent(selected.division)}`);
    this.divisionCache.set(key, { expiresAt: Date.now() + CACHE_MS, value });
    return value;
  }

  private async request<T>(path: string): Promise<T> {
    try {
      const response = await fetch(`${API_BASE}${path}`, { signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw new Error(`BDAPIS returned HTTP ${response.status}`);
      const body = await response.json() as ApiEnvelope<T>;
      if (body.status?.code !== 200 || !Array.isArray(body.data)) throw new Error('BDAPIS returned an invalid location response');
      return body.data;
    } catch {
      throw new ServiceUnavailableException('Bangladesh location data is temporarily unavailable. Please try again.');
    }
  }
}
