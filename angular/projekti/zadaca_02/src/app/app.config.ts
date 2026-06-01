import {
  ApplicationConfig,
  provideAppInitializer,
  inject,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

import { KonfiguratorService } from './servisi/konfigurator';
import { APP_CONF } from './servisi/konfiguracija';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),

    provideAppInitializer(() => inject(KonfiguratorService).load()),
    { provide: APP_CONF, useFactory: () => inject(KonfiguratorService).value },
  ],
};
