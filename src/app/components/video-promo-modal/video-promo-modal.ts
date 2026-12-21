import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-video-promo-modal',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscapeKey()',
    '(window:resize)': 'updateFrameSize()'
  },
  template: `
    @if (isOpen()) {
      <div
        class="fixed inset-0 z-[120] flex items-center justify-center p-2 sm:p-4 animate-fade-in"
        style="padding-top: max(0.75rem, env(safe-area-inset-top, 0px)); padding-bottom: max(0.75rem, env(safe-area-inset-bottom, 0px));"
        role="dialog"
        aria-modal="true"
        aria-label="Vídeo explicativo"
      >
        <!-- Backdrop -->
        <div
          class="absolute inset-0 bg-slate-950/85 backdrop-blur-md transition-opacity cursor-pointer"
          (click)="close()"
          (keydown.enter)="close()"
          tabindex="0"
          aria-label="Fechar modal de vídeo"
        ></div>

        <!-- Vertical Video Card sized in exact pixels for 9:16 edge-to-edge fit -->
        <div
          class="relative z-10 flex flex-col rounded-[28px] overflow-hidden bg-slate-950 shadow-2xl ring-1 ring-white/15 animate-scale-in shrink-0"
          [style.width.px]="cardWidth()"
        >
          <!-- Header above the video -->
          <div class="shrink-0 h-[52px] px-4 bg-slate-950 border-b border-white/10 flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <h2 class="text-[15px] font-bold text-white tracking-tight truncate">
                {{ title() }}
              </h2>
            </div>

            <button
              type="button"
              (click)="close()"
              aria-label="Fechar vídeo"
              class="shrink-0 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer"
            >
              <mat-icon class="material-icons !text-[20px] !w-5 !h-5 !leading-none">close</mat-icon>
            </button>
          </div>

          <!-- Exact 9:16 Vertical YouTube Embed -->
          <div
            class="relative w-full bg-black overflow-hidden shrink-0"
            [style.width.px]="cardWidth()"
            [style.height.px]="videoHeight()"
          >
            @if (isLoading()) {
              <div class="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-gradient-to-b from-slate-900 to-slate-950 text-white/80">
                <div class="w-12 h-12 rounded-full border-3 border-emerald-500/30 border-t-emerald-400 animate-spin"></div>
                <span class="text-xs font-medium tracking-wide text-slate-300">Carregando vídeo...</span>
              </div>
            }

            <iframe
              #ytIframe
              class="w-full h-full border-0 block"
              [attr.width]="cardWidth()"
              [attr.height]="videoHeight()"
              [src]="safeEmbedUrl()"
              title="Vídeo Simulado CNH do Brasil"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
              allowfullscreen
              referrerpolicy="strict-origin-when-cross-origin"
              (load)="onIframeLoad()"
            ></iframe>
          </div>

          <!-- Bottom Action Bar -->
          <div class="shrink-0 h-[60px] px-3.5 bg-slate-950 border-t border-white/10 flex items-center justify-center">
            <button
              type="button"
              (click)="close()"
              class="w-full h-11 rounded-2xl bg-[#2f9e4f] hover:bg-[#278a43] active:scale-[0.98] text-white text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-900/40 cursor-pointer"
            >
              <span>{{ ctaLabel() }}</span>
              <mat-icon class="material-icons !text-[18px] !w-[18px] !h-[18px] !leading-none">arrow_forward</mat-icon>
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .animate-fade-in {
      animation: fadeIn 0.22s ease-out;
    }
    .animate-scale-in {
      animation: scaleIn 0.28s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes scaleIn {
      from { opacity: 0; transform: scale(0.94) translateY(12px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }
  `]
})
export class VideoPromoModal {
  private sanitizer = inject(DomSanitizer);

  isOpen = input<boolean>(false);
  videoId = input<string>('sjbvJyDRvog');
  title = input<string>('Entenda o app em 1 min');
  ctaLabel = input<string>('Fechar e continuar');
  closed = output<void>();

  ytIframe = viewChild<ElementRef<HTMLIFrameElement>>('ytIframe');

  isLoading = signal<boolean>(true);
  cardWidth = signal<number>(360);
  videoHeight = signal<number>(640);

  private readonly headerHeight = 52;
  private readonly footerHeight = 60;
  private readonly verticalMargin = 28;
  private readonly horizontalMargin = 20;

  safeEmbedUrl = computed<SafeResourceUrl>(() => {
    const id = this.videoId();
    const params = new URLSearchParams({
      autoplay: '1',
      mute: '0',
      playsinline: '1',
      rel: '0',
      modestbranding: '1',
      loop: '1',
      playlist: id,
      controls: '1',
      enablejsapi: '1'
    });

    if (typeof window !== 'undefined' && window.location?.origin?.startsWith('http')) {
      params.set('origin', window.location.origin);
    }

    const url = `https://www.youtube.com/embed/${encodeURIComponent(id)}?${params.toString()}`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  });

  constructor() {
    this.updateFrameSize();

    effect(() => {
      if (this.isOpen()) {
        this.isLoading.set(true);
        this.updateFrameSize();
      }
    });
  }

  updateFrameSize(): void {
    if (typeof window === 'undefined') return;
    const vw = window.visualViewport?.width ?? window.innerWidth;
    const vh = window.visualViewport?.height ?? window.innerHeight;

    const maxW = Math.min(vw - this.horizontalMargin, 460);
    const maxVideoH = Math.max(240, vh * 0.92 - this.headerHeight - this.footerHeight - this.verticalMargin);

    let width = Math.floor(maxW);
    let height = Math.round(width * (16 / 9));

    if (height > maxVideoH) {
      height = Math.floor(maxVideoH);
      width = Math.round(height * (9 / 16));
    }

    this.cardWidth.set(Math.max(200, width));
    this.videoHeight.set(Math.max(356, height));
  }

  onIframeLoad(): void {
    this.isLoading.set(false);
    // Reforça reprodução automática com som via YouTube IFrame API
    this.postYouTubeMessage({ event: 'listening' });
    this.postCommand('unMute');
    this.postCommand('setVolume', [100]);
    this.postCommand('playVideo');
  }

  close(): void {
    this.closed.emit();
  }

  onEscapeKey(): void {
    if (this.isOpen()) {
      this.close();
    }
  }

  private postCommand(func: string, args: unknown[] = []): void {
    this.postYouTubeMessage({
      event: 'command',
      func,
      args
    });
  }

  private postYouTubeMessage(payload: Record<string, unknown>): void {
    const iframe = this.ytIframe()?.nativeElement;
    if (!iframe?.contentWindow) return;
    try {
      iframe.contentWindow.postMessage(JSON.stringify(payload), '*');
    } catch {
      // Ignora erro caso o WebView bloqueie postMessage cross-origin
    }
  }
}
