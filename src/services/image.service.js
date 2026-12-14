export const ImageService = {

    async compressImage(file, size = 256, quality = 0.85) {

        if (!file || !file.type.startsWith("image/")) {

            throw new Error("Please select a valid image.");

        }

        const imageUrl = URL.createObjectURL(file);

        try {

            const image = new Image();

            await new Promise((resolve, reject) => {

                image.onload = resolve;

                image.onerror = () => reject(
                    new Error("Unable to open this image.")
                );

                image.src = imageUrl;

            });

            const canvas = document.createElement("canvas");

            canvas.width = size;
            canvas.height = size;

            const context = canvas.getContext("2d");

            if (!context) {
                throw new Error("Image processing is unavailable.");
            }

            const cropSize = Math.min(
                image.naturalWidth,
                image.naturalHeight
            );

            const cropX =
                (image.naturalWidth - cropSize) / 2;

            const cropY =
                (image.naturalHeight - cropSize) / 2;

            context.fillStyle = "#FFFFFF";

            context.fillRect(0, 0, size, size);

            context.drawImage(
                image,
                cropX,
                cropY,
                cropSize,
                cropSize,
                0,
                0,
                size,
                size
            );

            return canvas.toDataURL(
                "image/jpeg",
                quality
            );

        } finally {

            URL.revokeObjectURL(imageUrl);

        }

    }

};