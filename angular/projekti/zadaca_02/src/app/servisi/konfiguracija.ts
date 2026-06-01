import { InjectionToken } from '@angular/core';

export interface KonfiguracijaI {
  restServis: string;
}

export const APP_CONF = new InjectionToken<KonfiguracijaI>('APP_CONF');
