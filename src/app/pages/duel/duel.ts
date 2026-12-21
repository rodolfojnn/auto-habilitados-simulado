import { Component, ChangeDetectionStrategy, signal, OnInit, OnDestroy, computed, ViewChild, ElementRef, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { DecimalPipe } from '@angular/common';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Capacitor } from '@capacitor/core';
import questionsData from '../../../assets/questions.json';
import { interval, Subscription } from 'rxjs';
import { AppStoreService } from '../../app-store.service';
import { PurchaseService } from '../../purchase.service';
import { SupportModal } from '../../components/support-modal/support-modal';
import { PaymentProcessingModal } from '../../components/payment-processing-modal/payment-processing-modal';
import { PaywallTotalComponent } from '../paywall-total/paywall-total';
import { VideoPromoModal } from '../../components/video-promo-modal/video-promo-modal';

interface RawAnswer {
  text: string;
  is_correct: boolean;
}

interface Question {
  title: string;
  difficulty: string;
  number: number;
  answers: RawAnswer[];
  explanation?: string;
  sign_code_ref?: string;
}

interface DuelAnswer {
  text: string;
  label: string;
  isCorrect: boolean;
  isSelected?: boolean;
}

interface GameFloatingPoint {
  id: number;
  value: string;
  type: 'positive' | 'negative';
  startX: number;
  startY: number;
}

