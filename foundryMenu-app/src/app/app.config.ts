import { APP_INITIALIZER, ApplicationConfig, PLATFORM_ID, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { adminAuthInterceptor } from './core/interceptors/admin-auth.interceptor';
import { MenuStoreService } from './core/services/menu-store.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    provideHttpClient(withFetch(), withInterceptors([adminAuthInterceptor])),
    {
      provide: APP_INITIALIZER,
      multi: true,
      deps: [MenuStoreService, PLATFORM_ID],
      useFactory: (menuStore: MenuStoreService, platformId: object) => () =>
        isPlatformBrowser(platformId) ? menuStore.loadCatalog() : Promise.resolve()
    }
  ]
};
