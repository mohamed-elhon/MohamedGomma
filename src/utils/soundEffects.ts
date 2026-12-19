export interface ManagerNotificationPreferences {
  enabled: boolean;
  notifyOnClientMessages: boolean;
  notifyOnInquiries: boolean;
  notifyOnSubscriptions: boolean;
  soundAlerts: boolean;
  vibrationAlerts: boolean;
}

const DEFAULT_MANAGER_PREFS: ManagerNotificationPreferences = {
  enabled: true,
  notifyOnClientMessages: true,
  notifyOnInquiries: true,
  notifyOnSubscriptions: true,
  soundAlerts: true,
  vibrationAlerts: true,
};

const PREFS_STORAGE_KEY = 'mg_manager_notification_prefs_v1';

// Audio synthesis helper for in-app chimes and alerts without external file dependencies
class SoundEffectManager {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  /**
   * Play a modern, pleasant notification chime for new leads/messages
   */
  playNotificationChime(): void {
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const now = ctx.currentTime;

      // Note 1: E5 (659.25 Hz)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(659.25, now);
      gain1.gain.setValueAtTime(0, now);
      gain1.gain.linearRampToValueAtTime(0.20, now + 0.03);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.45);

      // Note 2: A5 (880 Hz) - delayed by 110ms for a friendly elevator/device chime
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880, now + 0.11);
      gain2.gain.setValueAtTime(0, now + 0.11);
      gain2.gain.linearRampToValueAtTime(0.24, now + 0.14);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.11);
      osc2.stop(now + 0.7);

      // Note 3: E6 (1318.5 Hz) - subtle shimmer
      const osc3 = ctx.createOscillator();
      const gain3 = ctx.createGain();
      osc3.type = 'triangle';
      osc3.frequency.setValueAtTime(1318.5, now + 0.22);
      gain3.gain.setValueAtTime(0, now + 0.22);
      gain3.gain.linearRampToValueAtTime(0.14, now + 0.25);
      gain3.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
      osc3.connect(gain3);
      gain3.connect(ctx.destination);
      osc3.start(now + 0.22);
      osc3.stop(now + 0.85);
    } catch (e) {
      console.warn('Sound synthesis error:', e);
    }
  }

  /**
   * Check if Notification API is supported by browser/device
   */
  isNotificationSupported(): boolean {
    return typeof window !== 'undefined' && 'Notification' in window;
  }

  /**
   * Get current permission state
   */
  getPermission(): NotificationPermission | 'unsupported' {
    if (!this.isNotificationSupported()) return 'unsupported';
    return Notification.permission;
  }

  /**
   * Request browser system notification permission
   */
  async requestNotificationPermission(): Promise<NotificationPermission> {
    if (!this.isNotificationSupported()) {
      return 'denied';
    }
    try {
      const perm = await Notification.requestPermission();
      return perm;
    } catch {
      return 'denied';
    }
  }

  /**
   * Trigger browser push/mobile notification with ServiceWorker fallback
   */
  async showSystemNotification(title: string, options?: NotificationOptions): Promise<void> {
    if (!this.isNotificationSupported()) return;

    try {
      if (Notification.permission !== 'granted') return;

      const fullOptions: NotificationOptions = {
        icon: '/pwa-192x192.png',
        badge: '/favicon.png',
        silent: false,
        ...options,
      };

      // Vibrate mobile device if supported
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate([150, 75, 150]);
        } catch {
          // ignore vibration issues
        }
      }

      // 1. Try ServiceWorkerRegistration (Best for PWAs & Android)
      if ('serviceWorker' in navigator) {
        try {
          const registration = await navigator.serviceWorker.ready;
          if (registration && registration.showNotification) {
            await registration.showNotification(title, fullOptions);
            return;
          }
        } catch (swErr) {
          // Fallback to standard window Notification
        }
      }

      // 2. Fallback to standard Notification constructor
      const notif = new Notification(title, fullOptions);
      notif.onclick = () => {
        window.focus();
        notif.close();
      };
    } catch (e) {
      console.warn('System Notification error:', e);
    }
  }

  /**
   * Get Manager Notification Preferences
   */
  getManagerPreferences(): ManagerNotificationPreferences {
    if (typeof window === 'undefined') return DEFAULT_MANAGER_PREFS;
    try {
      const saved = localStorage.getItem(PREFS_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_MANAGER_PREFS, ...JSON.parse(saved) };
      }
    } catch {
      // ignore
    }
    return DEFAULT_MANAGER_PREFS;
  }

  /**
   * Save Manager Notification Preferences
   */
  saveManagerPreferences(prefs: Partial<ManagerNotificationPreferences>): ManagerNotificationPreferences {
    const current = this.getManagerPreferences();
    const updated = { ...current, ...prefs };
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
    return updated;
  }
}

export const soundManager = new SoundEffectManager();

