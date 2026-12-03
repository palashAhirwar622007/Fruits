import { Schema, model } from 'mongoose';

export interface IFruit {
    slug: string; // kebab-coded identifier : ex : "alphonso-mango"
    name: string; // normal name : "Alphonso mango"
    botanicalName: string;
    family: string; //botanical family
    origin: string; //place of origin/nativity : Ratnagiri etc
    tagline: string; // 1-liner for Hero display
    tastingNotes: string[]; // ex ["rich", "Sweet", "sour"] etc
    image: {
        url: string;
        alt: string;
    };
    theme: {    //theme of the current fruit
        primary: string;
        secondary: string;
        accents: string;
    };
    specs: {
        brix: number;
        pH: number;
        peakMonths: string[];
        caloriesPer100g: number;
        vitaminCinMg: number;
        potassiumInMg: number;
        fiberinGram: number;
        others: string[] | null;
    }
    culinaryPairings: string[]; //example : milk, almond etc;
    storageTip: string | null;
}

const fruitSchema = new Schema<IFruit>(
    {
        slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
        name: { type: String, required: true },
        botanicalName: { type: String, required: true },
        family: { type: String, required: true },
        origin: { type: String, required: true },
        tagline: { type: String, required: true },
        tastingNotes: [{ type: String }],
        image: {
            url: { type: String, required: true },
            alt: { type: String, required: true }
        },
        theme: {
            primary: { type: String, required: true },
            secondary: { type: String, required: true },
            accents: { type: String, required: true }
        },
        specs: {
            brix: { type: Number, required: true },
            pH: { type: Number, required: true },
            peakMonths: [{ type: String }],
            caloriesPer100g: { type: Number, required: true },
            vitaminCinMg: { type: Number, required: true },
            potassiumInMg: { type: Number, required: true },
            fiberinGram: { type: Number, required: true }
        },
        culinaryPairings: [{ type: String }],
        storageTip: { type: String, required: true }
    },
    { timestamps: true }
);

export const Fruit = model<IFruit>('Fruit', fruitSchema);