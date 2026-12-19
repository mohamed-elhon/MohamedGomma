/**
 * Uploader Service for store.hea-eg.com/upload/upload.php
 * Handles uploading media assets, client files, and documents to the external PHP file host.
 */

import { UploadServerConfig } from '../types';

export const DEFAULT_UPLOAD_ENDPOINT = 'https://store.hea-eg.com/upload/upload.php';
export const DEFAULT_UPLOAD_FIELD_NAME = 'file';
export const DEFAULT_FILE_BASE_URL = 'https://store.hea-eg.com/upload/';

export interface UploadResult {
  url: string;
  fileName: string;
  originalName: string;
  fileSize: string;
  fileType: string;
  rawResponse?: any;
  source: 'remote-server' | 'local-fallback';
}

/**
 * Generate a super short filename with letters and numbers (e.g. "a7k9.jpg", "h3x8.png")
 */
export function generateShortFileName(originalName: string): string {
  const ext = originalName.includes('.')
    ? originalName.split('.').pop()?.toLowerCase() || ''
    : '';

  // 1 random letter + 3-4 random alphanumeric chars (e.g. "a7x2" or "k9b4")
  const letters = 'abcdefghijklmnopqrstuvwxyz';
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  
  let code = letters.charAt(Math.floor(Math.random() * letters.length));
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return ext ? `${code}.${ext}` : code;
}

/**
 * Format bytes to readable size string (e.g. "1.5 MB")
 */
export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

/**
 * Helper to convert file to base64 Data URL (fallback)
 */
