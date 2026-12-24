import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { appConfig } from './app/app.config';
import { captureInstallReferrer } from './app/install-referrer';

// Não usar await: a captura do referrer não pode atrasar o startup do app
captureInstallReferrer();

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
