
export const OCRService = {

    worker: null,
    workerPromise: null,
    libraryPromise: null,

    async loadLibrary() {

        if (window.Tesseract) {
            return window.Tesseract;
        }

        if (!this.libraryPromise) {
            this.libraryPromise = new Promise((resolve, reject) => {

                const script = document.createElement("script");

                script.src =
                    "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";

                script.onload = () => resolve(window.Tesseract);

                script.onerror = () => {
                    script.remove();
                    reject(new Error("Unable to load OCR library."));
                };

                document.head.appendChild(script);
            }).catch(error => {
                this.libraryPromise = null;
                throw error;
            });
        }

        return this.libraryPromise;
    },

    async initialize() {

        if (this.worker) {
            return this.worker;
        }

        if (!this.workerPromise) {

            this.workerPromise = (async () => {

                const Tesseract = await this.loadLibrary();

                this.worker = await Tesseract.createWorker("eng");

                return this.worker;

            })().catch(error => {
                this.workerPromise = null;
                throw error;
            });
        }

        return this.workerPromise;
    },

    async recognize(image) {

        if (!image) {
            return {
                success: false,
                text: "",
                confidence: 0
            };
        }

        try {

            const worker = await this.initialize();

            const result = await worker.recognize(image);

            const text = result.data.text.trim();
            const confidence = result.data.confidence;

            return {
                success: Boolean(text),
                text,
                confidence
            };

        } catch (error) {

            console.error("OCR recognition failed:", error);

            return {
                success: false,
                text: "",
                confidence: 0
            };
        }
    },

    cleanText(text = "") {

        return text
            .replace(/[^\p{L}\p{N}\s:%+.-]/gu, " ")
            .replace(/\s+/g, " ")
            .trim();
    },

    async terminate() {

        if (this.workerPromise) {
            await this.workerPromise.catch(() => null);
        }

        if (this.worker) {
            await this.worker.terminate();
        }

        this.worker = null;
        this.workerPromise = null;
    }
};
