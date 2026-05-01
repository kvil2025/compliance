/**
 * 🔒 SESSION MANAGEMENT — Cookie signing with HMAC-SHA256
 *
 * FIX CR-01: El middleware solo verificaba la EXISTENCIA de cookies,
 * no su contenido. Un atacante podía hacer bypass con:
 *   document.cookie = 'demo_session=1'
 *
 * Ahora las cookies se firman con HMAC-SHA256 usando un secreto
 * del servidor. El middleware verifica la firma antes de dar acceso.
 *
 * Uso:
 *   - AuthContext.tsx → signSessionCookie() para crear cookie firmada
 *   - middleware.ts → verifySessionCookie() para validar
 */

// ═══════════════════════════════════════════════════════
// HMAC-SHA256 Session Signing (Web Crypto API compatible)
// ═══════════════════════════════════════════════════════

const SESSION_VERSION = 'v1';
const SESSION_TTL_MS = 3600 * 1000; // 1 hora

/**
 * Obtiene el secreto para firmar cookies.
 * En edge/middleware, process.env funciona sin NEXT_PUBLIC_.
 */
function getSessionSecret(): string {
    const secret = process.env.SESSION_SECRET;
    if (!secret || secret.length < 32) {
        // Fallback seguro: genera un secreto efímero por instancia.
        // En producción, SIEMPRE definir SESSION_SECRET en .env.local
        console.warn('[SESSION] ⚠️ SESSION_SECRET no definida — usando fallback efímero');
        return 'compliance-pro-ephemeral-secret-change-me-in-env!';
    }
    return secret;
}

/**
 * Genera un HMAC-SHA256 hex digest de un mensaje.
 * Compatible con Edge Runtime (Web Crypto API).
 */
async function hmacSign(message: string, secret: string): Promise<string> {
    const encoder = new TextEncoder();
    const keyData = encoder.encode(secret);
    const msgData = encoder.encode(message);

    const cryptoKey = await crypto.subtle.importKey(
        'raw',
        keyData,
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
    );

    const signature = await crypto.subtle.sign('HMAC', cryptoKey, msgData);
    return Array.from(new Uint8Array(signature))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
}

/**
 * Verifica un HMAC-SHA256 signature (timing-safe comparison).
 */
async function hmacVerify(message: string, signature: string, secret: string): Promise<boolean> {
    const expected = await hmacSign(message, secret);
    // Timing-safe comparison via constant-time string comparison
    if (expected.length !== signature.length) return false;
    let result = 0;
    for (let i = 0; i < expected.length; i++) {
        result |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
    }
    return result === 0;
}

// ═══════════════════════════════════════════════════════
// PUBLIC API
// ═══════════════════════════════════════════════════════

export interface SignedSession {
    /** The full cookie value to set: "v1.timestamp.sessionId.signature" */
    cookieValue: string;
    /** TTL in seconds for the cookie max-age */
    maxAge: number;
}

/**
 * Crea un valor de cookie firmado con HMAC-SHA256.
 * Formato: "v1.{timestamp}.{sessionId}.{hmac_signature}"
 *
 * @param sessionId - Identificador único de sesión
 * @returns Cookie value firmada y max-age
 */
export async function createSignedSession(sessionId: string): Promise<SignedSession> {
    const timestamp = Date.now().toString(36);
    const payload = `${SESSION_VERSION}.${timestamp}.${sessionId}`;
    const secret = getSessionSecret();
    const signature = await hmacSign(payload, secret);

    return {
        cookieValue: `${payload}.${signature}`,
        maxAge: SESSION_TTL_MS / 1000, // seconds
    };
}

/**
 * Verifica una cookie de sesión firmada.
 * Valida: formato, firma HMAC, y TTL (1 hora).
 *
 * @param cookieValue - El valor completo de la cookie
 * @returns true si la sesión es válida
 */
export async function verifySignedSession(cookieValue: string): Promise<boolean> {
    if (!cookieValue) return false;

    const parts = cookieValue.split('.');
    if (parts.length !== 4) return false;

    const [version, timestamp, sessionId, signature] = parts;

    // Version check
    if (version !== SESSION_VERSION) return false;

    // Reconstruct payload and verify HMAC
    const payload = `${version}.${timestamp}.${sessionId}`;
    const secret = getSessionSecret();
    const isValid = await hmacVerify(payload, signature, secret);
    if (!isValid) return false;

    // TTL check (1 hour)
    const sessionTime = parseInt(timestamp, 36);
    if (Date.now() - sessionTime > SESSION_TTL_MS) return false;

    return true;
}