export function fileToDataUrl(file: File | Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

/**
 * Upload a file directly to the configured PHP endpoint (store.hea-eg.com/upload/upload.php)
 * Automatically names the uploaded file with super short letters and numbers (e.g. a7k9.jpg)
 */
export async function uploadFileToPhpHost(
  file: File,
  config?: Partial<UploadServerConfig>,
  onProgress?: (percent: number) => void
): Promise<UploadResult> {
  const endpoint = config?.endpoint?.trim() || DEFAULT_UPLOAD_ENDPOINT;
  const fieldName = config?.fieldName?.trim() || DEFAULT_UPLOAD_FIELD_NAME;
  const baseUrl = config?.fileBaseUrl?.trim() || DEFAULT_FILE_BASE_URL;

  // Generate very short alphanumeric filename (e.g. "a7x9.jpg", "k4m2.png")
  const shortFileName = generateShortFileName(file.name);
  
  // Create renamed File object
  const renamedFile = new File([file], shortFileName, { type: file.type });

  // Prepare FormData
  const formData = new FormData();
  // Append under primary field name (e.g. 'file')
  formData.append(fieldName, renamedFile, shortFileName);
  
  // Also append common aliases just in case the PHP script checks alternate $_FILES keys
  if (fieldName !== 'upload') formData.append('upload', renamedFile, shortFileName);
  if (fieldName !== 'image' && file.type.startsWith('image/')) formData.append('image', renamedFile, shortFileName);
  
  // Additional metadata sent to server
  formData.append('filename', shortFileName);
  formData.append('short_name', shortFileName);
  formData.append('original_name', file.name);
  formData.append('file_type', file.type);
  if (config?.apiKey) {
    formData.append('api_key', config.apiKey);
  }

  // If onProgress callback is provided and XMLHttpRequest is available in browser, use XHR for real progress
  if (onProgress && typeof XMLHttpRequest !== 'undefined') {
    return new Promise((resolve) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', endpoint, true);

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          const percent = Math.min(95, Math.round((e.loaded / e.total) * 100));
          onProgress(percent);
        }
      };

      xhr.onload = async () => {
        onProgress(100);
        const responseText = xhr.responseText || '';
        let finalUrl = '';
        let parsedJson: any = null;

        try {
          parsedJson = JSON.parse(responseText);
        } catch {
          parsedJson = null;
        }

        if (parsedJson) {
          const rawUrl =
            parsedJson.url ||
            parsedJson.file_url ||
            parsedJson.fileUrl ||
            parsedJson.link ||
            parsedJson.location ||
            parsedJson.direct_url ||
            parsedJson.path ||
            parsedJson.file ||
            parsedJson.filePath ||
            parsedJson.filename ||
            parsedJson.data?.url ||
            parsedJson.data?.file_url ||
            parsedJson.data?.link ||
            parsedJson.result?.url ||
            (parsedJson.files && parsedJson.files[0]?.url);

          if (rawUrl && typeof rawUrl === 'string') {
            finalUrl = rawUrl.trim();
          }
        }

        if (!finalUrl && responseText) {
          const trimmed = responseText.trim();
          if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
            finalUrl = trimmed.split('\n')[0].trim();
          } else if (trimmed.length > 0 && !trimmed.includes('<html') && !trimmed.includes('<?php')) {
            const cleanPath = trimmed.replace(/^\.?\//, '').trim();
            if (cleanPath.startsWith('http://') || cleanPath.startsWith('https://')) {
              finalUrl = cleanPath;
            } else {
              finalUrl = `${baseUrl.replace(/\/$/, '')}/${cleanPath}`;
            }
          } else {
            const urlMatch = responseText.match(/https?:\/\/[^\s"'>]+/i);
            if (urlMatch) {
              finalUrl = urlMatch[0];
            }
          }
        }

        if (!finalUrl && xhr.status >= 200 && xhr.status < 300) {
          finalUrl = `${baseUrl.replace(/\/$/, '')}/${shortFileName}`;
        }

        if (finalUrl) {
          if (finalUrl.startsWith('//')) {
            finalUrl = `https:${finalUrl}`;
          } else if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://')) {
            const cleanPath = finalUrl.replace(/^\.?\//, '').trim();
            finalUrl = `${baseUrl.replace(/\/$/, '')}/${cleanPath}`;
          }

          resolve({
            url: finalUrl,
            fileName: shortFileName,
            originalName: file.name,
            fileSize: formatBytes(file.size),
            fileType: file.type || 'application/octet-stream',
            rawResponse: parsedJson || responseText,
            source: 'remote-server',
          });
          return;
        }

        const fallbackUrl = await fileToDataUrl(file);
        resolve({
          url: fallbackUrl,
          fileName: shortFileName,
          originalName: file.name,
          fileSize: formatBytes(file.size),
          fileType: file.type || 'application/octet-stream',
          rawResponse: responseText,
          source: 'local-fallback',
        });
      };

      xhr.onerror = async () => {
        onProgress(100);
        const fallbackUrl = await fileToDataUrl(file);
        resolve({
          url: fallbackUrl,
          fileName: shortFileName,
          originalName: file.name,
          fileSize: formatBytes(file.size),
          fileType: file.type || 'application/octet-stream',
          rawResponse: 'XHR Network Error',
          source: 'local-fallback',
        });
      };

      xhr.send(formData);
    });
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      body: formData,
    });

    const responseText = await response.text();
    let finalUrl = '';
    let parsedJson: any = null;

    try {
      parsedJson = JSON.parse(responseText);
    } catch {
      parsedJson = null;
    }

    if (parsedJson) {
      // Check common JSON response structures
      const rawUrl =
        parsedJson.url ||
        parsedJson.file_url ||
        parsedJson.fileUrl ||
        parsedJson.link ||
        parsedJson.location ||
        parsedJson.direct_url ||
        parsedJson.path ||
        parsedJson.file ||
        parsedJson.filePath ||
        parsedJson.filename ||
        parsedJson.data?.url ||
        parsedJson.data?.file_url ||
        parsedJson.data?.link ||
        parsedJson.result?.url ||
        (parsedJson.files && parsedJson.files[0]?.url);

      if (rawUrl && typeof rawUrl === 'string') {
        finalUrl = rawUrl.trim();
      }
    }

    // If not extracted from JSON, try parsing raw text
    if (!finalUrl && responseText) {
      const trimmed = responseText.trim();
      // If the response is a direct full URL
      if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
        finalUrl = trimmed.split('\n')[0].trim();
      } else if (trimmed.length > 0 && !trimmed.includes('<html') && !trimmed.includes('<?php')) {
        // Response might be just filename or relative path e.g. "a7x9.jpg" or "uploads/a7x9.jpg"
        const cleanPath = trimmed.replace(/^\.?\//, '').trim();
        if (cleanPath.startsWith('http://') || cleanPath.startsWith('https://')) {
          finalUrl = cleanPath;
        } else {
          finalUrl = `${baseUrl.replace(/\/$/, '')}/${cleanPath}`;
        }
      } else {
        // Try regex searching for url in text
        const urlMatch = responseText.match(/https?:\/\/[^\s"'>]+/i);
        if (urlMatch) {
          finalUrl = urlMatch[0];
        }
      }
    }

    // If server responded with OK (200) status, but no explicit URL text returned,
    // the file was uploaded as shortFileName to baseUrl!
    if (!finalUrl && response.ok) {
      finalUrl = `${baseUrl.replace(/\/$/, '')}/${shortFileName}`;
    }

    // Ensure URL has proper absolute format
    if (finalUrl) {
      if (finalUrl.startsWith('//')) {
        finalUrl = `https:${finalUrl}`;
      } else if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://')) {
        const cleanPath = finalUrl.replace(/^\.?\//, '').trim();
        finalUrl = `${baseUrl.replace(/\/$/, '')}/${cleanPath}`;
      }

      return {
        url: finalUrl,
        fileName: shortFileName,
        originalName: file.name,
        fileSize: formatBytes(file.size),
        fileType: file.type || 'application/octet-stream',
        rawResponse: parsedJson || responseText,
        source: 'remote-server',
      };
    }

    // If response was received with non-OK or completely empty
    console.warn(`[Uploader] Response received from ${endpoint}, fallback applied:`, responseText);
    
    // Fallback to data URL
    const fallbackUrl = await fileToDataUrl(file);
    return {
      url: fallbackUrl,
      fileName: shortFileName,
      originalName: file.name,
      fileSize: formatBytes(file.size),
      fileType: file.type || 'application/octet-stream',
      rawResponse: responseText,
      source: 'local-fallback',
    };
  } catch (err: any) {
    console.error(`[Uploader] Fetch error uploading to ${endpoint}:`, err);
    // If CORS or network error occurred, fallback to Data URL so UI doesn't crash
    const fallbackUrl = await fileToDataUrl(file);
    return {
      url: fallbackUrl,
      fileName: shortFileName,
      originalName: file.name,
      fileSize: formatBytes(file.size),
      fileType: file.type || 'application/octet-stream',
      rawResponse: err?.message || 'Network / CORS Error',
      source: 'local-fallback',
    };
  }
}

