export interface PaginatedData<T> {
    data: T[];
    current_page: number;
    first_page_url: string;
    from: number;
    last_page: number;
    last_page_url: string;
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number;
    total: number;
}

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    current_farm_id?: number | null;
    profile_photo_url?: string | null;
    email_verified_at?: string | null;
    roles?: Array<{ id: number; name: string }>;
    permissions?: Array<{ id: number; name: string }>;
    farms?: Array<{ id: number; name: string; pivot?: Record<string, unknown> }>;
}

export interface FlashMessages {
    success?: string;
    error?: string;
    warning?: string;
}

export type PageProps<T = Record<string, unknown>> = {
    auth: {
        user: AuthUser | null;
    };
    flash?: FlashMessages;
    ziggy?: {
        location: string;
    };
    [key: string]: unknown;
    component?: never;
    url?: never;
} & T;

type RouteFunction = {
    (name: string, params?: Record<string, unknown>, absolute?: boolean, config?: Record<string, unknown>): string;
    (): {
        current: (name?: string) => boolean;
    };
    current: (name?: string) => boolean;
};

declare global {
    var route: RouteFunction;
}

export {};
