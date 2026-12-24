
import { Injectable, signal, computed } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { getStoredInstallReferrer, StoredInstallReferrer } from './install-referrer';

export interface OnboardingData {
  processo_iniciado?: string;
  metodo_estudo?: string;
  categorias_interesse?: string[];
  produto_comprado?: string;
  valor_produto?: number | string;
  install_referrer?: StoredInstallReferrer;
  [key: string]: unknown;
}

@Injectable({
  providedIn: 'root'
})
export class AppStoreService {

  public showChat = signal<boolean>(true);
  public pushPermission = signal<'prompt' | 'prompt-with-rationale' | 'granted' | 'denied' | null>(null);
  public fone1 = signal<string | null>(null);
  public pushDeclinedIos = signal<boolean>(localStorage.getItem('pushDeclinedIos') === 'true');
  public onboardingData = signal<OnboardingData | null>(null);

  public isPaid = signal<boolean>(this.checkIfPaid());

  private checkIfPaid(): boolean {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    return localStorage.getItem('app_paid') === 'true' || localStorage.getItem('simulado_pago') === 'true';
  }

  public setAppPaid(paid = true) {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem('app_paid', paid ? 'true' : 'false');
    }
    this.isPaid.set(paid);
  }

  public isAutoescola = computed(() => {
    // Bypass para usuários iOS: sempre retorna false no iOS para não bloquear nenhuma funcionalidade
    if (Capacitor.getPlatform() === 'ios') return false;

    const data = this.onboardingData();
    if (data?.metodo_estudo === 'autoescola') return true;
    if (typeof window !== 'undefined' && window.localStorage) {
      if (localStorage.getItem('metodo_estudo') === 'autoescola') return true;
      try {
        const rawAnswers = localStorage.getItem('onboarding_answers');
        if (rawAnswers) {
          const parsed = JSON.parse(rawAnswers);
          if (parsed.metodo_estudo === 'autoescola' || parsed.onboard?.metodo_estudo === 'autoescola') {
            return true;
          }
        }
      } catch {
        // ignore
      }
    }
    return false;
  });

  public isIos = computed(() => Capacitor.getPlatform() === 'ios');

  public shouldShowPaywallTotal = computed(() => {
    return false;
  });

  private paywallTotalBypassTarget: 'simulado' | 'duelo' | null = null;

  public grantPaywallTotalBypass(target: 'simulado' | 'duelo') {
    this.paywallTotalBypassTarget = target;
  }

  public consumePaywallTotalBypass(target: 'simulado' | 'duelo'): boolean {
    if (this.paywallTotalBypassTarget === target) {
      this.paywallTotalBypassTarget = null;
      return true;
    }
    return false;
  }

  constructor() {
    this.loadOnboardingData();
  }

  public loadOnboardingData() {
    try {
      const data = localStorage.getItem('onboarding_answers');
      const proc = (typeof window !== 'undefined' && window.localStorage) ? localStorage.getItem('processo_iniciado') || undefined : undefined;
      const met = (typeof window !== 'undefined' && window.localStorage) ? localStorage.getItem('metodo_estudo') || undefined : undefined;
      let cat: string[] | undefined = undefined;
      if (typeof window !== 'undefined' && window.localStorage) {
        const catRaw = localStorage.getItem('categorias_interesse') || localStorage.getItem('categorias_pratica');
        if (catRaw) {
          try {
            const parsed = JSON.parse(catRaw);
            cat = Array.isArray(parsed) ? parsed : [catRaw];
          } catch {
            cat = catRaw.split(',').map(s => s.trim()).filter(Boolean);
          }
        }
      }

      const storedReferrer = getStoredInstallReferrer();
      const referrerField = storedReferrer ? { install_referrer: storedReferrer } : {};

      if (data) {
        const parsed = JSON.parse(data);
        const onboardObj = parsed.onboard || {};
        const catInteresse = parsed.categorias_interesse || onboardObj.categorias_interesse || cat;
        this.onboardingData.set({
          processo_iniciado: parsed.processo_iniciado || onboardObj.processo_iniciado || proc,
          metodo_estudo: parsed.metodo_estudo || onboardObj.metodo_estudo || met,
          categorias_interesse: Array.isArray(catInteresse) ? catInteresse : (catInteresse ? [catInteresse] : undefined),
          ...referrerField,
          ...onboardObj
        });
      } else if (proc || met || cat || storedReferrer) {
        this.onboardingData.set({
          processo_iniciado: proc,
          metodo_estudo: met,
          categorias_interesse: cat,
          ...referrerField
        });
      } else {
        this.onboardingData.set(null);
      }
    } catch {
      // ignore
    }
  }

  public hasValidOnboarding(): boolean {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    try {
      let proc = localStorage.getItem('processo_iniciado');
      let met = localStorage.getItem('metodo_estudo');
      let cat = localStorage.getItem('categorias_interesse') || localStorage.getItem('categorias_pratica');
      const data = localStorage.getItem('onboarding_answers');
      if (data) {
        const parsed = JSON.parse(data);
        if (!proc) proc = parsed.processo_iniciado || parsed.onboard?.processo_iniciado;
        if (!met) met = parsed.metodo_estudo || parsed.onboard?.metodo_estudo;
        if (!cat) cat = parsed.categorias_interesse || parsed.onboard?.categorias_interesse || parsed.categorias_pratica;
      }
      const hasCat = Array.isArray(cat) ? cat.length > 0 : !!cat;
      return !!(proc && met && hasCat);
    } catch {
      return false;
    }
  }

}

