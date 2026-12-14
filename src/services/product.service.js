import { DatabaseService } from "./database.service.js";

import { createProduct } from "../models/Product.js";

import {
    PRODUCT_CATEGORIES
} from "../data/products.data.js";


const STORE_NAME = "products";


function validateProduct(product) {

    if (!product.name?.trim()) {

        throw new Error("Please enter a product name.");

    }

    if (!product.brand?.trim()) {

        throw new Error("Please enter a brand name.");

    }

    const validCategory = PRODUCT_CATEGORIES.some(
        category => category.id === product.category
    );

    if (!validCategory) {

        throw new Error("Please select a product category.");

    }

}


export const ProductService = {

    async getAll() {

        const products = await DatabaseService.getAll(
            STORE_NAME
        );

        return products.sort((a, b) => {

            return new Date(b.createdAt) -
                new Date(a.createdAt);

        });

    },


    async getById(id) {

        return DatabaseService.get(
            STORE_NAME,
            id
        );

    },


    async create(data) {

        const now = new Date().toISOString();

        const product = {

            ...createProduct(),

            ...data,

            id: globalThis.crypto?.randomUUID?.() ||
                `${Date.now()}-${Math.random()
                    .toString(36)
                    .slice(2)}`,

            name: data.name?.trim() || "",

            brand: data.brand?.trim() || "",

            createdAt: now,

            updatedAt: now

        };

        validateProduct(product);

        await DatabaseService.add(
            STORE_NAME,
            product
        );

        return product;

    },


    async update(id, changes) {

        const existingProduct = await this.getById(id);

        if (!existingProduct) {

            throw new Error("Product not found.");

        }

        const updatedProduct = {

            ...existingProduct,

            ...changes,

            id: existingProduct.id,

            createdAt: existingProduct.createdAt,

            updatedAt: new Date().toISOString()

        };

        updatedProduct.name =
            updatedProduct.name?.trim() || "";

        updatedProduct.brand =
            updatedProduct.brand?.trim() || "";

        validateProduct(updatedProduct);

        await DatabaseService.update(
            STORE_NAME,
            updatedProduct
        );

        return updatedProduct;

    },


    async remove(id) {

        await DatabaseService.remove(
            STORE_NAME,
            id
        );

        return true;

    },


    async search(query) {

        const products = await this.getAll();

        const searchTerm = query.trim().toLowerCase();

        if (!searchTerm) {
            return products;
        }

        return products.filter(product => {

            const searchableText = [

                product.name,

                product.brand,

                product.category,

                ...(product.keyIngredients || [])

            ].join(" ").toLowerCase();

            return searchableText.includes(searchTerm);

        });

    },


    async getByCategory(category) {

        const products = await this.getAll();

        if (category === "all") {
            return products;
        }

        return products.filter(
            product => product.category === category
        );

    },


    async getStats() {

        const products = await this.getAll();

        return {

            total: products.length,

            inUse: products.filter(
                product => product.status === "in_use"
            ).length,

            actives: products.filter(product =>

                ["treatment", "exfoliant"].includes(
                    product.category
                )

            ).length

        };

    }

};