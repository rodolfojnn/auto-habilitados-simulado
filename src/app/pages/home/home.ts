import { Component, ChangeDetectionStrategy, signal, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { PurchaseService } from '../../purchase.service';
import { AppStoreService } from '../../app-store.service';

const TIPS = [
  "Ajuste o banco, os retrovisores e coloque o cinto de segurança antes de ligar o veículo.",
  "Verifique se as portas estão bem fechadas antes de iniciar o percurso.",
  "Sempre sinalize com a seta antes de sair com o carro ou realizar qualquer manobra.",
  "Engate a primeira marcha e abaixe o freio de mão completamente antes de arrancar.",
  "Cuidado para o carro não voltar ao arrancar em aclives (subidas).",
  "Não desengrene o veículo (deixar em ponto morto) com ele em movimento.",
  "Atenção constante aos espelhos retrovisores durante todo o percurso.",
  "Respeite rigorosamente os limites de velocidade da via.",
  "Para a baliza, use os pontos de referência que você aprendeu nas aulas.",
  "Na baliza, é permitido ajustar o volante com o veículo parado, mas faça os movimentos com suavidade.",
  "Atenção ao tempo limite para a realização da baliza (se houver no seu estado).",
  "Sinalize com antecedência ao se aproximar do local da baliza.",
  "Ao finalizar a baliza, siga o procedimento orientado pelo examinador, normalmente acionando o freio de mão e deixando o veículo em segurança.",
  "Lembre-se de olhar para trás e usar os retrovisores ao dar marcha a ré.",
  "Mantenha as duas mãos no volante, exceto ao mudar de marcha ou acionar equipamentos.",
  "Não apoie o pé no pedal da embreagem enquanto estiver dirigindo.",
  "Evite movimentos bruscos e frenagens fortes.",
  "Demonstre domínio dos pedais, sincronizando embreagem e acelerador.",
  "Pare completamente o veículo nas placas de 'Pare'. Dar apenas uma 'paradinha' reprova!",
  "Dê a preferência aos pedestres nas faixas de travessia.",
  "Atenção aos cruzamentos não sinalizados: a preferência é de quem vem pela direita.",
  "Ao parar junto à calçada, deixe o veículo alinhado e a uma distância segura do meio-fio.",
  "Não atinja ou suba no meio-fio (guia da calçada) durante as manobras.",
  "Ao fazer curvas, reduza a velocidade e engate a marcha adequada.",
  "Mantenha uma distância de seguimento segura do veículo à frente.",
  "Mantenha a calma e a concentração durante o exame. Controle o nervosismo para evitar erros por distração.",
  "Não deixe o motor morrer. Se acontecer, mantenha a calma, coloque em ponto morto e ligue novamente.",
  "Não transite na contramão de direção, mesmo que por um pequeno trecho.",
  "Obedeça às orientações do examinador sem desrespeitar as leis e sinalizações de trânsito.",
  "Atenção redobrada em cruzamentos com linha férrea (pare, olhe e escute).",
  "Use o freio de modo suave e progressivo.",
  "Na saída da baliza, observe o trânsito nos retrovisores e dê a seta.",
  "Evite cruzar excessivamente os braços ao virar o volante, mantendo sempre o controle da direção.",
  "Na ausência de orientação do examinador, siga a sinalização da via e prossiga com segurança.",
  "Não tente adivinhar o percurso, ouça atentamente o examinador.",
  "Em caso de chuva, ligue os limpadores de para-brisa.",
  "Evite usar farol alto no perímetro urbano, especialmente quando houver outros veículos à frente ou no sentido contrário.",
  "Cuidado para não usar a buzina sem necessidade.",
  "Mantenha o controle da direção em linha reta, sem 'costurar' na via.",
  "Em ladeiras, procure arrancar com controle para evitar que o veículo recue excessivamente.",
  "Não avance o sinal vermelho do semáforo sob nenhuma circunstância.",
  "Respeite a faixa contínua, evitando ultrapassagens e mudanças de faixa proibidas pela sinalização.",
  "A marcha a ré deve ser utilizada apenas em manobras e deslocamentos curtos.",
  "Use calçados adequados e que fiquem firmes nos pés (sandálias abertas são proibidas).",
  "Não desengate o veículo em declives (não ande na 'banguela').",
  "Dirija com atenção, tranquilidade e controle do veículo durante todo o exame.",
  "Evite deixar o motor apagar durante as manobras e deslocamentos.",
  "Lembre-se: errar uma manobra não significa reprovação automática, se não for eliminatória. Continue concentrado!",
  "Antes de abrir a porta para sair do veículo, verifique o trânsito e ciclistas pelos retrovisores.",
  "Respeite a preferência de veículos já circulando em rotatórias.",
  "Reduza a velocidade ao se aproximar de escolas, faixas de pedestres e áreas movimentadas.",
  "Evite conversar desnecessariamente durante a prova para manter a concentração.",
];

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="px-6 py-6 max-w-lg mx-auto w-full flex flex-col gap-6 font-sans">

      <!-- User Greeting / Hero -->
      <!-- <header class="flex flex-col gap-1">
        <p class="text-[10px] uppercase tracking-widest text-brand-600 dark:text-slate-400 font-bold">Bem-vindo(a) de volta!</p>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Pronto para a sua CNH?</h1>
        <p class="text-gray-600 dark:text-slate-400 text-sm">Pratique e melhore suas chances na prova prática.</p>
      </header> -->

      <header>
        <img
          style="max-height: 55px"
          src="assets/logo-simulado-light-side.png"
          alt="Simulado CNH do Brasil"
          class="w-full h-full object-contain drop-shadow-md dark:hidden"
        />
        <img
          style="max-height: 55px"
          src="assets/logo-simulado-dark-side.png"
          alt="Simulado CNH do Brasil"
          class="hidden dark:block w-full h-full object-contain drop-shadow-md"
        />
      </header>

      <!-- Secondary Actions Grid -->
      <section class="flex flex-col gap-4">

        <!-- Main Action: Iniciar Simulado -->
        <a routerLink="/simulado" (click)="openGame($event, 'simulado')"
          class="w-full bg-white dark:bg-slate-800 px-4 py-2 rounded-3xl flex items-center gap-4 shadow-md group transition-all duration-300 active:scale-[0.98] active:translate-y-1 cursor-pointer border-b-[4px] border border-gray-100 dark:border-white/5 border-b-gray-200 dark:border-b-white/10 hover:border-b-[2px] hover:translate-y-[1px]">
          <div class="w-14 h-14 flex-shrink-0 bg-rose-50 dark:bg-rose-500/20 rounded-2xl flex items-center justify-center text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-500/30">
             <mat-icon class="material-icons !text-3xl !leading-none !w-8 !h-8">play_circle</mat-icon>
          </div>
          <div class="flex flex-col flex-1">
            <h3 class="font-bold text-gray-900 dark:text-white text-lg">Iniciar Simulado</h3>
            <p class="text-[10px] uppercase font-bold text-gray-500 dark:text-slate-400 tracking-wider">Questões Oficiais</p>
          </div>
          <div class="w-10 h-10 bg-gray-50 dark:bg-white/5 rounded-full flex items-center justify-center text-gray-400 dark:text-gray-500">
            <mat-icon class="material-icons !text-xl !leading-none !w-5 !h-5">chevron_right</mat-icon>
          </div>
        </a>

        <!-- Multiplayer e Meu Histórico em 2 colunas -->
        <div class="grid grid-cols-2 gap-3">
          <!-- Duelo / Multiplayer -->
          <a routerLink="/duelo" (click)="openGame($event, 'duelo')"
            class="flex flex-col items-center justify-center text-center rounded-3xl bg-gradient-to-br from-white to-violet-50/90 dark:from-slate-800 dark:to-violet-950/30 border border-violet-100 dark:border-violet-500/20 border-b-[4px] border-b-violet-200/80 dark:border-b-violet-500/30 px-3 py-4 shadow-md transition-all duration-300 active:scale-[0.98] active:translate-y-1 hover:border-b-[2px] hover:translate-y-[1px] cursor-pointer">
            <div class="w-12 h-12 rounded-2xl bg-violet-100/80 dark:bg-violet-500/20 border border-violet-200/70 dark:border-violet-500/30 flex items-center justify-center text-violet-600 dark:text-violet-400 mb-2.5">
              <mat-icon class="material-icons !text-[26px] !leading-none !w-7 !h-7">sports_esports</mat-icon>
            </div>
            <h3 class="font-bold text-gray-900 dark:text-white text-base leading-tight">Multiplayer</h3>
            <p class="text-xs text-gray-500 dark:text-slate-400 mt-1 leading-tight">Desafie outro aluno</p>
          </a>

          <!-- Histórico -->
          <a routerLink="/historico"
            class="flex flex-col items-center justify-center text-center rounded-3xl bg-gradient-to-br from-white to-blue-50/90 dark:from-slate-800 dark:to-blue-950/30 border border-blue-100 dark:border-blue-500/20 border-b-[4px] border-b-blue-200/80 dark:border-b-blue-500/30 px-3 py-4 shadow-md transition-all duration-300 active:scale-[0.98] active:translate-y-1 hover:border-b-[2px] hover:translate-y-[1px] cursor-pointer">
            <div class="w-12 h-12 rounded-2xl bg-blue-100/80 dark:bg-blue-500/20 border border-blue-200/70 dark:border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-2.5">
              <mat-icon class="material-icons !text-[26px] !leading-none !w-7 !h-7">history</mat-icon>
            </div>
            <h3 class="font-bold text-gray-900 dark:text-white text-base leading-tight">Histórico</h3>
            <p class="text-xs text-gray-500 dark:text-slate-400 mt-1 leading-tight">Evolução e resultados</p>
          </a>
        </div>

        <!-- Outras etapas da sua CNH -->
        <div class="flex flex-col gap-3 mt-1">
          <h2 class="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Outras etapas da sua CNH
          </h2>

          <!-- Psicotécnico -->
          <button type="button" (click)="openPsicotecnico()"
            class="w-full bg-white dark:bg-slate-800 px-4 py-3.5 rounded-3xl flex items-center gap-4 shadow-sm group transition-all duration-300 active:scale-[0.98] active:translate-y-0.5 cursor-pointer border border-gray-200/80 dark:border-white/5 border-b-[3px] border-b-gray-200 dark:border-b-white/10 hover:border-b-[2px] hover:translate-y-[1px] text-left">
            <div class="w-13 h-13 flex-shrink-0 bg-violet-100/80 dark:bg-violet-500/20 rounded-2xl flex items-center justify-center text-violet-600 dark:text-violet-400">
              <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                <circle cx="12" cy="12" r="9" />
                <circle cx="12" cy="12" r="5.5" />
                <circle cx="12" cy="12" r="2" />
              </svg>
            </div>
            <div class="flex flex-col flex-1 min-w-0">
              <h3 class="font-bold text-gray-900 dark:text-white text-lg leading-tight">Psicotécnico</h3>
              <p class="text-[11px] uppercase font-semibold text-slate-600 dark:text-slate-400 tracking-wide mt-0.5 leading-snug">Treine o exame psicológico</p>
            </div>
            <div class="w-10 h-10 bg-gray-100/90 dark:bg-white/5 rounded-full flex items-center justify-center text-slate-600 dark:text-gray-400 shrink-0">
              <mat-icon class="material-icons !text-lg !leading-none !w-5 !h-5">north_east</mat-icon>
            </div>
          </button>

          <!-- Aulas Práticas -->
          <button type="button" (click)="openAulasPraticas()"
            class="w-full bg-white dark:bg-slate-800 px-4 py-3.5 rounded-3xl flex items-center gap-4 shadow-sm group transition-all duration-300 active:scale-[0.98] active:translate-y-0.5 cursor-pointer border border-gray-200/80 dark:border-white/5 border-b-[3px] border-b-gray-200 dark:border-b-white/10 hover:border-b-[2px] hover:translate-y-[1px] text-left">
            <div class="w-13 h-13 flex-shrink-0 bg-emerald-100/75 dark:bg-emerald-500/20 rounded-2xl flex items-center justify-center text-emerald-700 dark:text-emerald-400">
              <mat-icon class="material-icons !text-[26px] !leading-none !w-7 !h-7">directions_car</mat-icon>
            </div>
            <div class="flex flex-col flex-1 min-w-0">
              <h3 class="font-bold text-gray-900 dark:text-white text-lg leading-tight">Aulas de Direção</h3>
              <p class="text-[11px] uppercase font-semibold text-slate-600 dark:text-slate-400 tracking-wide mt-0.5 leading-snug">Atendimento em domicílio</p>
            </div>
            <div class="w-10 h-10 bg-gray-100/90 dark:bg-white/5 rounded-full flex items-center justify-center text-slate-600 dark:text-gray-400 shrink-0">
              <mat-icon class="material-icons !text-lg !leading-none !w-5 !h-5">north_east</mat-icon>
            </div>
          </button>

          <!-- Exame Prático -->
          <button type="button" (click)="openExamePratico()"
            class="w-full bg-white dark:bg-slate-800 px-4 py-3.5 rounded-3xl flex items-center gap-4 shadow-sm group transition-all duration-300 active:scale-[0.98] active:translate-y-0.5 cursor-pointer border border-gray-200/80 dark:border-white/5 border-b-[3px] border-b-gray-200 dark:border-b-white/10 hover:border-b-[2px] hover:translate-y-[1px] text-left">
            <div class="w-13 h-13 flex-shrink-0 bg-orange-100/80 dark:bg-orange-500/20 rounded-2xl flex items-center justify-center text-orange-700 dark:text-orange-400">
              <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="9" />
                <circle cx="12" cy="12" r="2" />
                <path d="M3.5 10.5L10 11.5" />
                <path d="M20.5 10.5L14 11.5" />
                <path d="M12 14v7" />
              </svg>
            </div>
            <div class="flex flex-col flex-1 min-w-0">
              <h3 class="font-bold text-gray-900 dark:text-white text-lg leading-tight">Exame Prático</h3>
              <p class="text-[11px] uppercase font-semibold text-slate-600 dark:text-slate-400 tracking-wide mt-0.5 leading-snug">Treine a prova de direção</p>
            </div>
            <div class="w-10 h-10 bg-gray-100/90 dark:bg-white/5 rounded-full flex items-center justify-center text-slate-600 dark:text-gray-400 shrink-0">
              <mat-icon class="material-icons !text-lg !leading-none !w-5 !h-5">north_east</mat-icon>
            </div>
          </button>
        </div>

        <!-- Deixar o ranking oculto por enquanto, futuramente vamos reativar, então não excluir o código comentado abaixo -->
        <!--
        <a routerLink="/ranking"
          class="w-full bg-white dark:bg-slate-800 px-4 py-2 rounded-3xl flex items-center gap-4 shadow-md group transition-all duration-300 active:scale-[0.98] active:translate-y-1 cursor-pointer border-b-[4px] border border-gray-100 dark:border-white/5 border-b-gray-200 dark:border-b-white/10 hover:border-b-[2px] hover:translate-y-[1px]">
          <div class="w-14 h-14 flex-shrink-0 bg-amber-50 dark:bg-amber-500/20 rounded-2xl flex items-center justify-center text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-500/30">
             <mat-icon class="material-icons !text-3xl !leading-none !w-8 !h-8">emoji_events</mat-icon>
          </div>
          <div class="flex flex-col flex-1">
            <h3 class="font-bold text-gray-900 dark:text-white text-lg">Ranking</h3>
            <p class="text-[10px] uppercase font-bold text-gray-500 dark:text-slate-400 tracking-wider">Dispute o topo online</p>
          </div>
          <div class="w-10 h-10 bg-gray-50 dark:bg-white/5 rounded-full flex items-center justify-center text-gray-400 dark:text-gray-500">
            <mat-icon class="material-icons !text-xl !leading-none !w-5 !h-5">chevron_right</mat-icon>
          </div>
        </a>
        -->

      </section>

      <!-- Card de apoio -->
      @if (!isAutoescola()) {
        <div class="relative flex flex-col gap-4 w-full rounded-3xl border border-indigo-100/50 bg-gradient-to-br from-indigo-50 to-blue-50/50 dark:from-indigo-900/20 dark:to-blue-900/10 p-5 shadow-sm">
          <div class="flex items-start gap-4">
            <!-- Ícone -->
            <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 shadow-inner">
              <mat-icon class="material-icons !text-white !text-2xl !w-6 !h-6 !leading-none flex items-center justify-center shrink-0" style="color: white;">favorite</mat-icon>
            </div>
            <!-- Texto -->
            <div class="min-w-0 flex-1">
              <h2 class="text-base font-bold leading-tight text-slate-900 dark:text-white text-balance">
                Apoie nosso projeto!
              </h2>
              <p class="mt-1 text-[13px] leading-snug text-slate-600 dark:text-slate-400 text-pretty">
                Ajude a manter o app gratuito.
              </p>
            </div>
          </div>

          <!-- Botões -->
          <div class="grid gap-3 mt-1" [class.grid-cols-2]="isAndroidOrWeb" [class.grid-cols-1]="!isAndroidOrWeb">
            <button
              type="button"
              (click)="openReview()"
              class="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white dark:bg-slate-800 border border-indigo-100 dark:border-white/10 px-3 py-2.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 transition-all hover:bg-indigo-50 dark:hover:bg-slate-700 shadow-sm active:scale-[0.98]"
            >
              <mat-icon class="material-icons !text-lg !w-5 !h-5 !leading-none flex items-center justify-center shrink-0">star</mat-icon>
              <span>Avaliar</span>
            </button>

            @if (isAndroidOrWeb) {
              <button
                type="button"
                (click)="openDonation()"
                class="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white transition-all hover:bg-indigo-700 shadow-sm active:scale-[0.98]"
              >
                <mat-icon class="material-icons !text-lg !w-5 !h-5 !leading-none flex items-center justify-center shrink-0">volunteer_activism</mat-icon>
                <span>Doar</span>
              </button>
            }
          </div>
        </div>
      }

      <!-- Quick Tips Card -->
      <section class="bg-brand-50 dark:bg-slate-800 border border-brand-100 dark:border-white/5 p-5 rounded-3xl relative overflow-hidden mt-2 shadow-sm dark:shadow-lg">
        <!-- Decoration -->
        <div class="absolute -right-4 -bottom-6 opacity-10 text-brand-600 dark:text-white">
          <mat-icon class="material-icons !text-8xl">lightbulb</mat-icon>
        </div>

        <div class="relative z-10">
          <div class="flex items-center gap-2 text-brand-600 dark:text-brand-400 mb-2">
            <mat-icon class="material-icons !text-lg !leading-none !w-5 !h-5">lightbulb</mat-icon>
            <span class="text-[10px] font-bold uppercase tracking-widest text-brand-800/60 dark:text-slate-400">Dica do Dia</span>
          </div>
          <p class="text-sm text-brand-700 dark:text-gray-300 leading-relaxed font-medium">
            {{ currentTip() }}
          </p>
        </div>
      </section>

      <!-- Discrete Instagram Links -->
      @if (!isAutoescola()) {
        <footer class="flex items-center justify-center gap-3 pt-2 pb-2 text-xs text-gray-400 dark:text-slate-500 font-medium">
          <a
            href="https://www.instagram.com/dirigiragora/"
            target="_blank"
            rel="noopener noreferrer"
            class="flex items-center gap-1.5 hover:text-rose-500 dark:hover:text-rose-400 transition-colors"
          >
            <svg class="w-3.5 h-3.5 fill-current shrink-0" viewBox="0 0 24 24">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
            </svg>
            <span>@dirigiragora</span>
          </a>
          <span class="text-gray-300 dark:text-slate-700">•</span>
          <a
            href="https://www.instagram.com/dirigiragora/"
            target="_blank"
            rel="noopener noreferrer"
            class="hover:text-rose-500 dark:hover:text-rose-400 transition-colors underline decoration-dotted underline-offset-2"
          >
            Siga no Instagram
          </a>
        </footer>
      }

    </div>
  `
})
export class HomeComponent implements OnInit {
  currentTip = signal<string>('');
  isAndroidOrWeb = Capacitor.getPlatform() !== 'ios';

  private purchaseService = inject(PurchaseService);
  private snackBar = inject(MatSnackBar);
  private store = inject(AppStoreService);
  private router = inject(Router);
  isAutoescola = this.store.isAutoescola;

  ngOnInit() {
    const randomIndex = Math.floor(Math.random() * TIPS.length);
    this.currentTip.set(TIPS[randomIndex]);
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

  async openPsicotecnico() {
    const url = this.isIosDevice()
      ? 'https://apps.apple.com/br/app/psicot%C3%A9cnico-cnh-do-brasil/id6837783549'
      : 'https://play.google.com/store/apps/details?id=br.com.psicotecnico.cnh.brasil&hl=pt_BR';

    await this.openExternalUrl(url);
  }

  async openAulasPraticas() {
    const platform = Capacitor.getPlatform();
    let url = 'https://www.dirigiragora.com.br';

    if (platform === 'ios') {
      url = 'https://apps.apple.com/br/app/dirigir-agora-cnh-do-brasil/id6801734923';
    } else if (platform === 'android') {
      url = 'https://play.google.com/store/apps/details?id=br.com.dirigiragora&hl=pt_BR';
    }

    await this.openExternalUrl(url);
  }

  async openExamePratico() {
    const url = this.isIosDevice()
      ? 'https://apps.apple.com/br/app/exame-pr%C3%A1tico-cnh-do-brasil/id6835520583'
      : 'https://play.google.com/store/apps/details?id=br.com.examepratico.app';

    await this.openExternalUrl(url);
  }

  async openReview() {
    const platform = Capacitor.getPlatform();
    let url = 'https://play.google.com/store/apps/details?id=br.com.simulado.cnh.brasil';

    if (platform === 'ios') {
      url = 'https://apps.apple.com/us/app/simulado-cnh-do-brasil/id6805708435';
    } else if (platform === 'android') {
      url = 'https://play.google.com/store/apps/details?id=br.com.simulado.cnh.brasil';
    }

    if (Capacitor.isNativePlatform()) {
      try {
        await Browser.open({ url });
      } catch (err) {
        console.log(err);
        window.open(url, '_blank');
      }
    } else {
      window.open(url, '_blank');
    }
  }

  openDonation() {
    if (Capacitor.getPlatform() === 'android') {
      this.purchaseService.donate();
    } else {
      this.snackBar.open('A doação está disponível apenas no aplicativo para Android.', 'Fechar', {
        duration: 4000,
        panelClass: ['error-snackbar']
      });
    }
  }
}

