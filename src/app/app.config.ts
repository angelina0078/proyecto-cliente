// app/app.config.ts

import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
// Importa withFetch aquí:
import { provideHttpClient, withFetch } from '@angular/common/http'; 
import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),

    // 🔥 Necesario para Standalone Components + Routing
    provideRouter(routes, withComponentInputBinding()),

    // 🔥 MODIFICACIÓN CLAVE: AÑADIMOS withFetch()
    provideHttpClient(withFetch()), 

    // Opcional (SSR)
    provideClientHydration(withEventReplay())
  ]
};