/**
 * Test the PHP upload endpoint with a lightweight 1x1 test image or sample blob
 */
export async function testUploadEndpoint(
  endpointUrl: string = DEFAULT_UPLOAD_ENDPOINT,
  fieldName: string = DEFAULT_UPLOAD_FIELD_NAME
): Promise<{
  success: boolean;
  message: string;
  statusCode?: number;
  extractedUrl?: string;
  rawResponse?: string;
  corsOk?: boolean;
}> {
  try {
    // Create a 1-pixel transparent PNG blob as test payload
    const base64Pixel =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const res = await fetch(base64Pixel);
    const blob = await res.blob();
    const testShortName = generateShortFileName('test-ping.png');
    const testFile = new File([blob], testShortName, { type: 'image/png' });

    const formData = new FormData();
    formData.append(fieldName, testFile, testShortName);
    formData.append('filename', testShortName);
    formData.append('test_mode', '1');

    const start = performance.now();
    const response = await fetch(endpointUrl, {
      method: 'POST',
      body: formData,
    });
    const duration = Math.round(performance.now() - start);

    const text = await response.text();
    let extractedUrl = '';
    let parsed: any = null;

    try {
      parsed = JSON.parse(text);
      extractedUrl =
        parsed.url ||
        parsed.file_url ||
        parsed.link ||
        parsed.path ||
        parsed.data?.url ||
        '';
    } catch {
      if (text.startsWith('http')) {
        extractedUrl = text.trim();
      }
    }

    if (response.ok) {
      return {
        success: true,
        message: `تم الاتصال بنجاح بالخادم واستقبال الرد في ${duration}ms! (كود الحالة: ${response.status})`,
        statusCode: response.status,
        extractedUrl: extractedUrl || undefined,
        rawResponse: text.length > 300 ? text.substring(0, 300) + '...' : text,
        corsOk: true,
      };
    } else {
      return {
        success: false,
        message: `أرجع الخادم كود خطأ HTTP: ${response.status} (${response.statusText})`,
        statusCode: response.status,
        rawResponse: text,
        corsOk: true,
      };
    }
  } catch (err: any) {
    const isCors =
      err.message?.includes('Failed to fetch') ||
      err.message?.includes('NetworkError') ||
      err.name === 'TypeError';

    return {
      success: false,
      message: isCors
        ? 'فشل الاتصال بسبب قيود CORS أو تعذر الوصول للخادم. يرجى التأكد من إضافة هيدر Access-Control-Allow-Origin في ملف upload.php.'
        : `خطأ في الاتصال: ${err.message || 'Unknown Error'}`,
      corsOk: !isCors,
    };
  }
}

