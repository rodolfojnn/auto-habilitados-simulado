import { Component, ChangeDetectionStrategy, signal, computed, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { AppStoreService } from '../../app-store.service';
import { VideoPromoModal } from '../../components/video-promo-modal/video-promo-modal';

interface OtherAppItem {
  name: string;
  subtitle: string;
  logo: string;
  android: string;
  ios: string;
  iconBg: string;
}

interface SimulationResult {
  score: number;
  approved: boolean;
}

interface OnboardingAnswers {
  simulations?: SimulationResult[];
}

const OTHER_APPS: OtherAppItem[] = [
  {
    name: 'Dirigir Agora',
    subtitle: 'Veja preços de aulas práticas',
    logo: 'assets/loja/dirigir-loja.webp',
    android: 'https://play.google.com/store/apps/details?id=br.com.dirigiragora',
    ios: 'https://apps.apple.com/br/app/dirigir-agora-cnh-do-brasil/id6801734923',
    iconBg: 'bg-black'
  },
  {
    name: 'Psicotécnico',
    subtitle: 'Treine o exame psicológico',
    logo: 'assets/loja/psicotecnico-loja.webp',
    android: 'https://play.google.com/store/apps/details?id=br.com.psicotecnico.cnh.brasil',
    ios: 'https://apps.apple.com/br/app/psicotecnico-cnh-do-brasil/id6837783549',
    iconBg: 'bg-white border border-slate-200 dark:border-white/10'
  },
  {
    name: 'Exame Prático',
    subtitle: 'Treine a prova de direção',
    logo: 'assets/loja/exame-pratico-loja.webp',
    android: 'https://play.google.com/store/apps/details?id=br.com.examepratico.app',
    ios: 'https://apps.apple.com/br/app/exame-pratico-cnh-do-brasil/id6835520583',
    iconBg: 'bg-[#121619]'
  }
];

@Component({
  selector: 'app-home',
  imports: [RouterLink, MatIconModule, VideoPromoModal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-full bg-[#f4f7f8] dark:bg-slate-950 font-sans">
      <div class="px-4 sm:px-5 pt-4 pb-8 max-w-lg mx-auto w-full flex flex-col gap-3.5">

        <!-- Header -->
        <header class="flex items-center gap-3 px-0.5 pb-1">
          <div class="shrink-0 h-10 flex items-center">
            <img
              src="assets/logo-simulado-light-side.png"
              alt="CNH do Brasil Simulado"
              class="h-9 w-auto object-contain dark:hidden"
            />
            <img
              src="assets/logo-simulado-dark-side.png"
              alt="CNH do Brasil Simulado"
              class="hidden dark:block h-9 w-auto object-contain"
            />
          </div>

          <div class="w-px h-9 bg-slate-300 dark:bg-slate-700 shrink-0"></div>

          <div class="min-w-0 flex flex-col">
            <h1 class="text-[17px] font-extrabold text-slate-900 dark:text-white leading-tight truncate">
              Simulado Oficial de Prova
            </h1>
            <p class="text-[12.5px] font-medium text-slate-600 dark:text-slate-400 leading-tight mt-0.5 truncate">
              Preparação para a prova teórica
            </p>
          </div>
        </header>

        <!-- Hero Card: Simulado Oficial de Prova -->
        <section
          class="relative overflow-hidden rounded-[26px] border border-emerald-200/70 dark:border-emerald-500/20 shadow-[0_6px_24px_rgba(16,185,129,0.08)] dark:shadow-none px-5 pt-5 pb-5 bg-gradient-to-br from-white via-[#f3fcf6] to-[#c9f0d6] dark:from-slate-900 dark:via-emerald-950/60 dark:to-emerald-900/40"
        >
          <!-- Soft Radial Glow -->
          <div class="pointer-events-none absolute -top-10 -right-10 w-56 h-56 rounded-full bg-emerald-300/35 dark:bg-emerald-500/15 blur-2xl"></div>

          <!-- Decorative CNH Card Illustration -->
          <div
            aria-hidden="true"
            class="pointer-events-none absolute top-11 -right-4 w-[148px] h-[98px] rounded-[18px] bg-white/75 dark:bg-emerald-950/60 border-[5px] border-[#52d17a] dark:border-emerald-400/70 shadow-lg shadow-emerald-500/10 rotate-[-6deg] flex items-center gap-3 px-3.5"
          >
            <div class="flex flex-col items-center justify-center shrink-0">
              <div class="w-6 h-6 rounded-full bg-[#52d17a] dark:bg-emerald-400/80 mb-1"></div>
              <div class="w-10 h-5 rounded-t-full bg-[#52d17a] dark:bg-emerald-400/80"></div>
            </div>
            <div class="flex-1 flex flex-col gap-2.5 pr-2">
              <div class="h-2.5 rounded-full bg-[#52d17a] dark:bg-emerald-400/80 w-full"></div>
              <div class="h-2.5 rounded-full bg-[#72dc93] dark:bg-emerald-400/60 w-5/6"></div>
              <div class="h-2.5 rounded-full bg-[#92e6ac] dark:bg-emerald-400/40 w-4/5"></div>
            </div>
          </div>

          <div class="relative z-10 flex flex-col">
            <!-- Badge -->
            <span class="self-start inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e3f7ea] dark:bg-emerald-500/20 text-[#0d5f2c] dark:text-emerald-300 text-[11px] font-extrabold uppercase tracking-wider">
              <mat-icon class="material-icons !text-[15px] !w-[15px] !h-[15px] !leading-none text-[#087f35] dark:text-emerald-400">check_circle</mat-icon>
              <span>Prova teórica</span>
            </span>

            <!-- Headline -->
            <h2 class="mt-3.5 text-[28px] sm:text-[30px] leading-[1.08] font-black tracking-tight text-slate-950 dark:text-white max-w-[68%]">
              Simulado Oficial de Prova
            </h2>

            <!-- Description -->
            <p class="mt-2.5 text-[14.5px] leading-[1.35] font-medium text-slate-700 dark:text-slate-200 max-w-[66%]">
              Treine com questões da prova teórica e acompanhe sua evolução.
            </p>

            <!-- Primary CTA -->
            <a
              routerLink="/simulado"
              (click)="openGame($event, 'simulado')"
              class="mt-5 w-full h-[58px] px-4 rounded-2xl bg-[#007a2f] hover:bg-[#006627] active:scale-[0.985] text-white shadow-lg shadow-emerald-900/20 transition-all flex items-center justify-between gap-3 no-underline cursor-pointer"
            >
              <span class="w-9 h-9 rounded-full bg-white text-[#007a2f] flex items-center justify-center shrink-0 shadow-sm">
                <mat-icon class="material-icons !text-[24px] !w-6 !h-6 !leading-none translate-x-[1px]">play_arrow</mat-icon>
              </span>

              <span class="flex-1 text-center text-[19px] font-extrabold tracking-tight">
                Iniciar simulado
              </span>

              <mat-icon class="material-icons !text-[26px] !w-7 !h-7 !leading-none text-white/95 shrink-0">chevron_right</mat-icon>
            </a>
          </div>
        </section>

        <!-- Progress Card: Seu Desempenho Geral -->
        <a
          routerLink="/historico"
          class="bg-white dark:bg-slate-900 rounded-[22px] border border-slate-200/75 dark:border-white/5 shadow-[0_4px_16px_rgba(15,23,42,0.04)] dark:shadow-none px-4 py-3.5 flex flex-col gap-2.5 no-underline transition-all active:scale-[0.99] cursor-pointer"
        >
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-1.5 min-w-0">
              <mat-icon class="material-icons !text-[17px] !w-[17px] !h-[17px] !leading-none text-slate-600 dark:text-slate-400 shrink-0">schedule</mat-icon>
              <span class="text-[13.5px] font-extrabold text-slate-900 dark:text-white truncate">
                Seu Desempenho Geral
              </span>
            </div>
            <span class="text-[13px] font-semibold text-slate-700 dark:text-slate-300 tabular-nums shrink-0">
              {{ completedCount() }}/{{ goalSimulations }} simulados • {{ goalProgressPercent() }}%
            </span>
          </div>

          <div class="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              class="h-full rounded-full bg-[#087f35] dark:bg-emerald-500 transition-all duration-500"
              [style.width.%]="goalProgressPercent()"
            ></div>
          </div>

          <div class="flex items-center justify-between gap-2 text-[12.5px]">
            <span class="font-medium text-slate-700 dark:text-slate-300">
              {{ statusSummaryText() }}
            </span>
            <span class="font-bold text-[#087f35] dark:text-emerald-400 tabular-nums shrink-0">
              @if (completedCount() === 0) {
                Média: —
              } @else {
                Média: {{ averagePercent() }}%
              }
            </span>
          </div>
        </a>

        <!-- Quick Actions (one per row) -->
        <div class="flex flex-col gap-3">
          <!-- Multiplayer -->
          <a
            routerLink="/duelo"
            (click)="openGame($event, 'duelo')"
            class="bg-white dark:bg-slate-900 rounded-[22px] border border-slate-200/75 dark:border-white/5 shadow-[0_4px_16px_rgba(15,23,42,0.04)] dark:shadow-none px-4 py-3.5 flex items-center gap-3.5 transition-all active:scale-[0.985] no-underline cursor-pointer"
          >
            <div class="w-12 h-12 rounded-2xl bg-[#efe6fe] dark:bg-violet-500/20 text-[#7c2ae8] dark:text-violet-400 flex items-center justify-center shrink-0">
              <mat-icon class="material-icons !text-[26px] !w-[26px] !h-[26px] !leading-none">sports_esports</mat-icon>
            </div>
            <div class="flex-1 min-w-0">
              <h3 class="text-[15.5px] font-extrabold text-slate-900 dark:text-white leading-tight truncate">
                Multiplayer
              </h3>
              <p class="text-[12.5px] font-medium text-slate-500 dark:text-slate-400 leading-tight mt-0.5 truncate">
                Desafie outro aluno
              </p>
            </div>
            <mat-icon class="material-icons !text-[22px] !w-[22px] !h-[22px] !leading-none text-slate-800 dark:text-slate-400 shrink-0">chevron_right</mat-icon>
          </a>

          <!-- Histórico -->
          <a
            routerLink="/historico"
            class="bg-white dark:bg-slate-900 rounded-[22px] border border-slate-200/75 dark:border-white/5 shadow-[0_4px_16px_rgba(15,23,42,0.04)] dark:shadow-none px-4 py-3.5 flex items-center gap-3.5 transition-all active:scale-[0.985] no-underline cursor-pointer"
          >
            <div class="w-12 h-12 rounded-2xl bg-[#e6f0fe] dark:bg-blue-500/20 text-[#1d63ed] dark:text-blue-400 flex items-center justify-center shrink-0">
              <mat-icon class="material-icons !text-[26px] !w-[26px] !h-[26px] !leading-none">history</mat-icon>
            </div>
            <div class="flex-1 min-w-0">
              <h3 class="text-[15.5px] font-extrabold text-slate-900 dark:text-white leading-tight truncate">
                Histórico
              </h3>
              <p class="text-[12.5px] font-medium text-slate-500 dark:text-slate-400 leading-tight mt-0.5 truncate">
                Sua evolução
              </p>
            </div>
            <mat-icon class="material-icons !text-[22px] !w-[22px] !h-[22px] !leading-none text-slate-800 dark:text-slate-400 shrink-0">chevron_right</mat-icon>
          </a>
        </div>

        <!-- Collapsible Card: Tudo para sua CNH -->
        <section
          class="bg-[#e8f2fd] dark:bg-slate-900 rounded-[24px] border border-[#d2e4fa] dark:border-blue-500/20 shadow-[0_4px_16px_rgba(37,99,235,0.06)] dark:shadow-none overflow-hidden transition-colors"
        >
          <button
            type="button"
            (click)="toggleApps()"
            [attr.aria-expanded]="appsExpanded()"
            class="w-full px-4 py-3.5 flex items-center gap-3 text-left cursor-pointer active:bg-blue-100/50 dark:active:bg-slate-800/60 transition-colors"
          >
            <!-- Overlapping App Logos Collage -->
            <div class="relative w-[68px] h-[54px] shrink-0" aria-hidden="true">
              <div class="absolute left-0 top-1/2 -translate-y-1/2 w-[38px] h-[38px] rounded-[11px] bg-white shadow-sm ring-1 ring-slate-200/80 overflow-hidden flex items-center justify-center p-1">
                <img
                  src="assets/loja/psicotecnico-loja.webp"
                  alt=""
                  class="w-full h-full object-contain"
                />
              </div>
              <div class="absolute right-0 top-0 w-[30px] h-[30px] rounded-[9px] bg-black shadow-md ring-2 ring-[#e8f2fd] dark:ring-slate-900 overflow-hidden flex items-center justify-center">
                <img
                  src="assets/loja/dirigir-loja.webp"
                  alt=""
                  class="w-full h-full object-cover"
                />
              </div>
              <div class="absolute right-0 bottom-0 w-[30px] h-[30px] rounded-[9px] bg-[#121619] shadow-md ring-2 ring-[#e8f2fd] dark:ring-slate-900 overflow-hidden flex items-center justify-center">
                <img
                  src="assets/loja/exame-pratico-loja.webp"
                  alt=""
                  class="w-full h-full object-cover"
                />
              </div>
            </div>

            <div class="w-px h-10 bg-slate-300/75 dark:bg-white/10 shrink-0"></div>

            <div class="flex-1 min-w-0">
              <h3 class="text-[16.5px] font-extrabold text-slate-950 dark:text-white leading-tight truncate">
                Tudo para sua CNH
              </h3>
              <p class="text-[12.5px] font-medium text-slate-700 dark:text-slate-300 leading-snug mt-0.5">
                Clique e conheça outros aplicativos.
              </p>
            </div>

            <div class="w-9 h-9 rounded-full bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center text-slate-800 dark:text-slate-200 shrink-0">
              <mat-icon
                class="material-icons !text-[22px] !w-[22px] !h-[22px] !leading-none transition-transform duration-300"
                [class.rotate-180]="appsExpanded()"
              >
                keyboard_arrow_down
              </mat-icon>
            </div>
          </button>

          <!-- Smooth Collapsible App List -->
          <div
            class="grid transition-[grid-template-rows,opacity] duration-300 ease-out"
            [class.grid-rows-[1fr]]="appsExpanded()"
            [class.opacity-100]="appsExpanded()"
            [class.grid-rows-[0fr]]="!appsExpanded()"
            [class.opacity-0]="!appsExpanded()"
          >
            <div class="overflow-hidden">
              <div class="px-3.5 pb-3.5 pt-1 flex flex-col gap-2.5 border-t border-[#d2e4fa]/80 dark:border-white/5">
                @for (app of otherApps; track app.name) {
                  <button
                    type="button"
                    (click)="openAppStore(app)"
                    class="w-full bg-white dark:bg-slate-800/90 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-2xl border border-slate-200/70 dark:border-white/10 px-3 py-2.5 flex items-center gap-3 text-left shadow-sm active:scale-[0.985] transition-all cursor-pointer"
                  >
                    <div
                      class="w-12 h-12 rounded-xl overflow-hidden shrink-0 flex items-center justify-center"
                      [class]="app.iconBg"
                    >
                      <img
                        [src]="app.logo"
                        [alt]="app.name"
                        class="w-full h-full object-cover"
                      />
                    </div>

                    <div class="flex-1 min-w-0">
                      <h4 class="text-[14px] font-bold text-slate-900 dark:text-white leading-tight truncate">
                        {{ app.name }}
                      </h4>
                      <p class="text-[11.5px] font-medium text-slate-500 dark:text-slate-400 leading-tight mt-0.5 truncate">
                        {{ app.subtitle }}
                      </p>
                    </div>

                    <span class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-[#087f35] dark:text-emerald-400 text-[11px] font-bold shrink-0">
                      <span>Abrir</span>
                      <mat-icon class="material-icons !text-[14px] !w-3.5 !h-3.5 !leading-none">open_in_new</mat-icon>
                    </span>
                  </button>
                }
              </div>
            </div>
          </div>
        </section>

        <!-- Como funciona Card -->
        <button
          type="button"
          (click)="openHowItWorksVideo()"
          class="w-full bg-white dark:bg-slate-900 rounded-[24px] border border-slate-200/75 dark:border-white/5 shadow-[0_4px_16px_rgba(15,23,42,0.04)] dark:shadow-none px-4 py-3.5 flex items-center gap-3.5 text-left transition-all active:scale-[0.985] cursor-pointer"
        >
          <div class="w-14 h-14 rounded-2xl bg-[#e3f7ea] dark:bg-emerald-500/15 flex items-center justify-center shrink-0">
            <mat-icon class="material-icons !text-[34px] !w-[34px] !h-[34px] !leading-none text-[#087f35] dark:text-emerald-400">play_circle</mat-icon>
          </div>

          <div class="flex-1 min-w-0">
            <h3 class="text-[16.5px] font-extrabold text-slate-950 dark:text-white leading-tight">
              Como funciona
            </h3>
            <p class="text-[12.5px] font-medium text-slate-600 dark:text-slate-400 leading-snug mt-0.5">
              Assista ao vídeo rápido e entenda o app em 1 minuto.
            </p>
          </div>

          <mat-icon class="material-icons !text-[24px] !w-6 !h-6 !leading-none text-slate-800 dark:text-slate-400 shrink-0">chevron_right</mat-icon>
        </button>

        <!-- Rate App Card -->
        <!-- Deixar o código comentado abaixo, não remover -->
        <!--
        <button
          type="button"
          (click)="openReview()"
          class="w-full bg-white dark:bg-slate-900 rounded-[24px] border border-slate-200/75 dark:border-white/5 shadow-[0_4px_16px_rgba(15,23,42,0.04)] dark:shadow-none px-4 py-3.5 flex items-center gap-3.5 text-left transition-all active:scale-[0.985] cursor-pointer"
        >
          <div class="w-14 h-14 rounded-2xl bg-[#fff6d6] dark:bg-amber-500/15 flex items-center justify-center shrink-0">
            <mat-icon class="material-icons !text-[34px] !w-[34px] !h-[34px] !leading-none" style="color: #f5b800;">star</mat-icon>
          </div>

          <div class="flex-1 min-w-0">
            <h3 class="text-[16.5px] font-extrabold text-slate-950 dark:text-white leading-tight">
              Avaliar o aplicativo
            </h3>
            <p class="text-[12.5px] font-medium text-slate-600 dark:text-slate-400 leading-snug mt-0.5">
              Sua opinião é muito importante para continuarmos melhorando.
            </p>
          </div>

          <mat-icon class="material-icons !text-[24px] !w-6 !h-6 !leading-none text-slate-800 dark:text-slate-400 shrink-0">chevron_right</mat-icon>
        </button>
        -->

      </div>
    </div>

    <app-video-promo-modal
      [isOpen]="showHowItWorksModal()"
      [videoId]="'sjbvJyDRvog'"
      [ctaLabel]="'Fechar e continuar'"
      (closed)="showHowItWorksModal.set(false)"
    />
  `
})
export class HomeComponent implements OnInit {
  private store = inject(AppStoreService);
  private router = inject(Router);

  readonly goalSimulations = 10;
  readonly otherApps = OTHER_APPS;

  appsExpanded = signal<boolean>(false);
  showHowItWorksModal = signal<boolean>(false);
  simulations = signal<SimulationResult[]>([]);

  completedCount = computed(() => this.simulations().length);

  goalProgressPercent = computed(() => {
    const count = this.completedCount();
    if (count === 0) return 0;
    return Math.min(100, Math.round((count / this.goalSimulations) * 100));
  });

  averagePercent = computed(() => {
    const sims = this.simulations();
    if (sims.length === 0) return 0;
    const total = sims.reduce((acc, s) => acc + Math.round((s.score / 30) * 100), 0);
    return Math.round(total / sims.length);
  });

  statusSummaryText = computed(() => {
    const count = this.completedCount();
    if (count === 0) return 'Nenhum simulado realizado';
    const approved = this.simulations().filter(s => s.approved).length;
    return `${approved} ${approved === 1 ? 'aprovação' : 'aprovações'} de ${count}`;
  });

  ngOnInit() {
    this.loadSimulationProgress();
  }

  private loadSimulationProgress() {
    try {
      const raw = localStorage.getItem('onboarding_answers');
      if (!raw) {
        this.simulations.set([]);
        return;
      }
      const parsed = JSON.parse(raw) as OnboardingAnswers;
      this.simulations.set(Array.isArray(parsed?.simulations) ? parsed.simulations : []);
    } catch {
      this.simulations.set([]);
    }
  }

  toggleApps() {
    this.appsExpanded.update(v => !v);
  }

  openHowItWorksVideo() {
    this.showHowItWorksModal.set(true);
  }

  openGame(event: Event, destino: 'simulado' | 'duelo') {
    if (this.store.shouldShowPaywallTotal()) {
      event.preventDefault();
      this.router.navigate(['/paywall-total'], { queryParams: { destino } });
    }
  }

  private isIosDevice(): boolean {
    const platform = Capacitor.getPlatform();
    if (platform === 'ios') return true;
    if (platform === 'android') return false;
    return typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);
  }

  private async openExternalUrl(url: string) {
    if (Capacitor.isNativePlatform()) {
      try {
        await Browser.open({ url });
      } catch (err) {
        console.log(err);
        window.open(url, '_blank');
      }
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  async openAppStore(app: OtherAppItem) {
    const url = this.isIosDevice() ? app.ios : app.android;
    await this.openExternalUrl(url);
  }

  async openReview() {
    const url = this.isIosDevice()
      ? 'https://apps.apple.com/us/app/simulado-cnh-do-brasil/id6805708435'
      : 'https://play.google.com/store/apps/details?id=br.com.simulado.cnh.brasil';

    await this.openExternalUrl(url);
  }
}
