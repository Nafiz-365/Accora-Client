// Tiny external-store wrapper around localStorage so persisted values can be
// read with useSyncExternalStore. This keeps SSR/hydration consistent and
// avoids setState-in-effect (react-hooks/set-state-in-effect).

export interface StorageStore<T> {
    subscribe: (onStoreChange: () => void) => () => void;
    getSnapshot: () => T;
    getServerSnapshot: () => T;
    set: (value: T) => void;
}

export const createStorageStore = <T>(
    key: string,
    parse: (raw: string | null) => T,
): StorageStore<T> => {
    // Same-tab writes don't fire the native "storage" event, so we broadcast
    // our own event alongside it (storage still covers other tabs).
    const eventName = `accora:storage:${key}`;

    const subscribe = (onStoreChange: () => void): (() => void) => {
        const handler = () => onStoreChange();
        window.addEventListener(eventName, handler);
        window.addEventListener("storage", handler);
        return () => {
            window.removeEventListener(eventName, handler);
            window.removeEventListener("storage", handler);
        };
    };

    const getSnapshot = (): T => parse(localStorage.getItem(key));
    const getServerSnapshot = (): T => parse(null);

    const set = (value: T): void => {
        localStorage.setItem(key, String(value));
        window.dispatchEvent(new Event(eventName));
    };

    return { subscribe, getSnapshot, getServerSnapshot, set };
};