/**
 * Ready-to-use PHP code template for upload.php on store.hea-eg.com
 */
export const RECOMMENDED_PHP_UPLOAD_SCRIPT = `<?php
/**
 * PHP Upload Script for store.hea-eg.com
 * Supports CORS, multiple file types, secure naming, and JSON response.
 */

// 1. Allow Cross-Origin Requests (CORS)
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

// 2. Configuration
// Default saves directly in the /upload/ directory (or change to __DIR__ . '/uploads/' if preferred)
$uploadDir = __DIR__ . '/';
$baseUrl   = 'https://store.hea-eg.com/upload/';
$maxFileSize = 20 * 1024 * 1024; // 20 MB

// 3. Find file in $_FILES (accepts 'file', 'upload', 'image', or the first uploaded file)
$fileKey = null;
if (isset($_FILES['file'])) {
    $fileKey = 'file';
} elseif (isset($_FILES['upload'])) {
    $fileKey = 'upload';
} elseif (isset($_FILES['image'])) {
    $fileKey = 'image';
} elseif (!empty($_FILES)) {
    $fileKey = key($_FILES);
}

if (!$fileKey || !isset($_FILES[$fileKey]['tmp_name']) || empty($_FILES[$fileKey]['tmp_name'])) {
    http_response_code(400);
    echo json_encode([
        'status'  => 'error',
        'message' => 'No file uploaded or invalid form field name.'
    ]);
    exit;
}

$file = $_FILES[$fileKey];

// Check upload error
if ($file['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode([
        'status'  => 'error',
        'message' => 'Upload error code: ' . $file['error']
    ]);
    exit;
}

// Check file size
if ($file['size'] > $maxFileSize) {
    http_response_code(400);
    echo json_encode([
        'status'  => 'error',
        'message' => 'File size exceeds maximum allowed size (20MB).'
    ]);
    exit;
}

// 4. Generate very short alphanumeric filename (letters and numbers only, e.g. a7x9.jpg)
$extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));

// Check if client provided a sanitized short filename
if (!empty($_POST['filename'])) {
    $uniqueFileName = preg_replace('/[^a-zA-Z0-9._-]/', '', $_POST['filename']);
} else {
    // Generate 5-character random short code (e.g. f8k2m.jpg)
    $chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    $shortCode = $chars[rand(0, 25)] . substr(str_shuffle($chars), 0, 4);
    $uniqueFileName = $shortCode . ($extension ? '.' . $extension : '');
}

$destination = $uploadDir . $uniqueFileName;

// 5. Move uploaded file
if (move_uploaded_file($file['tmp_name'], $destination)) {
    $fileUrl = $baseUrl . $uniqueFileName;
    http_response_code(200);
    echo json_encode([
        'status'     => 'success',
        'url'        => $fileUrl,
        'file_url'   => $fileUrl,
        'direct_url' => $fileUrl,
        'filename'   => $uniqueFileName,
        'original'   => $file['name'],
        'size'       => $file['size'],
        'type'       => $file['type'],
        'timestamp'  => time()
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        'status'  => 'error',
        'message' => 'Failed to move uploaded file. Check directory permissions (chmod 755 or 777).'
    ]);
}
`;
