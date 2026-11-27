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
exports.updatePaymentStatusService = exports.cancelBookingService = exports.getAllBookingsService = exports.getBookingsByGuideService = exports.getBookingsByTouristService = exports.updateBookingStatusService = exports.getBookingByIdService = exports.createBookingService = void 0;
const BookingModel = __importStar(require("./booking.model"));
const client_1 = require("@prisma/client");
const email_1 = require("../../utils/email");
const emailTemplates_1 = require("../../utils/emailTemplates");
const emailTemplates_2 = require("../../utils/emailTemplates");
const createBookingService = async (bookingData) => {
    const booking = await BookingModel.createBooking(bookingData);
    // booking.guide, booking.tourist, booking.listing already include kora ache
    (0, email_1.sendEmail)(booking.guide.email, 'New Booking Request', (0, emailTemplates_1.bookingRequestEmail)(booking.guide.name, booking.tourist.name, booking.listing.title, new Date(booking.bookingDate).toDateString(), booking.numberOfPeople));
    return booking;
};
exports.createBookingService = createBookingService;
// export const createBookingService = async (bookingData: any) => {
//   return await BookingModel.createBooking(bookingData);
// };
const getBookingByIdService = async (id) => {
    const booking = await BookingModel.getBookingById(id);
    if (!booking) {
        throw new Error('Booking not found');
    }
    return booking;
};
exports.getBookingByIdService = getBookingByIdService;
const updateBookingStatusService = async (id, status) => {
    const booking = await BookingModel.updateBookingStatus(id, status);
    (0, email_1.sendEmail)(booking.tourist.email, `Booking ${status}`, (0, emailTemplates_2.bookingStatusEmail)(booking.tourist.name, booking.listing.title, status));
    return booking;
};
exports.updateBookingStatusService = updateBookingStatusService;
const getBookingsByTouristService = async (touristId) => {
    return await BookingModel.getBookingsByTourist(touristId);
};
exports.getBookingsByTouristService = getBookingsByTouristService;
const getBookingsByGuideService = async (guideId) => {
    return await BookingModel.getBookingsByGuide(guideId);
};
exports.getBookingsByGuideService = getBookingsByGuideService;
const getAllBookingsService = async () => {
    return await BookingModel.getAllBookings();
};
exports.getAllBookingsService = getAllBookingsService;
const cancelBookingService = async (bookingId, touristId) => {
    const booking = await BookingModel.getBookingById(bookingId);
    if (!booking) {
        throw new Error('Booking not found');
    }
    if (booking.touristId !== touristId) {
        throw new Error('You are not authorized to cancel this booking');
    }
    if (booking.status === client_1.BookingStatus.CANCELLED) {
        throw new Error('Booking is already cancelled');
    }
    if (booking.status === client_1.BookingStatus.COMPLETED) {
        throw new Error('Completed booking cannot be cancelled');
    }
    return await BookingModel.cancelBooking(bookingId);
};
exports.cancelBookingService = cancelBookingService;
const updatePaymentStatusService = async (id, paymentStatus, transactionId) => {
    return await BookingModel.updatePaymentStatus(id, paymentStatus, transactionId);
};
exports.updatePaymentStatusService = updatePaymentStatusService;
