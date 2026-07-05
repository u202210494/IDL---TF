import type { Prediction } from '$lib/types';

const API_BASE = import.meta.env.VITE_API_URL ?? '';
export const USE_MOCK = true;

export class ApiError extends Error {
    status: number;
    constructor(message: string, status: number) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }
}

function mockResponse<T>(path: string): T {
    if (path === '/predict-match') {
        const r = () => Math.random();
        const sum = r() + r() + r();
        const probWinA = r() / sum;
        const probDraw = r() / sum;
        const probWinB = 1 - probWinA - probDraw;
        const data: Prediction = {
            probWinA: +probWinA.toFixed(3),
            probDraw: +probDraw.toFixed(3),
            probWinB: +probWinB.toFixed(3),
            likelyScore: [Math.floor(Math.random() * 6), Math.floor(Math.random() * 6)]
        };
        return data as T;
    }
    console.warn(`mockResponse: no mock for path "${path}"`);
    return {} as T;
}

export async function apiClient<T>(path: string, options?: RequestInit): Promise<T> {
    if (USE_MOCK) return mockResponse<T>(path);

    const res = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: { 'Content-Type': 'application/json', ...options?.headers }
    });
    if (!res.ok) throw new ApiError(res.statusText, res.status);
    return res.json() as Promise<T>;
}
