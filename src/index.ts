import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import type { NexmailError, NexmailErrorCode, NexmailPush } from './definitions.js';
import { toJson, toText } from './values.js';

/** What the two native SDKs are called through. `properties` and `data` are JSON. */
interface NativePlugin {
  initialize(options: { appKey: string; clearsBadge: boolean }): Promise<void>;
  login(options: { userId: string; signature?: string; email?: string }): Promise<void>;
  logout(): Promise<void>;
  identify(options: { firstName?: string; lastName?: string; properties: string }): Promise<void>;
  track(options: { name: string; properties: string; value?: number }): Promise<void>;
  requestPermission(): Promise<{ allowed: boolean }>;
  addListener(
    event: 'opened',
    listener: (tap: { messageId?: string; url?: string; data: string }) => void,
  ): Promise<PluginListenerHandle>;
  addListener(
    event: 'error',
    listener: (error: { code: string; event?: string; reason?: string }) => void,
  ): Promise<PluginListenerHandle>;
}

/** In a browser there is nothing to call, so every method does nothing. */
const native = Capacitor.isNativePlatform() ? registerPlugin<NativePlugin>('NexmailPush') : null;

let errorHandler: ((error: NexmailError) => void) | null = null;
let hearsErrors = false;
let stopOpened: (() => void) | null = null;

function report(code: NexmailErrorCode): void {
  errorHandler?.({ code, event: null, reason: null });
}

export const Nexmail: NexmailPush = {
  initialize(appKey, options = {}) {
    if (!hearsErrors) {
      hearsErrors = true;
      void native?.addListener('error', ({ code, event, reason }) =>
        errorHandler?.({ code: code as NexmailErrorCode, event: event ?? null, reason: reason ?? null }),
      );
    }
    void native?.initialize({ appKey: toText(appKey) ?? '', clearsBadge: options.clearsBadge ?? true });
  },

  login(userId, options = {}) {
    void native?.login({
      userId: toText(userId) ?? '',
      signature: toText(options.signature) ?? undefined,
      email: toText(options.email) ?? undefined,
    });
  },

  logout() {
    void native?.logout();
  },

  identify(person) {
    const properties = toJson(person.properties ?? {});
    if (properties === null) return report('invalid_properties');
    void native?.identify({
      firstName: toText(person.firstName) ?? undefined,
      lastName: toText(person.lastName) ?? undefined,
      properties,
    });
  },

  track(name, options = {}) {
    const properties = toJson(options.properties ?? {});
    const value = options.value ?? undefined;
    if (properties === null || (value !== undefined && !Number.isFinite(value))) {
      return report('invalid_properties');
    }
    void native?.track({ name: toText(name) ?? '', properties, value });
  },

  async requestPermission() {
    return (await native?.requestPermission())?.allowed ?? false;
  },

  onOpened(handler) {
    stopOpened?.();
    let on = true;
    const listener = native?.addListener('opened', ({ messageId, url, data }) => {
      if (!on) return;
      handler({
        messageId: messageId ?? null,
        url: url ?? null,
        data: JSON.parse(data) as Record<string, unknown>,
      });
    });
    const stop = () => {
      on = false;
      if (stopOpened === stop) stopOpened = null;
      void listener?.then((handle) => handle.remove());
    };
    stopOpened = stop;
    return stop;
  },

  onError(handler) {
    errorHandler = handler;
  },
};

export * from './definitions.js';
