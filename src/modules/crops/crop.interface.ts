
export type CropCategory =
    | "Fruit"
    | "Vegetable"
    | "Rice & Grain"
    | "Fish"
    | "Honey & Dairy"
    | "Spice";

export interface ICrop {
    name: string;
    category: CropCategory;
    image: string;
    season: string;
    description: string;
    isActive: boolean;
    isUsedInBatch: boolean;
    createdAt?: Date;
}
