import {
  ClientLicense,
  LicenseFirebaseConfig,
  LicensePlatform,
  LicenseSystemAdmin,
} from '../types';
import masterFirebaseConfig from '../../firebase-applet-config.json';

const ALPHANUM = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const PASSWORD_CHARS =
  'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#$%!&*';

function randomChars(length: number, charset = ALPHANUM): string {
  let out = '';
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const bytes = new Uint8Array(length);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < length; i++) {
      out += charset[bytes[i] % charset.length];
    }
    return out;
  }
  for (let i = 0; i < length; i++) {
    out += charset[Math.floor(Math.random() * charset.length)];
  }
  return out;
}

export function generateLicenseKey(platform: LicensePlatform = 'android'): string {
  const prefix = platform === 'android' ? 'MG-AND' : platform === 'web' ? 'MG-WEB' : 'MG-PRO';
  return `${prefix}-${randomChars(4)}-${randomChars(4)}-${randomChars(4)}`;
}

export function generateActivationCode(): string {
  const digits = Math.floor(100000 + Math.random() * 900000);
  return `ACT-${digits}`;
}

export function generateStrongPassword(length = 12): string {
  return randomChars(length, PASSWORD_CHARS);
}

/**
 * Builds the live remote verification config pointing to this site's lightweight
 * `license_status/{licenseId}` Firestore document so external apps can detect
 * remote suspension, revocation, deletion, or expiry updates in real time.
 */
export function buildLicenseServerConfig(licenseId: string, licenseKey: string) {
  const projectId = masterFirebaseConfig.projectId || '';
  const apiKey = masterFirebaseConfig.apiKey || '';
  const authDomain = masterFirebaseConfig.authDomain || '';
  const appId = masterFirebaseConfig.appId || '';
  const databaseId = masterFirebaseConfig.firestoreDatabaseId || '(default)';
  const collection = 'license_status';

  const restVerifyUrl =
    projectId && licenseId
      ? `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(databaseId)}/documents/${collection}/${encodeURIComponent(licenseId)}?key=${encodeURIComponent(apiKey)}`
      : '';

  return {
    provider: 'firestore',
    projectId,
    apiKey,
    authDomain,
    appId,
    databaseId,
    collection,
    documentId: licenseId,
    licenseKey,
    restVerifyUrl,
  };
}

/**
 * Ensures any JSON config string carries the up-to-date `licenseServer` block
 * matching the exact Firestore `license_status/{licenseId}` document.
 */
export function injectLicenseServerIntoConfigJson(
  configJson: string | undefined,
  licenseId: string,
  licenseKey: string
): string | undefined {
  if (!configJson || !configJson.trim() || !licenseId) return configJson;
  try {
    const parsed = JSON.parse(configJson);
    parsed.licenseServer = buildLicenseServerConfig(licenseId, licenseKey);
    return JSON.stringify(parsed, null, 2);
  } catch {
    return configJson;
  }
}

/**
 * Extracts Firebase Web App config keys from raw JSON or a JS snippet
 * (e.g. `const firebaseConfig = { apiKey: "...", projectId: "..." };`)
 */
export function parseFirebaseConfigSnippet(
  raw: string
): Partial<LicenseFirebaseConfig> | null {
  const text = raw.trim();
  if (!text) return null;

  // 1. Try direct JSON parse first
  try {
    const parsed = JSON.parse(text);
    const source = parsed.firebase || parsed.firebaseConfig || parsed;
    if (source && typeof source === 'object' && (source.apiKey || source.projectId)) {
      return {
        apiKey: source.apiKey || '',
        authDomain: source.authDomain || '',
        projectId: source.projectId || '',
        storageBucket: source.storageBucket || '',
        messagingSenderId: source.messagingSenderId || '',
        appId: source.appId || '',
        measurementId: source.measurementId || '',
        databaseId: source.databaseId || source.firestoreDatabaseId || '(default)',
      };
    }
  } catch {
    // Fall through to regex extraction for JS object snippets
  }

  // 2. Regex extraction for Firebase Console JS snippet
  const extract = (key: string) => {
    const regex = new RegExp(`["']?${key}["']?\\s*:\\s*["'\`]([^"'\`]+)["'\`]`, 'i');
    const match = text.match(regex);
    return match ? match[1].trim() : '';
  };

  const extracted: Partial<LicenseFirebaseConfig> = {
    apiKey: extract('apiKey'),
    authDomain: extract('authDomain'),
    projectId: extract('projectId'),
    storageBucket: extract('storageBucket'),
    messagingSenderId: extract('messagingSenderId'),
    appId: extract('appId'),
    measurementId: extract('measurementId'),
    databaseId: extract('databaseId') || extract('firestoreDatabaseId') || '(default)',
  };

  if (extracted.apiKey || extracted.projectId || extracted.appId) {
    return extracted;
  }

  return null;
}

