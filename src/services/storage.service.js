const STORAGE_PREFIX = "skindiary_";

export const StorageService = {

    set(key, value) {
        try {
            localStorage.setItem(
                STORAGE_PREFIX + key,
                JSON.stringify(value)
            );

            return true;

        } catch (error) {
            console.error("Storage write error:", error);
            return false;
        }
    },

    get(key, defaultValue = null) {
        try {
            const value = localStorage.getItem(
                STORAGE_PREFIX + key
            );

            return value !== null
                ? JSON.parse(value)
                : defaultValue;

        } catch (error) {
            console.error("Storage read error:", error);
            return defaultValue;
        }
    },

    remove(key) {
        localStorage.removeItem(STORAGE_PREFIX + key);
    },

    has(key) {
        return localStorage.getItem(
            STORAGE_PREFIX + key
        ) !== null;
    },

    clear() {
        Object.keys(localStorage)
            .filter(key => key.startsWith(STORAGE_PREFIX))
            .forEach(key => localStorage.removeItem(key));
    }

};