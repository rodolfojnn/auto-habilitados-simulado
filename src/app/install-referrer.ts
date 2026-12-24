import { Capacitor, registerPlugin } from '@capacitor/core';

/**
 * Captura do referrer da Play Store (Install Referrer API).
 * Grava uma única vez no localStorage (primeira instalação).
 * Para remover: apagar este arquivo, a chamada em main.ts e o plugin nativo PlayReferrerPlugin.
 */

const STORAGE_KEY = 'install_referrer';
const TIMEOUT_MS = 5000;

interface InstallReferrerDetails {
  referrer: string;
  installBeginTimestampSeconds: number;
  referrerClickTimestampSeconds: number;
}

interface PlayReferrerPlugin {
  getInstallReferrer(): Promise<InstallReferrerDetails>;
}

const PlayReferrer = registerPlugin<PlayReferrerPlugin>('PlayReferrer');

export interface StoredInstallReferrer {
  referrer: string;
  capturedAt: string;
  installBeginTimestampSeconds: number;
  referrerClickTimestampSeconds: number;
}

const ONBOARDING_ANSWERS_KEY = 'onboarding_answers';

function isValidStoredReferrer(value: unknown): value is StoredInstallReferrer {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value) && 'referrer' in value);
}

/** Retorna o referrer já gravado (ou null). Pronto para ser processado depois. */
export function getStoredInstallReferrer(): StoredInstallReferrer | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      const parsed: unknown = JSON.parse(raw);
      if (isValidStoredReferrer(parsed)) return parsed;
    }
  } catch {
    // fallback below
  }

  // Fallback de segurança caso a chave isolada tenha sido removida mas exista no onboard
  try {
    const answersRaw = localStorage.getItem(ONBOARDING_ANSWERS_KEY);
    if (answersRaw) {
      const answers = JSON.parse(answersRaw) as Record<string, unknown>;
      const onboard = answers['onboard'] as Record<string, unknown> | undefined;
      const fromOnboard = onboard?.['install_referrer'];
      if (isValidStoredReferrer(fromOnboard)) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(fromOnboard));
        } catch {
          // ignore storage quota errors
        }
        return fromOnboard;
      }
    }
  } catch {
    // ignore
  }

  return null;
}

/**
 * Garante que o install_referrer esteja presente em payload.onboard (e em lead_data.onboard, se existir).
 * Regra de imutabilidade: se já estiver setado no objeto ou no localStorage, nunca remove nem sobrescreve.
 */
export function attachInstallReferrerToPayload(payload: Record<string, unknown>): Record<string, unknown> {
  const existingOnboard = (payload['onboard'] && typeof payload['onboard'] === 'object' && !Array.isArray(payload['onboard']))
    ? (payload['onboard'] as Record<string, unknown>)
    : {};

  const existingLeadData = (payload['lead_data'] && typeof payload['lead_data'] === 'object' && !Array.isArray(payload['lead_data']))
    ? (payload['lead_data'] as Record<string, unknown>)
    : null;

  const existingLeadOnboard = (existingLeadData?.['onboard'] && typeof existingLeadData['onboard'] === 'object' && !Array.isArray(existingLeadData['onboard']))
    ? (existingLeadData['onboard'] as Record<string, unknown>)
    : {};

  const fromOnboard = isValidStoredReferrer(existingOnboard['install_referrer'])
    ? existingOnboard['install_referrer']
    : null;
  const fromLeadOnboard = isValidStoredReferrer(existingLeadOnboard['install_referrer'])
    ? existingLeadOnboard['install_referrer']
    : null;
  const fromStorage = getStoredInstallReferrer();

  const immutableReferrer = fromOnboard ?? fromLeadOnboard ?? fromStorage;
  if (!immutableReferrer) {
    return payload;
  }

  const nextOnboard: Record<string, unknown> = {
    ...existingOnboard,
    install_referrer: immutableReferrer
  };

  const result: Record<string, unknown> = {
    ...payload,
    onboard: nextOnboard
  };

  if (existingLeadData) {
    result['lead_data'] = {
      ...existingLeadData,
      onboard: {
        ...existingLeadOnboard,
        install_referrer: immutableReferrer
      }
    };
  }

  return result;
}

/**
 * Persiste o install_referrer capturado dentro de onboarding_answers.onboard (e lead_data.onboard, se existir)
 * sem nunca remover ou sobrescrever um valor já existente.
 */
export function syncInstallReferrerToOnboarding(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;

  try {
    const raw = localStorage.getItem(ONBOARDING_ANSWERS_KEY);
    let answers: Record<string, unknown> = {};
    if (raw) {
      try {
        answers = JSON.parse(raw) as Record<string, unknown>;
      } catch {
        answers = {};
      }
    }

    const existingOnboard = (answers['onboard'] && typeof answers['onboard'] === 'object' && !Array.isArray(answers['onboard']))
      ? (answers['onboard'] as Record<string, unknown>)
      : {};
    const hadOnboardReferrer = isValidStoredReferrer(existingOnboard['install_referrer']);

    const updated = attachInstallReferrerToPayload(answers);
    const nextOnboard = (updated['onboard'] && typeof updated['onboard'] === 'object')
      ? (updated['onboard'] as Record<string, unknown>)
      : null;

    if (!nextOnboard || !isValidStoredReferrer(nextOnboard['install_referrer'])) {
      return;
    }

    // Garante também a chave isolada sincronizada
    if (localStorage.getItem(STORAGE_KEY) === null) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextOnboard['install_referrer']));
    }

    const existingLeadData = (answers['lead_data'] && typeof answers['lead_data'] === 'object' && !Array.isArray(answers['lead_data']))
      ? (answers['lead_data'] as Record<string, unknown>)
      : null;
    const existingLeadOnboard = (existingLeadData?.['onboard'] && typeof existingLeadData['onboard'] === 'object' && !Array.isArray(existingLeadData['onboard']))
      ? (existingLeadData['onboard'] as Record<string, unknown>)
      : {};
    const hadLeadReferrer = !existingLeadData || isValidStoredReferrer(existingLeadOnboard['install_referrer']);

    if (!hadOnboardReferrer || !hadLeadReferrer) {
      localStorage.setItem(ONBOARDING_ANSWERS_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent('installReferrerCaptured', { detail: nextOnboard['install_referrer'] }));
    }
  } catch (err) {
    console.warn('Não foi possível sincronizar o Install Referrer no onboard:', err);
  }
}

/**
 * Executa sem bloquear o startup. Nunca lança erro.
 * Se falhar (timeout ou erro da Play), tenta de novo na próxima abertura,
 * porque só grava quando consegue obter o valor.
 */
export async function captureInstallReferrer(): Promise<void> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') return;

  try {
    // Já capturado em uma execução anterior: não sobrescreve (regra de primeira instalação)
    if (localStorage.getItem(STORAGE_KEY) !== null) {
      syncInstallReferrerToOnboarding();
      return;
    }

    const details = await withTimeout(PlayReferrer.getInstallReferrer(), TIMEOUT_MS);

    const stored: StoredInstallReferrer = {
      referrer: details.referrer ?? '',
      capturedAt: new Date().toISOString(),
      installBeginTimestampSeconds: details.installBeginTimestampSeconds,
      referrerClickTimestampSeconds: details.referrerClickTimestampSeconds
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    syncInstallReferrerToOnboarding();
  } catch (err) {
    console.warn('Não foi possível capturar o Install Referrer:', err);
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('Timeout ao obter Install Referrer')), ms);
  });

  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
