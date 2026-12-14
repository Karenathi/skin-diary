import { StorageService } from "./storage.service.js";
import { STORAGE_KEYS } from "../utils/constants.js";

export const ProfileService = {

    getProfile() {
        return StorageService.get(
            STORAGE_KEYS.USER_PROFILE
        );
    },

    updateProfile(changes) {

        const currentProfile = this.getProfile();

        if (!currentProfile) {
            return false;
        }

        const updatedProfile = {
            ...currentProfile,
            ...changes,
            updatedAt: new Date().toISOString()
        };

        return StorageService.set(
            STORAGE_KEYS.USER_PROFILE,
            updatedProfile
        );
    },

    resetProfile() {

        StorageService.remove(
            STORAGE_KEYS.USER_PROFILE
        );

        return !StorageService.has(
            STORAGE_KEYS.USER_PROFILE
        );
    },

    exportProfile() {

        const profile = this.getProfile();

        if (!profile) {
            return false;
        }

        const data = {
            application: "SkinDiary",
            exportedAt: new Date().toISOString(),
            profile: profile
        };

        const blob = new Blob(
            [JSON.stringify(data, null, 2)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = "skindiary-profile.json";

        document.body.appendChild(link);

        link.click();
        link.remove();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);

        return true;
    }

};