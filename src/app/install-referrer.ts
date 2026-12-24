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

/** Retorna o referrer já gravado (ou null). Pronto para ser processado depois. */
export function getStoredInstallReferrer(): StoredInstallReferrer | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredInstallReferrer) : null;
  } catch {
    return null;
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
    if (localStorage.getItem(STORAGE_KEY) !== null) return;

    const details = await withTimeout(PlayReferrer.getInstallReferrer(), TIMEOUT_MS);

    const stored: StoredInstallReferrer = {
      referrer: details.referrer ?? '',
      capturedAt: new Date().toISOString(),
      installBeginTimestampSeconds: details.installBeginTimestampSeconds,
      referrerClickTimestampSeconds: details.referrerClickTimestampSeconds
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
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
