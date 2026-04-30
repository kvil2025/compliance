'use client';

/**
 * 🔔 TOAST NOTIFICATION SYSTEM
 * Lightweight inline toast — no external dependencies.
 * Usado como reemplazo de sonner cuando la dependencia no está disponible.
 *
 * Uso:
 *   import { toast } from '@/lib/toast';
 *   toast.success('Guardado exitosamente');
 *   toast.error('Algo salió mal');
 */

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastOptions {
    duration?: number;
}

const ICONS: Record<ToastType, string> = {
    success: '✅',
    error: '❌',
    info: 'ℹ️',
    warning: '⚠️',
};

const COLORS: Record<ToastType, string> = {
    success: '#10b981',
    error: '#ef4444',
    info: '#3b82f6',
    warning: '#f59e0b',
};

let toastContainer: HTMLDivElement | null = null;

function getContainer(): HTMLDivElement {
    if (typeof document === 'undefined') {
        return null as unknown as HTMLDivElement;
    }
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.style.cssText = `
            position: fixed; top: 16px; right: 16px; z-index: 99999;
            display: flex; flex-direction: column; gap: 8px;
            pointer-events: none; max-width: 400px;
        `;
        document.body.appendChild(toastContainer);
    }
    return toastContainer;
}

function showToast(message: string, type: ToastType = 'info', options: ToastOptions = {}) {
    if (typeof document === 'undefined') return;

    const duration = options.duration || 4000;
    const container = getContainer();

    const el = document.createElement('div');
    el.style.cssText = `
        display: flex; align-items: center; gap: 10px;
        padding: 14px 20px; border-radius: 14px;
        background: #0f172a; color: #f8fafc;
        border: 1px solid rgba(255,255,255,0.1);
        box-shadow: 0 8px 32px rgba(0,0,0,0.4);
        font-size: 14px; font-family: 'Inter', system-ui, sans-serif;
        pointer-events: auto; cursor: pointer;
        transform: translateX(120%); transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s;
        opacity: 0; backdrop-filter: blur(12px);
        border-left: 3px solid ${COLORS[type]};
    `;

    el.innerHTML = `<span style="font-size:16px">${ICONS[type]}</span><span style="flex:1">${message}</span>`;
    container.appendChild(el);

    // Animate in
    requestAnimationFrame(() => {
        el.style.transform = 'translateX(0)';
        el.style.opacity = '1';
    });

    // Auto dismiss
    const dismiss = () => {
        el.style.transform = 'translateX(120%)';
        el.style.opacity = '0';
        setTimeout(() => el.remove(), 350);
    };

    el.addEventListener('click', dismiss);
    setTimeout(dismiss, duration);
}

export const toast = {
    success: (message: string, options?: ToastOptions) => showToast(message, 'success', options),
    error: (message: string, options?: ToastOptions) => showToast(message, 'error', options),
    info: (message: string, options?: ToastOptions) => showToast(message, 'info', options),
    warning: (message: string, options?: ToastOptions) => showToast(message, 'warning', options),
};
