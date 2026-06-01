import { Injectable } from '@angular/core';
import { KonfiguracijaI } from './konfiguracija';

@Injectable({ providedIn: 'root' })
export class KonfiguratorService {
  private config?: KonfiguracijaI;

  async load(): Promise<void> {
    const res = await fetch('/config.json');
    const cfg = (await res.json()) as KonfiguracijaI;

    cfg.restServis = cfg.restServis.trim().replace(/\/+$/, '');

    this.config = cfg;
  }

  get value(): KonfiguracijaI {
    if (!this.config) throw new Error('Konfiguracija nije učitana!');
    return this.config;
  }
}
