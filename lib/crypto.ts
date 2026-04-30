/**
 * 🔒 FIELD-LEVEL ENCRYPTION UTILITY
 * Encriptación AES-256-CBC para campos PII en Firestore.
 *
 * Campos a encriptar: RUT, teléfono, email de contacto, rep. legal.
 * Firebase ya encrypta en reposo (AES-256), pero esto agrega una capa
 * de protección contra acceso no autorizado al Firebase Console.
 *
 * Requisito: Variable de entorno ENCRYPTION_KEY (32 caracteres)
 *
 * Uso:
 *   import { encryptField, decryptField, maskRut } from '@/lib/crypto';
 *   const encrypted = encryptField('12.345.678-9');
 *   const decrypted = decryptField(encrypted);
 */

// ═══════════════════════════════════════════════════════
// CLIENT-SAFE ENCRYPTION (Web Crypto API)
// Compatible con Next.js client components
// ═══════════════════════════════════════════════════════

const ALGORITHM = 'AES-CBC';
const KEY_LENGTH = 256;
const IV_LENGTH = 16;

// Cache the CryptoKey to avoid re-importing
let cachedKey: CryptoKey | null = null;

/**
 * Obtiene la clave de encriptación desde variables de entorno.
 * En producción, usar una API route para no exponer la clave al cliente.
 */
function getEncryptionKey(): string {
    const key = process.env.NEXT_PUBLIC_ENCRYPTION_KEY || process.env.ENCRYPTION_KEY;
    if (!key || key.length < 32) {
        throw new Error(
            'ENCRYPTION_KEY no definida o menor a 32 caracteres. ' +
            'Genera una con: openssl rand -hex 16'
        );
    }
    return key.slice(0, 32); // Ensure exactly 32 chars
}

async function getCryptoKey(): Promise<CryptoKey> {
    if (cachedKey) return cachedKey;

    const keyString = getEncryptionKey();
    const encoder = new TextEncoder();
    const keyData = encoder.encode(keyString);

    cachedKey = await crypto.subtle.importKey(
        'raw',
        keyData,
        { name: ALGORITHM, length: KEY_LENGTH },
        false,
        ['encrypt', 'decrypt']
    );

    return cachedKey;
}

/**
 * Encripta un campo de texto usando AES-256-CBC.
 * Retorna: "iv_hex:ciphertext_hex"
 */
export async function encryptField(plaintext: string): Promise<string> {
    if (!plaintext) return '';

    try {
        const key = await getCryptoKey();
        const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
        const encoder = new TextEncoder();
        const data = encoder.encode(plaintext);

        const encrypted = await crypto.subtle.encrypt(
            { name: ALGORITHM, iv },
            key,
            data
        );

        const ivHex = Array.from(iv).map(b => b.toString(16).padStart(2, '0')).join('');
        const cipherHex = Array.from(new Uint8Array(encrypted))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');

        return `${ivHex}:${cipherHex}`;
    } catch (error) {
        console.error('[CRYPTO] Encryption failed:', error);
        return plaintext; // Fallback: return plaintext if encryption fails
    }
}

/**
 * Desencripta un campo previamente encriptado con encryptField().
 * Input esperado: "iv_hex:ciphertext_hex"
 */
export async function decryptField(ciphertext: string): Promise<string> {
    if (!ciphertext || !ciphertext.includes(':')) return ciphertext;

    try {
        const key = await getCryptoKey();
        const [ivHex, dataHex] = ciphertext.split(':');

        const iv = new Uint8Array(
            (ivHex.match(/.{2}/g) || []).map(byte => parseInt(byte, 16))
        );
        const data = new Uint8Array(
            (dataHex.match(/.{2}/g) || []).map(byte => parseInt(byte, 16))
        );

        const decrypted = await crypto.subtle.decrypt(
            { name: ALGORITHM, iv },
            key,
            data
        );

        return new TextDecoder().decode(decrypted);
    } catch (error) {
        console.error('[CRYPTO] Decryption failed:', error);
        return ciphertext; // Fallback: return as-is if decryption fails
    }
}

// ═══════════════════════════════════════════════════════
// PII MASKING UTILITIES (no crypto needed)
// ═══════════════════════════════════════════════════════

/**
 * Enmascara un RUT chileno: 12.345.678-9 → 12.***.*78-9
 */
export function maskRut(rut: string): string {
    if (!rut || rut.length < 5) return rut;
    const clean = rut.replace(/\./g, '').replace(/-/g, '');
    if (clean.length < 5) return rut;
    return `${clean.slice(0, 2)}.***.${clean.slice(-3, -1)}-${clean.slice(-1)}`;
}

/**
 * Enmascara un email: carlos@gmail.com → ca***@gmail.com
 */
export function maskEmail(email: string): string {
    if (!email || !email.includes('@')) return email;
    const [local, domain] = email.split('@');
    if (local.length <= 2) return `${local[0]}***@${domain}`;
    return `${local.slice(0, 2)}***@${domain}`;
}

/**
 * Enmascara un teléfono: +56 9 8765 4321 → +56 9 **** 4321
 */
export function maskPhone(phone: string): string {
    if (!phone || phone.length < 8) return phone;
    const digits = phone.replace(/\D/g, '');
    return phone.replace(/\d{4}(?=\d{4}$)/, '****');
}

/**
 * Enmascara un nombre: Carlos Ávila → C. Ávila
 */
export function maskName(name: string): string {
    if (!name) return name;
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return `${parts[0][0]}.`;
    return `${parts[0][0]}. ${parts.slice(1).join(' ')}`;
}
