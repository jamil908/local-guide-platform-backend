"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteUserService = exports.getAllUsersService = exports.updateUserRoleService = exports.updateUserProfile = exports.getUserProfile = exports.loginUser = exports.registerUser = void 0;
const bcrypt_1 = require("../../utils/bcrypt");
const jwt_1 = require("../../utils/jwt");
const UserModel = __importStar(require("./user.model"));
const email_1 = require("../../utils/email");
const emailTemplates_1 = require("../../utils/emailTemplates");
const registerUser = async (userData) => {
    const existingUser = await UserModel.findUserByEmail(userData.email);
    if (existingUser) {
        throw new Error('Email already registered');
    }
    const hashedPassword = await (0, bcrypt_1.hashPassword)(userData.password);
    const user = await UserModel.createUser({
        ...userData,
        password: hashedPassword,
    });
    (0, email_1.sendEmail)(user.email, 'Welcome to LocalGuide!', (0, emailTemplates_1.welcomeEmail)(user.name, user.role));
    const token = (0, jwt_1.generateToken)({
        id: user.id,
        email: user.email,
        role: user.role,
    });
    return { user, token };
};
exports.registerUser = registerUser;
const loginUser = async (email, password) => {
    const user = await UserModel.findUserByEmail(email);
    if (!user) {
        throw new Error('Invalid credentials');
    }
    const isPasswordValid = await (0, bcrypt_1.comparePassword)(password, user.password);
    if (!isPasswordValid) {
        throw new Error('Invalid credentials');
    }
    const token = (0, jwt_1.generateToken)({
        id: user.id,
        email: user.email,
        role: user.role,
    });
    return { user, token };
};
exports.loginUser = loginUser;
const getUserProfile = async (id) => {
    const user = await UserModel.findUserById(id);
    if (!user) {
        throw new Error('User not found');
    }
    return user;
};
exports.getUserProfile = getUserProfile;
const updateUserProfile = async (id, data) => {
    return await UserModel.updateUser(id, data);
};
exports.updateUserProfile = updateUserProfile;
const updateUserRoleService = async (id, role) => {
    // Validate role
    const validRoles = ['TOURIST', 'GUIDE', 'ADMIN'];
    if (!validRoles.includes(role)) {
        throw new Error('Invalid role. Must be TOURIST, GUIDE, or ADMIN');
    }
    const user = await UserModel.findUserById(id);
    if (!user) {
        throw new Error('User not found');
    }
    return await UserModel.updateUser(id, { role });
};
exports.updateUserRoleService = updateUserRoleService;
const getAllUsersService = async () => {
    return await UserModel.getAllUsers();
};
exports.getAllUsersService = getAllUsersService;
const deleteUserService = async (id) => {
    return await UserModel.deleteUser(id);
};
exports.deleteUserService = deleteUserService;
