import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home').then(m => m.HomeComponent) },
  { path: 'simulado', loadComponent: () => import('./pages/simulation/simulation').then(m => m.SimulationComponent) },
  { path: 'historico', loadComponent: () => import('./pages/history/history').then(m => m.HistoryComponent) },
  { path: 'ranking', loadComponent: () => import('./pages/ranking/ranking').then(m => m.RankingComponent) },
  { path: 'duelo', loadComponent: () => import('./pages/duel/duel').then(m => m.DuelComponent) },
  { path: 'iframe-container', loadComponent: () => import('./pages/iframe-container/iframe-container').then(m => m.IframeContainerPage) },
  { path: 'paywall-suporte', loadComponent: () => import('./pages/paywall-suporte/paywall-suporte').then(m => m.PaywallSuporteComponent) },
  { path: 'paywall-total', loadComponent: () => import('./pages/paywall-total/paywall-total').then(m => m.PaywallTotalComponent) },
  { path: '**', redirectTo: '' }
];
