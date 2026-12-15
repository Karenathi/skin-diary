export function createProduct() {

    return {

        id: null,

        name: "",

        brand: "",

        category: "other",

        photo: null,

        barcode: null,


        // Ingredients

        keyIngredients: [],

        ingredients: "",

        ingredientGroups: [],


        // Automatic identification

        ingredientSource: null,

        ingredientSourceUrl: null,

        identificationStatus: "pending",

        identifiedAt: null,


        // Routine

        routine: "both",

        frequency: "daily",

        status: "unopened",


        // Shelf life

        openingDate: null,

        expirationDate: null,

        pao: null,


        // Personal information

        notes: "",


        // Timestamps

        createdAt: null,

        updatedAt: null

    };

}