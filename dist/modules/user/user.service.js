import { User } from "./user.model.js";
const getAllUsers = async () => {
    const users = await User.find()
        .select("-__v")
        .sort({ createdAt: -1 });
    return users;
};
const getUserById = async (id) => {
    const user = await User.findById(id).select("-__v");
    return user;
};
const updateUserRole = async (id, role) => {
    const user = await User.findOneAndUpdate({
        _id: id,
        role: { $ne: "admin" },
    }, {
        $set: {
            role,
        },
    }, {
        new: true,
        runValidators: true,
    }).select("-__v");
    return user;
};
const updateUserVerification = async (id, isVerified) => {
    const user = await User.findOneAndUpdate({
        _id: id,
        role: "operator",
    }, {
        $set: {
            isVerified,
        },
    }, {
        new: true,
        runValidators: true,
    }).select("-__v");
    return user;
};
export const UserService = {
    getAllUsers,
    getUserById,
    updateUserRole,
    updateUserVerification,
};
//# sourceMappingURL=user.service.js.map