export function buildDefaultConfigJson(input: {
  licenseId?: string;
  appName: string;
  platform: LicensePlatform;
  packageId?: string;
  domain?: string;
  licenseKey: string;
  activationCode?: string;
  status?: string;
  clientName?: string;
  clientEmail?: string;
  expiresAt?: string;
  maxDevices?: number;
  includeFirebaseConfig?: boolean;
  firebaseConfig?: Partial<LicenseFirebaseConfig>;
  includeSystemAdmin?: boolean;
  systemAdmin?: Partial<LicenseSystemAdmin>;
}): string {
  const cleanDomain = (input.domain || '').replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  const nowIso = new Date().toISOString();
  const expiresAtIso = input.expiresAt
    ? input.expiresAt.includes('T')
      ? input.expiresAt
      : new Date(`${input.expiresAt}T23:59:59.000Z`).toISOString()
    : null;

  const configObj: Record<string, any> = {
    schemaVersion: '2.1',
    appName: input.appName || 'My Application',
    platform: input.platform,
    packageId: input.packageId || (input.platform !== 'web' ? 'com.mgstudio.app' : ''),
    licenseKey: input.licenseKey,
    activationCode: input.activationCode || '',
    license: {
      id: input.licenseId || '',
      key: input.licenseKey,
      activationCode: input.activationCode || '',
      status: input.status || 'active',
      lifetime: !expiresAtIso,
      expiresAt: expiresAtIso,
      maxDevices: input.maxDevices || 1,
      issuedAt: nowIso,
    },
    ...(input.licenseId
      ? { licenseServer: buildLicenseServerConfig(input.licenseId, input.licenseKey) }
      : {}),
    client: {
      name: input.clientName || '',
      email: input.clientEmail || '',
    },
    endpoint: {
      domain: cleanDomain,
      apiBaseUrl: cleanDomain ? `https://${cleanDomain}/api` : '',
    },
    limits: {
      maxDevices: input.maxDevices || 1,
      expiresAt: expiresAtIso,
    },
    branding: {
      primaryColor: '#10B981',
      logoUrl: '',
    },
    issuedAt: nowIso,
  };

  if (input.includeFirebaseConfig && input.firebaseConfig) {
    configObj.firebase = {
      apiKey: input.firebaseConfig.apiKey || '',
      authDomain: input.firebaseConfig.authDomain || '',
      projectId: input.firebaseConfig.projectId || '',
      storageBucket: input.firebaseConfig.storageBucket || '',
      messagingSenderId: input.firebaseConfig.messagingSenderId || '',
      appId: input.firebaseConfig.appId || '',
      ...(input.firebaseConfig.measurementId
        ? { measurementId: input.firebaseConfig.measurementId }
        : {}),
      databaseId: input.firebaseConfig.databaseId?.trim() || '(default)',
    };
  }

  if (input.includeSystemAdmin && input.systemAdmin?.email) {
    configObj.systemAdmin = {
      email: input.systemAdmin.email.trim(),
      password: input.systemAdmin.password || '',
      name: input.systemAdmin.name?.trim() || input.clientName || 'System Admin',
      role: input.systemAdmin.role || 'admin',
    };
  }

  return JSON.stringify(configObj, null, 2);
}

export function downloadLicenseConfigFile(license: ClientLicense): boolean {
  const fileName = (license.configFileName || 'app-config.json').trim() || 'app-config.json';

  if (license.configJson && license.configJson.trim().length > 0) {
    const hydratedJson =
      injectLicenseServerIntoConfigJson(license.configJson, license.id, license.licenseKey) ||
      license.configJson;
    const blob = new Blob([hydratedJson], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  }

  if (license.configFileUrl && license.configFileUrl.trim().length > 0) {
    const link = document.createElement('a');
    link.href = license.configFileUrl;
    link.download = fileName;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  }

  return false;
}