@Component({
  selector: 'app-duel',
  standalone: true,
  imports: [MatIconModule, DecimalPipe, SupportModal, PaymentProcessingModal, PaywallTotalComponent, VideoPromoModal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (shouldRenderPaywallTotal()) {
      <app-paywall-total
        [destino]="'duelo'"
        [embedded]="true"
        (continued)="showPaywallTotal.set(false)"
      />
    } @else {
    <div class="min-h-full bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-white font-sans selection:bg-indigo-500/30 overflow-hidden relative">
      @if (shouldShowPaywall()) {
        <!-- TELA DE PAGAMENTO / VENDA PARA TODOS OS ALUNOS (EXCETO iOS) -->
        <div class="w-full mx-auto min-h-full flex flex-col font-sans animate-fade-in bg-[#f3f9f5] dark:bg-slate-950 px-5 pt-8 pb-10 box-border">

          <!-- Cabeçalho: título, descrição e imagem do alvo -->
          <div class="flex items-start justify-between gap-3">
            <div class="flex-1 min-w-0">
              <h1 class="text-[23px] leading-[1.1] font-black tracking-tight text-[#0d3b2e] dark:text-white">
                Reprovar custa mais caro que <span class="text-[#2f9e4f] dark:text-emerald-400 whitespace-nowrap">R$ 9,90</span>
              </h1>
              <p class="mt-3 text-[14px] leading-relaxed text-slate-600 dark:text-slate-300">
                O simulado completo te prepara para a prova do Detran. E agora você pode continuar estudando com acesso total.
              </p>
            </div>
            <img src="assets/paywall-target-light.png" alt="" aria-hidden="true" class="w-[110px] h-[110px] shrink-0 object-contain drop-shadow-md dark:hidden" />
            <img src="assets/paywall-target-dark.png" alt="" aria-hidden="true" class="hidden dark:block w-[110px] h-[110px] shrink-0 object-contain drop-shadow-md" />
          </div>

          <!-- Lista de benefícios -->
          <div class="mt-6 bg-white dark:bg-slate-900 rounded-[24px] px-5 py-2 border border-slate-100 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.05)] dark:shadow-none">
            <div class="flex items-center gap-4 py-4">
              <div class="w-12 h-12 rounded-2xl bg-[#e6f5ea] dark:bg-emerald-500/15 text-[#2f9e4f] dark:text-emerald-400 flex items-center justify-center shrink-0">
                <mat-icon class="material-icons !text-[28px] !w-7 !h-7 !leading-none">assignment_turned_in</mat-icon>
              </div>
              <div class="min-w-0">
                <h3 class="text-[15px] font-bold text-[#0d1f1a] dark:text-white leading-snug">Simulados completos</h3>
                <p class="text-[13px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">Questões oficiais de prova.</p>
              </div>
            </div>

            <div class="flex items-center gap-4 py-4 border-t border-slate-100 dark:border-white/5">
              <div class="w-12 h-12 rounded-2xl bg-[#e6f5ea] dark:bg-emerald-500/15 text-[#2f9e4f] dark:text-emerald-400 flex items-center justify-center shrink-0">
                <mat-icon class="material-icons !text-[28px] !w-7 !h-7 !leading-none">bar_chart</mat-icon>
              </div>
              <div class="min-w-0">
                <h3 class="text-[15px] font-bold text-[#0d1f1a] dark:text-white leading-snug">Seu desempenho por assunto</h3>
                <p class="text-[13px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">Saiba onde precisa melhorar.</p>
              </div>
            </div>

            <div class="flex items-center gap-4 py-4 border-t border-slate-100 dark:border-white/5">
              <div class="w-12 h-12 rounded-2xl bg-[#e6f5ea] dark:bg-emerald-500/15 text-[#2f9e4f] dark:text-emerald-400 flex items-center justify-center shrink-0">
                <mat-icon class="material-icons !text-[28px] !w-7 !h-7 !leading-none">track_changes</mat-icon>
              </div>
              <div class="min-w-0">
                <h3 class="text-[15px] font-bold text-[#0d1f1a] dark:text-white leading-snug">Evolução no seu ritmo</h3>
                <p class="text-[13px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">Acompanhe seu histórico e progresso.</p>
              </div>
            </div>
          </div>

          <!-- Card de preço -->
          <div class="mt-5 rounded-[24px] bg-gradient-to-r from-[#3aa95a] to-[#2b9448] dark:from-emerald-600 dark:to-emerald-700 text-white px-5 py-5 shadow-lg shadow-emerald-600/20 flex items-stretch gap-3">
            <div class="flex-1 min-w-0 flex flex-col justify-center">
              <span class="self-start px-3 py-1 rounded-full bg-[#1d6b37]/60 text-[10px] font-bold uppercase tracking-wider">Acesso completo</span>
              <div class="mt-2 flex items-baseline gap-1 whitespace-nowrap">
                <span class="text-base font-semibold">R$</span>
                <span class="text-[38px] leading-none font-black tracking-tight">9,90</span>
              </div>
              <p class="text-xs opacity-90 mt-1">Pagamento único</p>
            </div>

            <div class="w-px bg-white/30 shrink-0"></div>

            <div class="w-[120px] shrink-0 flex flex-col items-center justify-center gap-1.5 text-center">
              <mat-icon class="material-icons !text-[28px] !w-7 !h-7 !leading-none">shield</mat-icon>
              <p class="text-[11px] leading-snug font-medium">Compra segura e sem complicação</p>
            </div>
          </div>

          <!-- Botão principal -->
          <button
            type="button"
            (click)="liberarAcesso()"
            class="mt-4 w-full flex items-center justify-center gap-3 bg-[#0b5d3b] hover:bg-[#094d31] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold text-[16px] py-4 px-6 rounded-2xl shadow-lg active:scale-[0.98] transition-all cursor-pointer"
          >
            <mat-icon class="material-icons !text-[22px] !w-[22px] !h-[22px] !leading-none">credit_card</mat-icon>
            <span>Quero continuar agora</span>
            <mat-icon class="material-icons !text-[20px] !w-5 !h-5 !leading-none">arrow_forward</mat-icon>
          </button>

          <!-- Rodapé de segurança -->
          <div class="mt-4 flex items-center justify-center gap-2 text-center text-[11px] leading-snug text-slate-500 dark:text-slate-400">
            <mat-icon class="material-icons !text-[16px] !w-4 !h-4 !leading-none shrink-0">lock</mat-icon>
            <p>
              Você será direcionado para o pagamento seguro.<br />
              Após a confirmação, o acesso será liberado imediatamente.
            </p>
          </div>

          <!-- Suporte ao pagamento sutil e opção para rever vídeo -->
          <div class="mt-3 flex items-center justify-center gap-3 text-center">
            <button
              type="button"
              (click)="showVideoModal.set(true)"
              class="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 hover:underline underline-offset-2 transition-colors cursor-pointer"
            >
              <mat-icon class="material-icons !text-[14px] !w-3.5 !h-3.5 !leading-none">play_circle</mat-icon>
              <span>Ver vídeo</span>
            </button>
            <span class="text-slate-300 dark:text-slate-700 text-[11px]">•</span>
            <button
              type="button"
              (click)="showSupportModal.set(true)"
              class="text-[11px] text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 underline underline-offset-2 transition-colors cursor-pointer"
            >
              Precisa de suporte? clique aqui.
            </button>
          </div>

          <app-support-modal
            [isOpen]="showSupportModal()"
            (closed)="showSupportModal.set(false)"
          />

          <!-- Opção de teste em desenvolvimento / homologação para simular pagamento -->
          <!-- Não excluir código abaixo, quando eu precisar vou descomentar -->
          <!-- <div class="mt-4 text-center">
            <button
              type="button"
              (click)="simularPagamentoTeste()"
              class="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer opacity-75 hover:opacity-100"
            >
              [Ambiente de Teste: Simular Pagamento Aprovado]
            </button>
          </div> -->

        </div>
      } @else if (!isStarted()) {
        <!-- Home State within Duel -->
        <div class="px-5 pt-6 pb-24 max-w-2xl mx-auto min-h-full flex flex-col">

          <header class="mb-6 text-center relative">
            @if (isPaid()) {
              <div class="mb-3 inline-flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400 px-3 py-1 rounded-full text-xs font-bold">
                <mat-icon class="material-icons !text-sm">verified</mat-icon>
                <span>Acesso Ilimitado Ativo</span>
                <!-- Não excluir código abaixo, quando eu precisar vou descomentar -->
                <!-- <button type="button" (click)="resetarPagamentoTeste()" class="ml-2 text-[10px] text-slate-400 dark:text-slate-500 hover:underline cursor-pointer" title="Permite testar novamente a tela de bloqueio">[testar tela de venda]</button> -->
              </div>
            }
            <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Duelo Ao Vivo</h1>
            <p class="text-gray-600 dark:text-slate-400 text-sm mt-1">Batalha de conhecimento</p>
          </header>

          <!-- Instructions -->
          <div class="flex-grow">
            <h3 class="text-xl font-black text-brand-600 dark:text-brand-400 mb-6 px-1">Como funciona?</h3>
            <ul class="space-y-4">
              @for (item of instructions; track item.icon) {
                <li class="flex items-start gap-4">
                  <div class="p-2.5 rounded-xl mt-0.5 shrink-0" [class]="item.bg + ' ' + item.text">
                    <mat-icon class="material-icons text-xl w-5 h-5 leading-[20px]">{{ item.icon }}</mat-icon>
                  </div>
                  <p class="text-base text-slate-600 dark:text-slate-300 font-medium leading-relaxed pt-0.5" [innerHTML]="item.label">
                  </p>
                </li>
              }
            </ul>
          </div>

          <!-- Action Button -->
          <div class="mt-auto pt-6 pb-2">
            <button
              (click)="startDuel()"
              class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-lg py-4 px-6 rounded-2xl shadow-xl shadow-indigo-600/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <span>Procurar Oponente</span>
              <mat-icon class="material-icons">search</mat-icon>
            </button>
          </div>
        </div>
      } @else if (isSearching()) {
        <!-- Searching State -->
        <div class="px-5 pt-6 pb-24 max-w-2xl mx-auto h-full flex flex-col justify-center items-center text-center pt-32">
          @if (!isFound()) {
            <div class="w-24 h-24 rounded-full bg-indigo-500/10 flex items-center justify-center mb-8 relative">
              <div class="absolute inset-0 rounded-full border-4 border-indigo-500/30 animate-radar-ping"></div>
              <div class="absolute inset-0 rounded-full border-2 border-indigo-400/50 animate-radar-ping-slow"></div>
              <mat-icon class="material-icons text-indigo-500 dark:text-indigo-400" style="font-size: 48px; width: 48px; height: 48px;">radar</mat-icon>
            </div>
            <h2 class="text-3xl font-black text-slate-900 dark:text-white mb-4">Buscando oponente...</h2>
            <p class="text-slate-500 dark:text-slate-400 mb-12 max-w-md font-medium leading-relaxed">Prepare-se para o duelo! Você será conectado em breve com um aluno do mesmo nível.</p>

            <div class="flex gap-3 mb-10">
              <div class="w-3 h-3 rounded-full bg-indigo-500 animate-bounce"></div>
              <div class="w-3 h-3 rounded-full bg-indigo-500 animate-bounce [animation-delay:200ms]"></div>
              <div class="w-3 h-3 rounded-full bg-indigo-500 animate-bounce [animation-delay:400ms]"></div>
            </div>

            <button (click)="cancelSearch()" class="text-slate-500 font-bold hover:text-slate-900 dark:hover:text-white transition-colors">Cancelar Busca</button>
          } @else {
            <div class="w-24 h-24 rounded-full bg-emerald-500/10 flex items-center justify-center mb-6 relative">
              <div class="absolute inset-0 rounded-full border-4 border-emerald-500/30 animate-pulse-success"></div>
              <mat-icon class="material-icons text-emerald-500" style="font-size: 48px; width: 48px; height: 48px;">person_add</mat-icon>
            </div>
            <h2 class="text-3xl font-black text-emerald-500 mb-4 tracking-tight animate-fade-in-up">Oponente Encontrado!</h2>

            <div class="bg-white dark:bg-slate-800 rounded-3xl p-5 shadow-lg shadow-emerald-500/5 border border-slate-100 dark:border-slate-700/50 mb-8 w-full max-w-xs animate-fade-in-up [animation-delay:200ms]">
               <div class="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Seu Adversário</div>
               <div class="flex items-center justify-center gap-4">
                 <div class="w-14 h-14 rounded-full border-2 border-purple-500/30 bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center shrink-0">
                   <span class="text-inherit font-black text-purple-600 dark:text-purple-400">{{ rivalInitials() }}</span>
                 </div>
                 <div class="flex flex-col text-left">
                   <span class="font-black text-slate-900 dark:text-white text-lg leading-tight">{{ rivalName() }}</span>
                   <span class="text-[10px] font-black opacity-60 uppercase tracking-widest text-slate-500 mt-0.5">{{ rivalCityUf() }}</span>
                 </div>
               </div>
            </div>

            <!-- Countdown -->
            <div class="flex flex-col items-center justify-center mt-2 animate-fade-in-up [animation-delay:400ms]">
              <div class="relative w-24 h-24 flex items-center justify-center">
                @for (c of [searchCountdown()]; track c) {
                  <div class="absolute text-[80px] font-black text-indigo-600 dark:text-indigo-400 tabular-nums drop-shadow-lg animate-countdown-pop leading-none">
                    {{ c }}
                  </div>
                }
              </div>
              <p class="text-slate-400 font-bold uppercase tracking-[0.2em] mt-2 text-[10px]">Preparando a partida</p>
            </div>
          }
        </div>
      } @else {
        <!-- Live Duel Game State -->
        <div class="flex flex-col h-full max-w-2xl mx-auto overflow-hidden transition-colors"
          [class.animate-flash-error]="hasAnswered() && !isLastAnswerCorrect()"
          [class.animate-flash-success]="hasAnswered() && isLastAnswerCorrect()">

          <!-- Win Celebration Overlay -->
          @if (showWinCelebration()) {
            <div class="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-slate-950/90 backdrop-blur-sm animate-fade-in overflow-hidden">
               <!-- Rays -->
               <div class="absolute w-[200vw] h-[200vw] animate-spin-slow opacity-20" style="background: repeating-conic-gradient(from 0deg, transparent 0deg 15deg, #10b981 15deg 30deg);"></div>

               <!-- Particles -->
               @for (p of winParticles; track p.id) {
                 <div class="absolute w-3 h-3 rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)] opacity-0"
                      [class]="p.colorClass"
                      [style.left.%]="p.x"
                      [style.animation]="p.animation">
                 </div>
               }

               <!-- Trophy & Text -->
               <div class="relative z-10 flex flex-col items-center animate-win-pop">
                 <div class="relative">
                   <div class="absolute inset-0 bg-yellow-400 blur-[50px] opacity-60 rounded-full animate-pulse"></div>
                   <mat-icon class="text-yellow-400 !w-40 !h-40 !text-[160px] drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]">emoji_events</mat-icon>
                 </div>
                 <h1 class="text-6xl font-black text-white uppercase tracking-tighter mt-8 drop-shadow-[0_4px_10px_rgba(0,0,0,0.8)]" style="text-shadow: -2px -2px 0 #10b981, 2px -2px 0 #10b981, -2px 2px 0 #10b981, 2px 2px 0 #10b981, 0px -2px 0 #10b981, 0px 2px 0 #10b981, -2px 0px 0 #10b981, 2px 0px 0 #10b981;">VITÓRIA!</h1>
                 <div class="mt-4 px-6 py-2 bg-emerald-500/20 border-2 border-emerald-500 rounded-full backdrop-blur-md">
                   <p class="text-emerald-300 font-black text-xl tracking-widest">+ {{ myPoints() }} PONTOS</p>
                 </div>
               </div>
            </div>
          }

          <!-- Success Pop Overlay -->
          @if (isCorrectAnim()) {
            <div class="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none animate-success-pop">
              <div class="bg-emerald-500 text-white rounded-full p-8 shadow-2xl shadow-emerald-500/50">
                <mat-icon class="material-icons !text-[80px] !w-20 !h-20 !leading-none">check</mat-icon>
              </div>
            </div>
          }

          <!-- Error Pop Overlay -->
          @if (isWrongAnim()) {
            <div class="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none animate-error-pop">
              <div class="bg-rose-500 text-white rounded-full p-8 shadow-2xl shadow-rose-500/50">
                <mat-icon class="material-icons !text-[80px] !w-20 !h-20 !leading-none">close</mat-icon>
              </div>
            </div>
          }

          <!-- Removed old Game Point Anim Overlay -->

          <!-- Header (Compact with Timer) -->
          <header class="flex items-center justify-between px-6 py-2.5 shrink-0 border-b border-slate-200 dark:border-white/5 bg-white dark:bg-[#020617]">
            <button (click)="cancelSearch()" class="w-9 h-9 flex items-center justify-center bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/5 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
              <mat-icon class="text-slate-600 dark:text-white !text-lg">chevron_left</mat-icon>
            </button>
            <div class="flex flex-col items-center">
              <div class="flex items-center gap-1.5 mb-0.5">
                <mat-icon class="text-indigo-600 dark:text-indigo-400 !text-sm !w-4 !h-4">schedule</mat-icon>
                <span class="text-base font-black tabular-nums tracking-tight text-slate-900 dark:text-white">{{ formattedTime() }}</span>
              </div>
              <div class="flex items-center gap-1">
                <span class="w-1 h-1 rounded-full bg-emerald-500 animate-pulse"></span>
                <span class="text-[8px] font-black text-emerald-500 uppercase tracking-widest leading-none">AO VIVO</span>
              </div>
            </div>
            <button (click)="cancelSearch()" class="h-9 px-4 flex items-center justify-center bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-500 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-colors">
              Sair
            </button>
          </header>

          <div class="flex-1 flex flex-col px-5 pt-2 pb-4 overflow-hidden">
            <!-- Question Progress -->
            <div class="mb-3 shrink-0">
              <div class="text-center mb-1">
                <span class="text-[9px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.2em]">QUESTÃO {{ (currentIndex() + 1) | number:'1.0' }} DE {{ totalQuestions }}</span>
              </div>
              <div class="h-1.5 w-full bg-slate-200 dark:bg-slate-900 rounded-full overflow-hidden border border-slate-300 dark:border-white/5">
                <div class="h-full bg-gradient-to-r from-indigo-600 to-purple-600 transition-all duration-500 shadow-[0_0_8px_rgba(79,70,229,0.4)]" [style.width.%]="progress()"></div>
              </div>
            </div>

            <!-- Question Text -->
            <div class="text-center mb-4 shrink-0 bg-white dark:bg-slate-800 rounded-[2rem] p-6 shadow-md border border-slate-100 dark:border-white/5 transition-all"
              [class.animate-shake]="hasAnswered() && !isLastAnswerCorrect()"
              [class.animate-pulse-success]="hasAnswered() && isLastAnswerCorrect()">
              @if (currentQuestion()?.sign_code_ref) {
                <div class="mb-4 flex justify-center">
                  <div class="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-3xl border border-slate-100 dark:border-white/5 mx-auto w-24 h-24 md:w-32 md:h-32 shadow-inner relative overflow-hidden group flex items-center justify-center">
                    <div class="absolute inset-0 bg-gradient-to-tr from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <img
                      [src]="'assets/placas/' + currentQuestion()?.sign_code_ref + '.svg'"
                      [alt]="'Placa ' + currentQuestion()?.sign_code_ref"
                      class="w-full h-full object-contain drop-shadow-md"
                      (error)="handleImageError($event)"
                    />
                  </div>
                </div>
              }
              <h2 class="text-lg font-black leading-tight text-slate-900 dark:text-white px-2">{{ currentQuestion()?.title }}</h2>
            </div>

            <!-- Answers -->
            <div class="space-y-3 flex-grow overflow-y-auto pr-1 pb-32">
              @for (answer of answers(); track answer.label) {
                <button
                  (click)="selectAnswer(answer)"
                  [disabled]="hasAnswered()"
                  class="w-full p-4 rounded-3xl border-2 text-left transition-all flex items-start gap-4 group relative overflow-hidden"
                  [class]="getAnswerClasses(answer)"
                >
                  <div class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-bold text-sm transition-colors"
                    [class]="getBadgeClasses(answer)">
                    {{ answer.label }}
                  </div>
                  <span class="text-sm font-semibold leading-snug pt-1 flex-1" [class]="getTextClasses(answer)">
                    {{ answer.text }}
                  </span>
                  @if (hasAnswered()) {
                    @if (answer.isCorrect) {
                      <mat-icon class="material-icons shrink-0 text-emerald-500 pt-1">check_circle</mat-icon>
                    } @else if (answer.isSelected) {
                      <mat-icon class="material-icons shrink-0 text-rose-500 pt-1">cancel</mat-icon>
                    }
                  }
                </button>
              }
            </div>

            <!-- Interactive Summary Trigger -->
            <div class="fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
              <div
                (click)="toggleStats()"
                (keydown.enter)="toggleStats()"
                tabindex="0"
                class="w-full max-w-2xl mx-auto px-6 py-4 cursor-pointer select-none group flex flex-col transition-all active:scale-[0.99] hover:bg-slate-50 dark:hover:bg-slate-800/50"
              >
                <div class="flex items-center justify-between">
                <!-- Player You -->
                <div class="flex items-center gap-3">
                  <div #myAvatar class="w-12 h-12 rounded-full border-2 border-blue-500/30 dark:border-blue-500/50 bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center relative">
                    <span class="text-sm font-black text-blue-600 dark:text-blue-400">{{ myInitials() }}</span>
                  </div>
                  <div class="flex flex-col">
                    <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">{{ myName() }} <span class="font-bold opacity-60 text-[8px] mt-0.5"></span></span>
                    <span class="text-sm font-black text-slate-900 dark:text-white">{{ myPointsFormatted() }} pts</span>
                  </div>
                </div>

                <!-- VS Badge -->
                <div class="px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  <span class="font-black text-xs italic text-slate-400 dark:text-slate-500">VS</span>
                </div>

                <!-- Rival -->
                <div class="flex items-center gap-3">
                  <div class="flex flex-col items-end">
                    <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1"><span class="font-bold opacity-60 text-[8px] mt-0.5"></span> {{ rivalName() }}</span>
                    <span class="text-sm font-black text-slate-900 dark:text-white">{{ rivalPointsFormatted() }} pts</span>
                  </div>
                  <div #rivalAvatar class="w-12 h-12 rounded-full border-2 border-purple-500/30 dark:border-purple-500/50 bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center relative">
                    <span class="text-sm font-black text-purple-600 dark:text-purple-400">{{ rivalInitials() }}</span>
                  </div>
                </div>
              </div>
              <div class="mt-3 flex justify-center">
                 <div class="px-3 py-1 bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400 rounded-full text-[10px] font-bold uppercase tracking-wider group-hover:bg-indigo-100 dark:group-hover:bg-indigo-500/20 transition-colors">
                   Ver detalhes da partida
                 </div>
              </div>
            </div>
            </div>
          </div>
        </div>

        <!-- Action Sheet Drawer (Stats) -->
        <div
          class="fixed inset-0 z-[60] transition-all duration-300 ease-out flex flex-col justify-end"
          [class.pointer-events-none]="!showStats()"
          [class.bg-slate-950/60]="showStats()"
        >
          <div (click)="!isFinished() && toggleStats()" (keydown.enter)="!isFinished() && toggleStats()" tabindex="0" class="absolute inset-0"></div>

          <div
            class="w-full max-w-lg mx-auto bg-slate-900 border-t-2 border-slate-800 rounded-t-[2.5rem] p-6 pb-8 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] relative transition-transform duration-300 ease-out"
            [class.translate-y-full]="!showStats()"
            [class.translate-y-0]="showStats()"
          >
            <!-- Handle -->
            @if (!isFinished()) {
                <div class="absolute left-1/2 -top-3 -translate-x-1/2 w-16 h-1.5 bg-slate-700/50 rounded-full"></div>
            }

            <div class="text-center mb-6 pt-2">
              <h3 class="text-xl font-black text-white uppercase italic tracking-wide">
                {{ isFinished() ? (myPoints() > rivalPoints() ? '🏆 VOCÊ VENCEU!' : (myPoints() === rivalPoints() ? '🤝 EMPATE!' : '💥 VOCÊ PERDEU!')) : 'Placar da Partida' }}
              </h3>
            </div>

            <!-- Stats Container -->
            <div class="bg-slate-800/50 rounded-3xl border border-slate-700/50 mb-6 shadow-inner">

              <!-- Main Score (Points) -->
              <div class="flex justify-between items-center p-5 border-b border-slate-700/50 relative bg-slate-800/30 rounded-t-[1.5rem]">
                <div class="absolute top-0 bottom-0 left-1/2 w-px bg-slate-700/50 -translate-x-1/2"></div>

                <!-- You -->
                <div class="flex-1 text-center">
                   <div #myAvatarModal class="w-12 h-12 mx-auto rounded-full border-2 flex items-center justify-center mb-2 relative shadow-[0_0_15px_rgba(59,130,246,0.2)]"
                        [class]="myPoints() >= rivalPoints() ? 'border-emerald-500/50 bg-emerald-500/20' : 'border-blue-500/50 bg-blue-500/20'">
                     <span class="text-sm font-black" [class]="myPoints() >= rivalPoints() ? 'text-emerald-400' : 'text-blue-400'">{{ myInitials() }}</span>
                   </div>
                   <div class="text-3xl font-black text-white tabular-nums" [class.text-emerald-400]="isFinished() && myPoints() >= rivalPoints()">{{ myPointsFormatted() }}</div>
                   <div class="flex flex-col mt-1">
                     <span class="text-[10px] font-black uppercase tracking-widest leading-none" [class]="myPoints() >= rivalPoints() ? 'text-emerald-400' : 'text-blue-400'">{{ myName() }}</span>
                     <span class="text-[8px] font-black opacity-50 uppercase tracking-widest text-slate-400 mt-0.5">{{ myCityUf() }}</span>
                   </div>
                </div>

                <!-- Center -->
                <div class="w-10 h-10 rounded-full bg-slate-900 border-2 border-slate-700 flex items-center justify-center shadow-inner relative z-10 shrink-0">
                   <span class="text-sm font-black italic text-slate-400">VS</span>
                </div>

                <!-- Rival -->
                <div class="flex-1 text-center">
                   <div #rivalAvatarModal class="w-12 h-12 mx-auto rounded-full border-2 flex items-center justify-center mb-2 relative shadow-[0_0_15px_rgba(168,85,247,0.2)]"
                        [class]="rivalPoints() > myPoints() ? 'border-emerald-500/50 bg-emerald-500/20' : 'border-purple-500/50 bg-purple-500/20'">
                     <span class="text-sm font-black" [class]="rivalPoints() > myPoints() ? 'text-emerald-400' : 'text-purple-400'">{{ rivalInitials() }}</span>
                   </div>
                   <div class="text-3xl font-black text-white tabular-nums" [class.text-emerald-400]="isFinished() && rivalPoints() > myPoints()">{{ rivalPointsFormatted() }}</div>
                   <div class="flex flex-col mt-1">
                     <span class="text-[10px] font-black uppercase tracking-widest leading-none" [class]="rivalPoints() > myPoints() ? 'text-emerald-400' : 'text-purple-400'">{{ rivalName() }}</span>
                     <span class="text-[8px] font-black opacity-50 uppercase tracking-widest text-slate-400 mt-0.5">{{ rivalCityUf() }}</span>
                   </div>
                </div>
              </div>

              <!-- Detailed Stats -->
              <div class="py-3 px-1">
                <!-- Questão -->
                <div class="flex items-center justify-between py-2 relative group hover:bg-slate-800/40 transition-colors">
                  <div class="text-xl font-black text-blue-400 tabular-nums text-center w-1/3">{{ myCorrect() + myErrors() }}<span class="text-xs text-blue-400/50">/{{ totalQuestions }}</span></div>
                  <div class="w-1/3 flex justify-center relative z-10">
                    <div class="text-[9px] font-black text-slate-400 uppercase tracking-widest text-center bg-slate-900 border border-slate-700/50 rounded-lg py-1 px-3 shadow-md">Respondidas</div>
                  </div>
                  <div class="text-xl font-black text-purple-400 tabular-nums text-center w-1/3">{{ rivalCorrect() + rivalErrors() }}<span class="text-xs text-purple-400/50">/{{ totalQuestions }}</span></div>
                </div>

                <!-- Acertos -->
                <div class="flex items-center justify-between py-2 relative group hover:bg-slate-800/40 transition-colors">
                  <div class="text-xl font-black text-emerald-400 tabular-nums text-center w-1/3">{{ myCorrect() | number:'2.0' }}</div>
                  <div class="w-1/3 flex justify-center relative z-10">
                    <div class="text-[9px] font-black text-emerald-500/80 uppercase tracking-widest text-center bg-emerald-500/10 border border-emerald-500/20 rounded-lg py-1 px-3 shadow-md">Acertos</div>
                  </div>
                  <div class="text-xl font-black text-emerald-400 tabular-nums text-center w-1/3">{{ rivalCorrect() | number:'2.0' }}</div>
                </div>

                <!-- Erros -->
                <div class="flex items-center justify-between py-2 relative group hover:bg-slate-800/40 transition-colors">
                  <div class="text-xl font-black text-rose-400 tabular-nums text-center w-1/3">{{ myErrors() | number:'2.0' }}</div>
                  <div class="w-1/3 flex justify-center relative z-10">
                    <div class="text-[9px] font-black text-rose-500/80 uppercase tracking-widest text-center bg-rose-500/10 border border-rose-500/20 rounded-lg py-1 px-3 shadow-md">Erros</div>
                  </div>
                  <div class="text-xl font-black text-rose-400 tabular-nums text-center w-1/3">{{ rivalErrors() | number:'2.0' }}</div>
                </div>
              </div>
            </div>

            <button
              (click)="isFinished() ? cancelSearch() : toggleStats()"
              class="w-full py-4 bg-indigo-500 hover:bg-indigo-400 text-white font-black text-sm uppercase tracking-widest rounded-xl transition-all active:scale-[0.98] border-b-4 border-indigo-700 active:border-b-0 active:translate-y-1 block"
            >
              {{ isFinished() ? 'Novo Duelo' : 'Continuar Duelo' }}
            </button>
          </div>
        </div>
      }

      <!-- Top Level Game Point Anim Overlay Fixed -->
      @for (fp of myFloatingPoints(); track fp.id) {
        <div
          class="fixed pointer-events-none z-[9999] font-black text-4xl animate-float-up-game drop-shadow-md"
          [class.text-emerald-500]="fp.type === 'positive'"
          [class.text-rose-500]="fp.type === 'negative'"
          style="-webkit-text-stroke: 1px white;"
          [style.left.px]="fp.startX"
          [style.top.px]="fp.startY"
        >
          {{ fp.value }}
        </div>
      }
      @for (fp of rivalFloatingPoints(); track fp.id) {
        <div
          class="fixed pointer-events-none z-[9999] font-black text-4xl animate-float-up-game drop-shadow-md"
          [class.text-emerald-500]="fp.type === 'positive'"
          [class.text-rose-500]="fp.type === 'negative'"
          style="-webkit-text-stroke: 1px white;"
          [style.left.px]="fp.startX"
          [style.top.px]="fp.startY"
        >
          {{ fp.value }}
        </div>
      }

      <app-payment-processing-modal
        [isOpen]="purchaseService.isProcessingPayment()"
        [isChecking]="purchaseService.isCheckingStatus()"
        [isApproved]="purchaseService.paymentConfirmedJustNow() || (isPaid() && purchaseService.isProcessingPayment())"
        (verify)="purchaseService.verifyPaymentManually()"
        (restart)="purchaseService.restartApp()"
        (closed)="purchaseService.dismissProcessingModal()"
      />

      <app-video-promo-modal
        [isOpen]="showVideoModal()"
        [videoId]="'sjbvJyDRvog'"
        [ctaLabel]="shouldShowPaywall() ? 'Fechar e continuar' : 'Fechar e começar'"
        (closed)="showVideoModal.set(false)"
      />
    </div>
    }
  `,
  styles: [`
    :host { display: block; height: 100%; }

    @keyframes radar-ping {
      0% { transform: scale(0.8); opacity: 0.8; }
      100% { transform: scale(2.5); opacity: 0; }
    }

    @keyframes radar-ping-slow {
      0% { transform: scale(1); opacity: 0.5; }
      100% { transform: scale(2); opacity: 0; }
    }

    @keyframes bounce-short {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-3px); }
    }

    .animate-radar-ping { animation: radar-ping 2s cubic-bezier(0, 0, 0.2, 1) infinite; }
    .animate-radar-ping-slow { animation: radar-ping-slow 3s cubic-bezier(0, 0, 0.2, 1) infinite; }
    .animate-bounce-short { animation: bounce-short 0.5s ease-in-out infinite; }

    .animate-float-up-game { animation: floatUpGame 1.5s ease-out forwards; }
    .animate-shake { animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both; }
    .animate-pulse-success { animation: pulseSuccess 0.5s ease-out; }
    .animate-flash-error { animation: flashError 0.5s ease-out; }
    .animate-flash-success { animation: flashSuccess 0.5s ease-out; }
    .animate-error-pop { animation: errorPop 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
    .animate-success-pop { animation: successPop 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
    .animate-fade-in-up { animation: fadeInUp 0.5s ease-out forwards; opacity: 0; transform: translateY(10px); }

    @keyframes floatUpGame {
      0% { opacity: 0; transform: translate(-50%, 0) scale(0.5); }
      15% { opacity: 1; transform: translate(-50%, -40px) scale(1.4); }
      30% { opacity: 1; transform: translate(-50%, -35px) scale(1); }
      80% { opacity: 1; transform: translate(-50%, -80px) scale(1); }
      100% { opacity: 0; transform: translate(-50%, -120px) scale(0.9); }
    }
    @keyframes shake {
      10%, 90% { transform: translate3d(-4px, 0, 0); }
      20%, 80% { transform: translate3d(6px, 0, 0); }
      30%, 50%, 70% { transform: translate3d(-10px, 0, 0); }
      40%, 60% { transform: translate3d(10px, 0, 0); }
    }
    @keyframes pulseSuccess {
      0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4); }
      50% { transform: scale(1.05); box-shadow: 0 0 30px 15px rgba(16, 185, 129, 0); }
      100% { transform: scale(1); }
    }
    @keyframes flashError {
      0% { background-color: transparent; }
      20% { background-color: rgba(244, 63, 94, 0.3); }
      100% { background-color: transparent; }
    }
    @keyframes flashSuccess {
      0% { background-color: transparent; }
      20% { background-color: rgba(16, 185, 129, 0.3); }
      100% { background-color: transparent; }
    }
    @keyframes errorPop {
      0% { transform: scale(0) rotate(-45deg); opacity: 0; }
      30% { transform: scale(1.2) rotate(0deg); opacity: 1; }
      70% { transform: scale(1) rotate(0deg); opacity: 1; }
      100% { transform: scale(2); opacity: 0; }
    }
    @keyframes successPop {
      0% { transform: scale(0) rotate(45deg); opacity: 0; }
      30% { transform: scale(1.2) rotate(0deg); opacity: 1; }
      70% { transform: scale(1) rotate(0deg); opacity: 1; }
      100% { transform: scale(2); opacity: 0; }
    }
    @keyframes fadeInUp {
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes countdownPop {
      0% { transform: scale(0.3); opacity: 0; }
      20% { transform: scale(1.2); opacity: 1; }
      40% { transform: scale(1); opacity: 1; }
      80% { transform: scale(1); opacity: 1; }
      100% { transform: scale(0.8); opacity: 0; }
    }
    .animate-countdown-pop { animation: countdownPop 1s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }

    @keyframes spin-slow {
      to { transform: rotate(360deg); }
    }
    .animate-spin-slow { animation: spin-slow 20s linear infinite; }

    @keyframes winPop {
      0% { transform: scale(0.5); opacity: 0; }
      40% { transform: scale(1.1); opacity: 1; }
      60% { transform: scale(0.95); opacity: 1; }
      100% { transform: scale(1); opacity: 1; }
    }
    .animate-win-pop { animation: winPop 1.2s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }

    @keyframes floatUpWin {
      0% { transform: translateY(100vh) rotate(0deg) scale(0.5); opacity: 0; }
      10% { opacity: 1; transform: translateY(80vh) rotate(45deg) scale(1); }
      90% { opacity: 1; transform: translateY(-80vh) rotate(315deg) scale(1); }
      100% { transform: translateY(-100vh) rotate(360deg) scale(0.5); opacity: 0; }
    }

    @keyframes fadeIn {
      to { opacity: 1; }
    }
    .animate-fade-in { animation: fadeIn 0.5s ease-out forwards; opacity: 0; }
  `]
})
export class DuelComponent implements OnInit, OnDestroy {
  @ViewChild('myAvatar') myAvatarRef?: ElementRef<HTMLElement>;
  @ViewChild('rivalAvatar') rivalAvatarRef?: ElementRef<HTMLElement>;
  @ViewChild('myAvatarModal') myAvatarModalRef?: ElementRef<HTMLElement>;
  @ViewChild('rivalAvatarModal') rivalAvatarModalRef?: ElementRef<HTMLElement>;

  private chatVisibility = inject(AppStoreService);
  public purchaseService = inject(PurchaseService);
  private snackBar = inject(MatSnackBar);

  isAutoescola = this.chatVisibility.isAutoescola;
  isPaid = this.chatVisibility.isPaid;
  isAndroid = computed(() => {
    const platform = Capacitor.getPlatform();
    // Condicionado para Android (no iOS ainda não há pagamento, portanto não exibe).
    // Na web (preview de desenvolvimento), mantém habilitado para visualização/testes.
    return platform === 'android' || platform === 'web';
  });
  shouldShowPaywall = computed(() => this.isAndroid() && !this.isPaid());
  showPaywallTotal = signal<boolean>(false);
  shouldRenderPaywallTotal = computed(() => this.showPaywallTotal() && this.chatVisibility.shouldShowPaywallTotal());
  showSupportModal = signal<boolean>(false);
  showVideoModal = signal<boolean>(false);

  isStarted = signal<boolean>(false);
  isSearching = signal<boolean>(false);
  isFound = signal<boolean>(false);
  searchCountdown = signal<number>(5);
  showStats = signal<boolean>(false);
  isFinished = signal<boolean>(false);

  showWinCelebration = signal<boolean>(false);

  isCorrectAnim = signal<boolean>(false);
  isWrongAnim = signal<boolean>(false);
  myFloatingPoints = signal<GameFloatingPoint[]>([]);
  rivalFloatingPoints = signal<GameFloatingPoint[]>([]);
  private nextFpId = 0;

  myName = signal<string>('Você');
  myInitials = signal<string>('VU');

  winParticles = Array.from({ length: 40 }).map((_, i) => ({
    id: i,
    x: Math.floor(Math.random() * 100),
    colorClass: ['bg-yellow-400', 'bg-emerald-400', 'bg-blue-400', 'bg-purple-400', 'bg-white'][i % 5],
    animation: `floatUpWin ${1.5 + Math.random() * 2}s linear forwards ${Math.random() * 0.5}s`
  }));

  questions = signal<Question[]>([]);
  currentIndex = signal<number>(0);
  answers = signal<DuelAnswer[]>([]);

  myPoints = signal<number>(0);
  myCorrect = signal<number>(0);
  myErrors = signal<number>(0);

  rivalPoints = signal<number>(0);
  rivalCorrect = signal<number>(0);
  rivalErrors = signal<number>(0);

  rivalName = signal<string>('Rival');
  rivalInitials = signal<string>('R');
  rivalCityUf = signal<string>('São Paulo - SP');
  myCityUf = signal<string>('São Paulo - SP');

  timeElapsed = signal<number>(0);
  private timerSubscription?: Subscription;
  private rivalSubscription?: Subscription;
  private findTimeoutRef?: any;
  private countdownIntervalRef?: any;

  readonly totalQuestions = 10;

  instructions = [
    { icon: 'shuffle', label: 'Você será conectado com um <strong class="text-brand-900 dark:text-white">jogador aleatório</strong>.', bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-400' },
    { icon: 'format_list_numbered', label: 'O duelo contém <strong class="text-brand-900 dark:text-white">10 questões</strong> de múltipla escolha.', bg: 'bg-indigo-100 dark:bg-indigo-900/30', text: 'text-indigo-600 dark:text-indigo-400' },
    { icon: 'check_circle', label: 'Vence quem tiver o melhor <strong class="text-brand-900 dark:text-white">equilíbrio</strong> de acertos e tempo!', bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-600 dark:text-emerald-400' }
  ];

  formattedTime = computed(() => {
    const mins = Math.floor(this.timeElapsed() / 60);
    const secs = this.timeElapsed() % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  });

  progress = computed(() => {
    return Math.round(((this.currentIndex()) / this.totalQuestions) * 100);
  });

  currentQuestion = computed(() => {
     if (this.questions().length === 0) return null;
     return this.questions()[this.currentIndex()];
  });

  hasAnswered = computed(() => {
     return this.answers().some(a => a.isSelected);
  });

  isLastAnswerCorrect = computed(() => {
     return this.answers().some(a => a.isSelected && a.isCorrect);
  });

  myPointsFormatted = computed(() => this.myPoints().toString());
  rivalPointsFormatted = computed(() => this.rivalPoints().toString());

  ngOnInit() {
    if (this.chatVisibility.shouldShowPaywallTotal()) {
      const hasBypass = this.chatVisibility.consumePaywallTotalBypass('duelo');
      this.showPaywallTotal.set(!hasBypass);
    }
    if (!this.isPaid()) {
      this.showVideoModal.set(true);
    }
    this.checkLeadStatus();
  }

  ngOnDestroy() {
    this.timerSubscription?.unsubscribe();
    this.rivalSubscription?.unsubscribe();
    this.chatVisibility.showChat.set(true);
  }

  toggleStats() {
    this.showStats.update(v => !v);
  }

  getAnswerClasses(answer: DuelAnswer): string {
    if (!this.hasAnswered()) {
      return 'border-slate-200 dark:border-white/10 bg-white dark:bg-slate-800 md:hover:border-indigo-400 md:hover:bg-indigo-50/30 dark:md:hover:bg-indigo-500/10 active:border-indigo-400 active:bg-indigo-50/30 dark:active:bg-indigo-500/10 text-slate-700 dark:text-slate-300';
    }

    if (answer.isCorrect) {
      return 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400';
    }

    if (answer.isSelected && !answer.isCorrect) {
      return 'border-rose-500 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400';
    }

    return 'border-slate-100 dark:border-white/5 opacity-50 bg-white dark:bg-slate-800 text-slate-400';
  }

  getBadgeClasses(answer: DuelAnswer): string {
    if (!this.hasAnswered()) {
      return 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 md:group-hover:bg-indigo-500 md:group-hover:text-white group-active:bg-indigo-500 group-active:text-white';
    }

    if (answer.isCorrect) {
      return 'bg-emerald-500 text-white';
    }

    if (answer.isSelected && !answer.isCorrect) {
      return 'bg-rose-500 text-white';
    }

    return 'bg-slate-50 dark:bg-slate-800 text-slate-300 dark:text-slate-600';
  }

  getTextClasses(answer: DuelAnswer): string {
    if (!this.hasAnswered()) return 'text-slate-700 dark:text-slate-300';
    if (answer.isCorrect) return 'text-emerald-800 dark:text-emerald-300';
    if (answer.isSelected && !answer.isCorrect) return 'text-rose-800 dark:text-rose-300';
    return 'text-slate-400 dark:text-slate-600';
  }

  private showPointsAnim(target: 'me' | 'rival', value: string, type: 'positive' | 'negative') {
    const id = this.nextFpId++;

    let startX = window.innerWidth / 2;
    let startY = window.innerHeight / 2;

    const useModal = this.showStats();
    let el: HTMLElement | undefined;

    if (useModal) {
      el = target === 'me' ? this.myAvatarModalRef?.nativeElement : this.rivalAvatarModalRef?.nativeElement;
    }

    if (!el) {
      el = target === 'me' ? this.myAvatarRef?.nativeElement : this.rivalAvatarRef?.nativeElement;
    }

    if (el) {
      const rect = el.getBoundingClientRect();
      startX = rect.left + rect.width / 2;
      startY = rect.top + rect.height / 2;
    }

    const newFp: GameFloatingPoint = { id, value, type, startX, startY };

    if (target === 'me') {
      this.myFloatingPoints.update(list => [...list, newFp]);
      setTimeout(() => {
        this.myFloatingPoints.update(list => list.filter(f => f.id !== id));
      }, 1500);
    } else {
      this.rivalFloatingPoints.update(list => [...list, newFp]);
      setTimeout(() => {
        this.rivalFloatingPoints.update(list => list.filter(f => f.id !== id));
      }, 1500);
    }
  }

  private triggerVibration() {
    if ('vibrate' in navigator) {
      navigator.vibrate(200);
    }
  }

  selectAnswer(answer: DuelAnswer) {
    if (this.hasAnswered() || this.isFinished()) return;

    const mapped = this.answers().map(a => {
      if (a.label === answer.label) {
        return { ...a, isSelected: true };
      }
      return a;
    });
    this.answers.set(mapped);

    if (answer.isCorrect) {
       this.isCorrectAnim.set(true);
       setTimeout(() => this.isCorrectAnim.set(false), 800);
       this.showPointsAnim('me', '+1', 'positive');
       this.myPoints.update(p => p + 1);
       this.myCorrect.update(c => c + 1);
    } else {
       this.isWrongAnim.set(true);
       setTimeout(() => this.isWrongAnim.set(false), 800);
       this.showPointsAnim('me', '-3', 'negative');
       this.triggerVibration();
       this.myPoints.update(p => p - 3);
       this.myErrors.update(e => e + 1);
    }

    setTimeout(() => {
       if (this.currentIndex() < this.totalQuestions - 1) {
           this.currentIndex.update(i => i + 1);
           this.loadQuestionAnswers();
       } else {
           this.finishDuel();
       }
    }, 1500);
  }

  checkLeadStatus() {
    const data = localStorage.getItem('onboarding_answers');
    if (data) {
      try {
        const answers = JSON.parse(data) as Record<string, any>;
        this.updateUserDetails(answers);
      } catch {
        // ignore parse error
      }
    }
  }

  updateUserDetails(answers: any) {
    if (answers && answers['lead_data'] && answers['lead_data'].nome) {
      const name = answers['lead_data'].nome.trim();
      this.myName.set(name);

      const parts = name.split(' ').filter((p: string) => p.trim() !== '');
      if (parts.length >= 2) {
         this.myInitials.set(`${parts[0][0]}${parts[parts.length-1][0]}`.toUpperCase());
      } else if (parts.length === 1 && parts[0].length >= 1) {
         this.myInitials.set(parts[0].substring(0, 2).toUpperCase());
      }

      const municipio = answers['lead_data'].municipio;
      const uf = answers['lead_data'].uf;
      if (municipio && uf) {
         this.myCityUf.set(`${municipio} - ${uf}`);
      }
    }
  }

  startDuel() {
    if (this.shouldShowPaywall() || this.shouldRenderPaywallTotal()) {
      return;
    }
    this.isStarted.set(true);
    this.isSearching.set(true);
    this.isFound.set(false);
    this.searchCountdown.set(5);
    this.prepareQuestions();

    // Set a random user city if none
    const cities = [
      'São Paulo - SP', 'Rio de Janeiro - RJ', 'Belo Horizonte - MG', 'Salvador - BA', 'Fortaleza - CE',
      'Brasília - DF', 'Curitiba - PR', 'Manaus - AM', 'Recife - PE', 'Goiania - GO', 'Porto Alegre - RS',
      'Campinas - SP', 'São Luís - MA', 'São Gonçalo - RJ', 'Maceió - AL', 'Duque de Caxias - RJ',
      'Natal - RN', 'Campo Grande - MS', 'Teresina - PI', 'Nova Iguaçu - RJ', 'João Pessoa - PB',
      'Santo André - SP', 'Ribeirão Preto - SP', 'Osasco - SP', 'Uberlândia - MG', 'Sorocaba - SP',
      'Contagem - MG', 'Aracaju - SE', 'Feira de Santana - BA', 'Cuiabá - MT', 'Joinville - SC',
      'Juiz de Fora - MG', 'Londrina - PR', 'Ananindeua - PA', 'Niterói - RJ', 'Porto Velho - RO',
      'Belford Roxo - RJ', 'Serra - ES', 'Caxias do Sul - RS', 'Vila Velha - ES', 'Florianópolis - SC',
      'Macapá - AP', 'Mauá - SP', 'São João de Meriti - RJ', 'Santos - SP', 'Guarulhos - SP', 'Betim - MG',
      'Caruaru - PE', 'Pelotas - RS', 'Blumenau - SC', 'Piracicaba - SP', 'Bauru - SP', 'Franca - SP',
      'Maringá - PR', 'Foz do Iguaçu - PR', 'Cascavel - PR', 'Chapecó - SC', 'Vitória - ES', 'Linhares - ES',
      'Petrolina - PE', 'Juazeiro do Norte - CE', 'Parnamirim - RN', 'Palmas - TO', 'Imperatriz - MA', 'Marabá - PA',
      'Santarém - PA', 'Rio Branco - AC', 'Boa Vista - RR', 'Aparecida de Goiânia - GO', 'Dourados - MS',
      'Uberaba - MG', 'Governador Valadares - MG', 'Itabuna - BA', 'Ilhéus - BA', 'Barueri - SP'
    ];

    const fakeNames = [
      'Ana', 'Beatriz', 'Bruna', 'Camila', 'Carolina', 'Catarina', 'Cecília', 'Clara', 'Danielle', 'Eduarda',
      'Elisa', 'Emanuelly', 'Esther', 'Evelyn', 'Fernanda', 'Gabriela', 'Giovanna', 'Helena', 'Heloísa', 'Isabel',
      'Isabela', 'Isadora', 'Júlia', 'Juliana', 'Lara', 'Larissa', 'Laura', 'Lavínia', 'Letícia', 'Lívia',
      'Lorena', 'Luana', 'Luiza', 'Malu', 'Manuela', 'Maria', 'Mariana', 'Marina', 'Melissa', 'Milena',
      'Natália', 'Nicole', 'Nina', 'Pietra', 'Rebeca', 'Sarah', 'Sofia', 'Stella', 'Valentina', 'Vitória',
      'Yasmin', 'Alexandre', 'André', 'Arthur', 'Augusto', 'Benício', 'Bernardo', 'Breno', 'Bruno', 'Caio',
      'Caleb', 'Cauã', 'Daniel', 'Davi', 'Diego', 'Diogo', 'Eduardo', 'Emanuel', 'Enrico', 'Enzo',
      'Felipe', 'Fernando', 'Francisco', 'Gabriel', 'Gael', 'Guilherme', 'Gustavo', 'Heitor', 'Henrique', 'Igor',
      'Isaac', 'Joaquim', 'João', 'Leonardo', 'Levi', 'Lucas', 'Lucca', 'Marcelo', 'Marcos', 'Matheus',
      'Miguel', 'Murilo', 'Nicolas', 'Noah', 'Otávio', 'Pedro', 'Rafael', 'Renato', 'Rodrigo', 'Samuel',
      'Thiago', 'Tomás', 'Victor', 'Vinícius', 'Vitor', 'Yuri', 'Aline', 'Amanda', 'Bárbara', 'Bianca', 'Débora',
      'Flávia', 'Geovana', 'Ingrid', 'Jaqueline', 'Karen',
      'Maitê', 'Patrícia', 'Priscila', 'Raissa', 'Tatiane',
      'Adriano', 'Alan', 'Álvaro', 'César', 'Cristiano',
      'Douglas', 'Fábio', 'Jonathan', 'Kelvin', 'Márcio',
      'Paulo', 'Ricardo', 'Sandro', 'Wesley', 'William'
    ];

    const fakeLastNames = [
      'Silva', 'Santos', 'Oliveira', 'Souza', 'Rodrigues', 'Ferreira', 'Alves', 'Pereira', 'Lima', 'Gomes',
      'Costa', 'Ribeiro', 'Martins', 'Carvalho', 'Almeida', 'Lopes', 'Soares', 'Fernandes', 'Vieira', 'Barbosa',
      'Rocha', 'Dias', 'Nunes', 'Mendes', 'Cardoso'
    ];

    const randomName = fakeNames[Math.floor(Math.random() * fakeNames.length)];
    const randomLastName = fakeLastNames[Math.floor(Math.random() * fakeLastNames.length)];
    const initials = `${randomName[0]}${randomLastName[0]}`.toUpperCase();

    this.rivalName.set(randomName);
    this.rivalInitials.set(initials);
    this.rivalCityUf.set(cities[Math.floor(Math.random() * cities.length)]);

    const searchDelay = Math.floor(Math.random() * 11000) + 5000; // 5 to 15 seconds

    clearTimeout(this.findTimeoutRef);
    clearInterval(this.countdownIntervalRef);

    this.findTimeoutRef = setTimeout(() => {
      this.isFound.set(true);

      this.countdownIntervalRef = setInterval(() => {
        if (this.searchCountdown() > 1) {
          this.searchCountdown.update(c => c - 1);
        } else {
          clearInterval(this.countdownIntervalRef);
          this.isSearching.set(false);
          this.chatVisibility.showChat.set(false);
          this.startTimer();
          this.simulateRival();
        }
      }, 1000);
    }, searchDelay);
  }

  prepareQuestions() {
    const allQuestions: Question[] = [];
    const data = questionsData as { modules: Record<string, { questions: Question[] }> };

    if (data && data.modules) {
      Object.values(data.modules).forEach(module => {
        if (module && module.questions) {
          allQuestions.push(...module.questions);
        }
      });
    }

    const difficultyScore = (d: string) => {
      const lower = d?.toLowerCase() || '';
      if (lower.includes('dif')) return 3;
      if (lower.includes('interm') || lower.includes('médio')) return 2;
      return 1;
    };

    const hard = allQuestions.filter(q => difficultyScore(q.difficulty) === 3).sort(() => 0.5 - Math.random());
    const medium = allQuestions.filter(q => difficultyScore(q.difficulty) === 2).sort(() => 0.5 - Math.random());
    const easy = allQuestions.filter(q => difficultyScore(q.difficulty) === 1).sort(() => 0.5 - Math.random());

    const numHard = Math.round(this.totalQuestions * 0.70);
    const numMedium = Math.round(this.totalQuestions * 0.20);
    const numEasy = this.totalQuestions - numHard - numMedium;

    let selected = [
      ...hard.slice(0, numHard),
      ...medium.slice(0, numMedium),
      ...easy.slice(0, numEasy)
    ];

    if (selected.length < this.totalQuestions) {
      const remaining = [
        ...hard.slice(numHard),
        ...medium.slice(numMedium),
        ...easy.slice(numEasy)
      ].sort(() => 0.5 - Math.random());
      selected = [...selected, ...remaining.slice(0, this.totalQuestions - selected.length)];
    }

    selected = selected.sort(() => 0.5 - Math.random());

    this.questions.set(selected);
    this.currentIndex.set(0);
    this.loadQuestionAnswers();
  }

  loadQuestionAnswers() {
    const q = this.currentQuestion();
    if (!q) return;

    // Shuffle answers and pick first 4
    const qAnswers = [...q.answers].sort(() => 0.5 - Math.random());
    const mapped: DuelAnswer[] = qAnswers.map((a, i) => ({
      text: a.text,
      label: String.fromCharCode(65 + i),
      isCorrect: a.is_correct,
      isSelected: false
    }));
    this.answers.set(mapped);
  }

  startTimer() {
    this.timerSubscription?.unsubscribe();
    this.timerSubscription = interval(1000).subscribe(() => {
      this.timeElapsed.update(t => t + 1);
    });
  }

  simulateRival() {
    this.rivalSubscription?.unsubscribe();
    const scheduleNextRivalAnswer = () => {
       if (this.isFinished() || !this.isStarted()) return;
       if (this.rivalCorrect() + this.rivalErrors() >= this.totalQuestions) {
           this.finishDuel();
           return;
       }

       const delay = Math.floor(Math.random() * 15000) + 3000; // 3 to 18 seconds
       const sub = interval(delay).subscribe(() => {
           sub.unsubscribe();
           if (this.isFinished()) return;

           const accuracy = 0.75 + (Math.random() * 0.15); // Vary between 75% and 90%
           const isRivalCorrect = Math.random() < accuracy;
           if (isRivalCorrect) {
               this.showPointsAnim('rival', '+1', 'positive');
               this.rivalPoints.update(p => p + 1);
               this.rivalCorrect.update(c => c + 1);
           } else {
               this.showPointsAnim('rival', '-3', 'negative');
               this.rivalPoints.update(p => p - 3);
               this.rivalErrors.update(e => e + 1);
           }

           if (this.rivalCorrect() + this.rivalErrors() >= this.totalQuestions) {
               this.finishDuel();
           } else {
               scheduleNextRivalAnswer();
           }
       });
       this.rivalSubscription = sub;
    };

    scheduleNextRivalAnswer();
  }

  finishDuel() {
      if (this.isFinished()) return;
      this.isFinished.set(true);
      this.chatVisibility.showChat.set(true);
      this.timerSubscription?.unsubscribe();
      this.rivalSubscription?.unsubscribe();

      if (this.myPoints() > this.rivalPoints()) {
         this.showWinCelebration.set(true);
         setTimeout(() => {
           this.showWinCelebration.set(false);
           this.showStats.set(true);
         }, 5000);

         const currentPoints = parseInt(localStorage.getItem('user_points') || '0', 10);
         const newPoints = Math.max(0, currentPoints + this.myPoints());
         localStorage.setItem('user_points', newPoints.toString());
         window.dispatchEvent(new CustomEvent('pointsUpdated', { detail: newPoints }));
      } else {
         this.showStats.set(true);
         const currentPoints = parseInt(localStorage.getItem('user_points') || '0', 10);
         const newPoints = Math.max(0, currentPoints + this.myPoints()); // They keep their score (even if negative it reduces their total)
         localStorage.setItem('user_points', newPoints.toString());
         window.dispatchEvent(new CustomEvent('pointsUpdated', { detail: newPoints }));
      }
  }

  cancelSearch() {
    this.isStarted.set(false);
    this.isSearching.set(false);
    this.isFound.set(false);
    this.showWinCelebration.set(false);
    this.showStats.set(false);
    this.isFinished.set(false);
    this.chatVisibility.showChat.set(true);
    this.timerSubscription?.unsubscribe();
    this.rivalSubscription?.unsubscribe();
    clearTimeout(this.findTimeoutRef);
    clearInterval(this.countdownIntervalRef);

    this.myPoints.set(0);
    this.myCorrect.set(0);
    this.myErrors.set(0);
    this.rivalPoints.set(0);
    this.rivalCorrect.set(0);
    this.rivalErrors.set(0);
    this.currentIndex.set(0);
    this.timeElapsed.set(0);
  }

  liberarAcesso() {
    // Aciona a compra do Google Play ("valor_simulado") no Android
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
      this.snackBar.open('Iniciando compra de "valor_simulado" no Google Play...', 'OK', {
        duration: 3500,
        panelClass: ['brand-snackbar']
      });
    }
  }

  // Não excluir código abaixo, quando eu precisar vou descomentar
  // simularPagamentoTeste() {
  //   // Marca como pago no localStorage (chave 'app_paid') de forma definitiva
  //   this.chatVisibility.setAppPaid(true);
  //   this.snackBar.open('Pagamento aprovado! Acesso ilimitado liberado com sucesso.', 'OK', {
  //     duration: 4000,
  //     panelClass: ['brand-snackbar']
  //   });
  // }

  // Não excluir código abaixo, quando eu precisar vou descomentar
  // resetarPagamentoTeste() {
  //   // Utilidade para desenvolvimento / homologação para voltar a ver a tela de pagamento
  //   this.chatVisibility.setAppPaid(false);
  //   this.snackBar.open('Status de pagamento desmarcado para testes.', 'Fechar', {
  //     duration: 3000,
  //     panelClass: ['error-snackbar']
  //   });
  // }

  handleImageError(event: Event) {
    const target = event.target as HTMLElement;
    if (target && target.parentElement) {
      target.parentElement.style.display = 'none';
    }
  }
}
