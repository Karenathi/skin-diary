const DATABASE_NAME = "SkinDiaryDB";
const DATABASE_VERSION = 1;

let databasePromise = null;


export const DatabaseService = {

    open() {

        if (databasePromise) {
            return databasePromise;
        }

        databasePromise = new Promise((resolve, reject) => {

            const request = indexedDB.open(
                DATABASE_NAME,
                DATABASE_VERSION
            );

            request.onupgradeneeded = event => {

                const db = event.target.result;

                if (!db.objectStoreNames.contains("products")) {

                    const store = db.createObjectStore(
                        "products",
                        { keyPath: "id" }
                    );

                    store.createIndex(
                        "category",
                        "category",
                        { unique: false }
                    );

                    store.createIndex(
                        "status",
                        "status",
                        { unique: false }
                    );

                    store.createIndex(
                        "createdAt",
                        "createdAt",
                        { unique: false }
                    );

                }

            };

            request.onsuccess = () => {

                const db = request.result;

                db.onversionchange = () => {

                    db.close();
                    databasePromise = null;

                };

                resolve(db);

            };

            request.onerror = () => {

                reject(
                    request.error ||
                    new Error("Unable to open database.")
                );

            };

            request.onblocked = () => {

                console.warn(
                    "Database upgrade blocked by another tab."
                );

            };

        }).catch(error => {

            databasePromise = null;

            throw error;

        });

        return databasePromise;

    },


    async execute(storeName, mode, operation) {

        const db = await this.open();

        return new Promise((resolve, reject) => {

            const transaction = db.transaction(
                storeName,
                mode
            );

            const store = transaction.objectStore(
                storeName
            );

            let request;

            try {

                request = operation(store);

            } catch (error) {

                transaction.abort();

                reject(error);

                return;

            }

            transaction.oncomplete = () => {

                resolve(request.result);

            };

            transaction.onerror = () => {

                reject(
                    transaction.error ||
                    new Error("Database operation failed.")
                );

            };

            transaction.onabort = () => {

                reject(
                    transaction.error ||
                    new Error("Database transaction aborted.")
                );

            };

        });

    },


    add(storeName, data) {

        return this.execute(
            storeName,
            "readwrite",
            store => store.add(data)
        );

    },


    get(storeName, id) {

        return this.execute(
            storeName,
            "readonly",
            store => store.get(id)
        );

    },


    getAll(storeName) {

        return this.execute(
            storeName,
            "readonly",
            store => store.getAll()
        );

    },


    update(storeName, data) {

        return this.execute(
            storeName,
            "readwrite",
            store => store.put(data)
        );

    },


    remove(storeName, id) {

        return this.execute(
            storeName,
            "readwrite",
            store => store.delete(id)
        );

    },


    clear(storeName) {

        return this.execute(
            storeName,
            "readwrite",
            store => store.clear()
        );

    }

};