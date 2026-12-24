
export type UserRole = "user" | "operator" | "admin";

export interface IUser {
    _id: string;
    name: string;
    email: string;
    image?: string;
    role: UserRole;
    phone?: string;
    district?: string;
    address?: string;
    farmName?: string;
    isVerified: boolean;
    createdAt: Date;
    updatedAt: Date;
}
