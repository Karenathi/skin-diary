import {
    INGREDIENT_DATABASE
} from "../data/ingredients.js";


function normalize(value) {

    return String(value || "")

        .normalize("NFD")

        .replace(/[\u0300-\u036f]/g, "")

        .toLowerCase()

        .replace(/[^a-z0-9]+/g, " ")

        .trim();

}


export const IngredientService = {

    analyze(ingredientsText) {

        const normalizedIngredients =
            normalize(ingredientsText);

        if (!normalizedIngredients) {

            return {

                detected: [],

                keyIngredients: [],

                groups: []

            };

        }


        const searchableText =
            ` ${normalizedIngredients} `;


        const detected = INGREDIENT_DATABASE.filter(

            ingredient => ingredient.aliases.some(alias => {

                const normalizedAlias = normalize(alias);

                return searchableText.includes(
                    ` ${normalizedAlias} `
                );

            })

        );


        return {

            detected,

            keyIngredients: detected.map(
                ingredient => ingredient.name
            ),

            groups: [

                ...new Set(

                    detected.map(
                        ingredient => ingredient.group
                    )

                )

            ]

        };

    },


    getKeyIngredients(ingredientsText) {

        return this.analyze(
            ingredientsText
        ).keyIngredients;

    },


    hasGroup(ingredientsText, group) {

        return this.analyze(
            ingredientsText
        ).groups.includes(group);

    }

};