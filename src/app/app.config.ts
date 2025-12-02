import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),

    // 🔥 Necesario para Standalone Components + Routing
    provideRouter(routes, withComponentInputBinding()),

    // 🔥 NECESARIO para ProductService y llamadas a la API
    provideHttpClient(),

    // Opcional (SSR)
    provideClientHydration(withEventReplay())
  ]
};
