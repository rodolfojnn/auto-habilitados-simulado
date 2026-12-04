import { Component, ChangeDetectionStrategy, OnDestroy, OnInit, computed, inject, input, output } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { AppStoreService } from '../../app-store.service';
import { PurchaseService } from '../../purchase.service';
import { PaymentProcessingModal } from '../../components/payment-processing-modal/payment-processing-modal';

@Component({
  selector: 'app-paywall-total',
  standalone: true,
  imports: [MatIconModule, PaymentProcessingModal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="relative h-full w-full flex flex-col bg-[#f4faf6] dark:bg-slate-950 font-sans overflow-hidden">
      <!-- Brilho suave no canto superior direito -->
      <div class="pointer-events-none absolute -top-12 -right-12 w-64 h-64 rounded-full bg-[#dff5e7] dark:bg-emerald-500/10 opacity-80 blur-2xl"></div>

      <!-- Conteúdo superior com scroll -->
      <div class="flex-1 min-h-0 overflow-y-auto relative z-10">
        <div class="w-full max-w-[460px] mx-auto px-5 pt-6 pb-6 box-border">

          <!-- Cabeçalho: título e ilustração do alvo -->
          <div class="flex items-start justify-between gap-2">
            <h1 class="flex-1 min-w-0 text-[27px] sm:text-[28px] leading-[1.12] font-extrabold tracking-tight text-[#14221c] dark:text-white text-balance">
              Libere 100% do <span class="text-[#079c43] dark:text-emerald-400">banco oficial de questões.</span>
            </h1>

            <img src="assets/paywall-target-light.png" alt="" aria-hidden="true" class="w-[106px] h-[106px] sm:w-[114px] sm:h-[114px] shrink-0 object-contain drop-shadow-md dark:hidden" />
            <img src="assets/paywall-target-dark.png" alt="" aria-hidden="true" class="hidden dark:block w-[106px] h-[106px] sm:w-[114px] sm:h-[114px] shrink-0 object-contain drop-shadow-md" />
          </div>

          <p class="mt-3 text-[15px] leading-[1.45] text-[#2c3b34] dark:text-slate-300">
            Desbloqueie o banco completo de questões de prova e esteja mais preparado para o exame teórico do Detran.
          </p>

          <!-- Selo de avaliação na loja -->
          <button
            type="button"
            (click)="openAppStore()"
            aria-label="4,9 estrelas, 2,1 mil avaliações e mais de 100 mil downloads na Play Store. Abrir na loja de aplicativos"
            class="mt-3.5 w-full flex items-center gap-3.5 rounded-[16px] bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-white/10 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:shadow-none px-4 py-2.5 text-left hover:border-slate-300 dark:hover:border-white/20 active:scale-[0.99] transition-all cursor-pointer"
          >
            <span class="text-[27px] font-black leading-none tracking-tight tabular-nums text-[#14221c] dark:text-white shrink-0">
              4,9
            </span>
            <div class="flex flex-col min-w-0">
              <div class="flex items-center gap-1" aria-hidden="true">
                @for (star of stars; track star) {
                  <svg class="w-[14px] h-[14px] shrink-0 text-[#f5b800]" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                }
              </div>
              <p class="mt-1 text-[12px] leading-[1.35] text-[#4b5563] dark:text-slate-300">
                2,1 mil avaliações · 100 mil+ downloads na Play Store
              </p>
            </div>
          </button>

          <!-- Cards de comparação: Gratuito vs Premium -->
          <div class="mt-7 grid grid-cols-2 gap-3 items-stretch">

            <!-- Card Gratuito -->
            <div class="relative flex flex-col rounded-[20px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-[0_6px_24px_rgba(15,23,42,0.04)] dark:shadow-none px-3.5 pt-5 pb-5">
              <h2 class="text-[19px] font-bold text-[#14221c] dark:text-white leading-tight">
                Gratuito
              </h2>
              <div class="mt-1.5 flex items-baseline gap-1 whitespace-nowrap">
                <span class="text-[20px] font-bold text-[#14221c] dark:text-white">R$</span>
                <span class="text-[36px] sm:text-[40px] font-black leading-none tracking-tight tabular-nums text-[#14221c] dark:text-white">0</span>
              </div>
              <p class="mt-1.5 text-[13px] font-medium text-[#1e2d26] dark:text-slate-300">
                Acesso básico
              </p>

              <div class="my-3.5 border-t border-slate-200/75 dark:border-white/10"></div>

              <ul class="flex flex-col gap-3.5 text-[13px] leading-[1.3] font-medium">
                <li class="flex items-start gap-2">
                  <span class="mt-0.5 w-5 h-5 rounded-full bg-[#08a045] text-white flex items-center justify-center shrink-0">
                    <mat-icon class="material-icons !text-[14px] !w-3.5 !h-3.5 !leading-none">check</mat-icon>
                  </span>
                  <span class="text-[#1a2b23] dark:text-slate-200">Simulados gratuitos</span>
                </li>
                <li class="flex items-start gap-2">
                  <span class="mt-0.5 w-5 h-5 rounded-full bg-[#08a045] text-white flex items-center justify-center shrink-0">
                    <mat-icon class="material-icons !text-[14px] !w-3.5 !h-3.5 !leading-none">check</mat-icon>
                  </span>
                  <span class="text-[#1a2b23] dark:text-slate-200">Seleção limitada de questões</span>
                </li>
                <li class="flex items-start gap-2">
                  <span class="mt-0.5 w-5 h-5 rounded-full bg-[#a8b0ad] dark:bg-slate-700 text-white flex items-center justify-center shrink-0">
                    <mat-icon class="material-icons !text-[12px] !w-3 !h-3 !leading-none">lock</mat-icon>
                  </span>
                  <span class="text-[#8e9794] dark:text-slate-500">Banco completo de questões</span>
                </li>
              </ul>
            </div>

            <!-- Card Premium -->
            <div class="relative flex flex-col rounded-[20px] bg-[#effbf3] dark:bg-emerald-950/25 border-2 border-[#08a045] dark:border-emerald-500 shadow-[0_8px_28px_rgba(8,160,69,0.08)] dark:shadow-none px-3.5 pt-5 pb-5">
              <!-- Selo Recomendado -->
              <div class="absolute -top-3.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#08a045] text-white text-[11px] font-bold whitespace-nowrap shadow-sm">
                <mat-icon class="material-icons !text-[13px] !w-3.5 !h-3.5 !leading-none" style="color: #fde047;">star</mat-icon>
                <span>Recomendado</span>
              </div>

              <h2 class="text-[19px] font-bold text-[#079c43] dark:text-emerald-400 leading-tight">
                Premium
              </h2>
              <div class="mt-1.5 flex items-baseline gap-1 whitespace-nowrap">
                <span class="text-[19px] font-bold text-[#079c43] dark:text-emerald-400">R$</span>
                <span class="text-[31px] sm:text-[36px] font-black leading-none tracking-tight tabular-nums text-[#079c43] dark:text-emerald-400">9,90</span>
              </div>
              <p class="mt-1.5 text-[13px] font-medium text-[#1e2d26] dark:text-slate-300">
                Pagamento único
              </p>

              <div class="my-3.5 border-t border-[#cbead6] dark:border-emerald-500/20"></div>

              <ul class="flex flex-col gap-3.5 text-[13px] leading-[1.3] font-medium text-[#1a2b23] dark:text-slate-200">
                <li class="flex items-start gap-2">
                  <span class="mt-0.5 w-5 h-5 rounded-full bg-[#08a045] text-white flex items-center justify-center shrink-0">
                    <mat-icon class="material-icons !text-[14px] !w-3.5 !h-3.5 !leading-none">check</mat-icon>
                  </span>
                  <span>Simulados ilimitados</span>
                </li>
                <li class="flex items-start gap-2">
                  <span class="mt-0.5 w-5 h-5 rounded-full bg-[#08a045] text-white flex items-center justify-center shrink-0">
                    <mat-icon class="material-icons !text-[14px] !w-3.5 !h-3.5 !leading-none">check</mat-icon>
                  </span>
                  <span>100% do banco de questões</span>
                </li>
                <li class="flex items-start gap-2">
                  <span class="mt-0.5 w-5 h-5 rounded-full bg-[#08a045] text-white flex items-center justify-center shrink-0">
                    <mat-icon class="material-icons !text-[14px] !w-3.5 !h-3.5 !leading-none">check</mat-icon>
                  </span>
                  <span>Acesso completo a todos os recursos</span>
                </li>
              </ul>
            </div>

          </div>

          <!-- Avaliações de alunos -->
          <section class="mt-8">
            <h2 class="text-[21px] sm:text-[22px] font-extrabold tracking-tight text-[#0d2b20] dark:text-white leading-tight">
              Quem comprou, recomenda.
            </h2>

            <p class="mt-3 text-[15px] leading-[1.45] text-[#2c3b34] dark:text-slate-300">
              Veja todas as avaliações dos usuários na Play Store e na App Store. Separamos algumas:
            </p>

            <div class="mt-3.5 flex flex-col gap-3">
              @for (review of reviews; track review.name) {
                <article class="rounded-[18px] bg-white dark:bg-slate-900 border border-slate-200/75 dark:border-white/10 shadow-[0_4px_18px_rgba(15,23,42,0.04)] dark:shadow-none px-4 py-3.5">
                  <div class="flex items-center justify-between gap-2">
                    <h3 class="text-[15px] font-bold text-[#14221c] dark:text-white leading-snug">
                      {{ review.name }}
                    </h3>
                    <div class="flex items-center gap-0.5 shrink-0" aria-label="Avaliação 5 de 5 estrelas">
                      @for (star of stars; track star) {
                        <mat-icon class="material-icons !text-[17px] !w-[17px] !h-[17px] !leading-none" style="color: #f5b800;">star</mat-icon>
                      }
                    </div>
                  </div>
                  <p class="mt-1.5 text-[14px] leading-[1.45] text-[#1e2d26] dark:text-slate-300">
                    {{ review.text }}
                  </p>
                </article>
              }
            </div>
          </section>
        </div>
      </div>

      <!-- Rodapé fixo respeitando a safe area -->
      <div
        class="shrink-0 w-full bg-[#f4faf6]/95 dark:bg-slate-950/95 backdrop-blur-sm border-t border-emerald-900/5 dark:border-white/5 z-20"
        style="padding-bottom: max(1rem, env(safe-area-inset-bottom, 0px));"
      >
        <div class="w-full max-w-[460px] mx-auto px-5 pt-3 flex flex-col items-center">
          <button
            type="button"
            (click)="liberarAcesso()"
            class="w-full min-h-[54px] flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-full bg-[#066e32] hover:bg-[#055a28] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold text-[16px] shadow-[0_8px_20px_rgba(6,110,50,0.28)] active:scale-[0.98] transition-all cursor-pointer"
          >
            <svg class="w-[22px] h-[22px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="4" y="11" width="16" height="10" rx="2.5" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              <circle cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none" />
              <path d="M12 16.7V18.5" />
            </svg>
            <span class="whitespace-nowrap">Desbloquear todas as questões</span>
          </button>

          <button
            type="button"
            (click)="continuarGratuito()"
            class="mt-1.5 min-h-[44px] px-4 py-2 flex items-center justify-center text-[15px] font-bold text-[#057335] dark:text-emerald-400 hover:text-[#045a29] underline underline-offset-4 decoration-2 transition-colors cursor-pointer"
          >
            Continuar com acesso gratuito
          </button>

          <div class="mt-0.5 flex items-center justify-center gap-1.5 text-center text-[12px] text-[#22332b] dark:text-slate-300">
            <svg class="w-4 h-4 shrink-0 text-[#08a045] dark:text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
            <span>Pagamento único. Sem assinatura. Sem mensalidades.</span>
          </div>
        </div>
      </div>

      <!-- Modal de Confirmação e Processamento de Pagamento (mesmas regras de valor_simulado) -->
      <app-payment-processing-modal
        [isOpen]="purchaseService.isProcessingPayment()"
        [isChecking]="purchaseService.isCheckingStatus()"
        [isApproved]="purchaseService.paymentConfirmedJustNow() || (isPaid() && purchaseService.isProcessingPayment())"
        [approvedTitle]="'Pagamento confirmado!'"
        [approvedMessage]="'Seu acesso completo foi liberado com sucesso! Você já pode aproveitar 100% das questões.'"
        [approvedButtonText]="resolvedDestino() === 'duelo' ? 'Acessar o Multiplayer' : 'Acessar o Simulado'"
        (verify)="purchaseService.verifyPaymentManually()"
        (restart)="purchaseService.restartApp()"
        (closed)="handleModalClosed()"
        (approvedAction)="handleApprovedNavigation()"
      />
    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: 100%;
    }
  `]
})
export class PaywallTotalComponent implements OnInit, OnDestroy {
  private store = inject(AppStoreService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private snackBar = inject(MatSnackBar);
  public purchaseService = inject(PurchaseService);

  destino = input<'simulado' | 'duelo' | null>(null);
  embedded = input<boolean>(false);
  continued = output<void>();

  readonly stars = [1, 2, 3, 4, 5];
  readonly reviews = [
    {
      name: 'Fabio Souza',
      text: 'Fiquei surpreendido! Muito bom. Também tem multiplayer onde você disputa com outra pessoa, isso ajuda a pessoa a ser mais ligeira e focar, dando uma competição saudável. Estão de parabéns!'
    },
    {
      name: 'Sara',
      text: 'Adorei o aplicativo, consegui responder todas as perguntas da prova graças a ele, as questões são bem parecidas com as da prova e não tem anúncio atrapalhando, oque facilita bastante. Super recomendo'
    },
    {
      name: 'Anna Júlia Nunes',
      text: 'Não sou de avaliar mas esse app ME FEZ PASSAR NA PROVA!! Com apenas 2 erros e terminando em 3 minutos. Obrigada pela iniciativa, estão de parabéns.'
    },
    {
      name: 'Rodolfo Nogueira',
      text: 'SÉRIO, ESSE APP SALVOU A MINHA PROVA! Parecia que eu estava fazendo os simulados do celular na hora do exame, de tão parecidas que eram as questões! O sistema de explicar o você errou ajuda demais a fixar a matéria. Estudei só por aqui por indicação de amigos e passei de primeira. Ainda por cima tem como jogar com outras pessoas multiplayer'
    },
    {
      name: 'Jenifer',
      text: 'Muito perfeito. Vale muito, estudei por aqui e todas questões da prova eu já tinha visto aqui, idênticas! Perfeito nota mil! Podem comprar e usar muito! Recomendo fazer vários para conhecer várias questões da prova, já que aparecem perguntas aleatórias daqui. Foi isso que fiz. Gabaritei.'
    }
  ];

  isPaid = computed(() => this.store.isPaid());

  resolvedDestino = computed<'simulado' | 'duelo'>(() => {
    const inputDestino = this.destino();
    if (inputDestino === 'simulado' || inputDestino === 'duelo') {
      return inputDestino;
    }
    const queryDestino = this.route.snapshot.queryParamMap.get('destino');
    return queryDestino === 'duelo' ? 'duelo' : 'simulado';
  });

  ngOnInit() {
    if (!this.embedded() && !this.store.shouldShowPaywallTotal()) {
      this.router.navigate([`/${this.resolvedDestino()}`], { replaceUrl: true });
      return;
    }
    this.store.showChat.set(false);
  }

  ngOnDestroy() {
    this.store.showChat.set(true);
  }

  liberarAcesso() {
    if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android') {
      this.purchaseService.buySimulado();
    } else {
      this.processarPagamento();
    }
  }

  processarPagamento() {
    if (Capacitor.getPlatform() === 'android') {
      this.purchaseService.buySimulado();
    } else {
      this.purchaseService.buySimulado();
      this.snackBar.open('Iniciando compra de "valor_simulado"...', 'OK', {
        duration: 3500,
        panelClass: ['brand-snackbar']
      });
    }
  }

  continuarGratuito() {
    if (this.embedded()) {
      this.continued.emit();
      return;
    }
    const target = this.resolvedDestino();
    this.store.grantPaywallTotalBypass(target);
    this.router.navigate([`/${target}`]);
  }

  handleApprovedNavigation() {
    if (this.embedded()) {
      this.continued.emit();
      return;
    }
    this.router.navigate([`/${this.resolvedDestino()}`], { replaceUrl: true });
  }

  handleModalClosed() {
    this.purchaseService.dismissProcessingModal();
    if (this.isPaid()) {
      this.handleApprovedNavigation();
    }
  }

  async openAppStore() {
    const platform = Capacitor.getPlatform();
    const isIos =
      platform === 'ios' ||
      (platform !== 'android' && typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent));

    const url = isIos
      ? 'https://apps.apple.com/us/app/simulado-cnh-do-brasil/id6805708435'
      : 'https://play.google.com/store/apps/details?id=br.com.simulado.cnh.brasil';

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
}
