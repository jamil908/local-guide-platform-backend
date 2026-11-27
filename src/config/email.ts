// src/config/email.ts
import nodemailer from 'nodemailer';

export const emailTransporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// Verify email configuration
emailTransporter.verify((error, success) => {
  if (error) {
    console.error('❌ Email configuration error:', error);
  } else {
    console.log('✅ Email service is ready');
  }
});

// src/utils/emailService.ts
import { emailTransporter } from '../config/email';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export class EmailService {
  private from: string;

  constructor() {
    this.from = process.env.EMAIL_FROM || 'LocalGuide <noreply@localguide.com>';
  }

  async sendEmail(options: EmailOptions): Promise<void> {
    try {
      await emailTransporter.sendMail({
        from: this.from,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      });
      console.log(`✅ Email sent to ${options.to}`);
    } catch (error) {
      console.error('❌ Error sending email:', error);
      throw new Error('Failed to send email');
    }
  }

  // Welcome email for new users
  async sendWelcomeEmail(email: string, name: string, role: string): Promise<void> {
    const subject = 'Welcome to LocalGuide!';
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🗺️ Welcome to LocalGuide!</h1>
          </div>
          <div class="content">
            <h2>Hello ${name}!</h2>
            <p>Thank you for joining LocalGuide as a <strong>${role}</strong>.</p>
            
            ${role === 'guide' 
              ? `<p>You can now start creating tour listings and connecting with travelers from around the world. Share your local knowledge and earn money doing what you love!</p>`
              : `<p>You're all set to explore amazing tours with local guides. Discover authentic experiences and hidden gems in cities around the world!</p>`
            }
            
            <p>Here's what you can do next:</p>
            <ul>
              ${role === 'guide'
                ? `<li>Complete your profile with expertise and bio</li>
                   <li>Create your first tour listing</li>
                   <li>Set your availability and rates</li>`
                : `<li>Browse available tours in your destination</li>
                   <li>Book your first local experience</li>
                   <li>Connect with verified local guides</li>`
              }
            </ul>
            
            <a href="${process.env.FRONTEND_URL}" class="button">Get Started</a>
          </div>
          <div class="footer">
            <p>© 2025 LocalGuide Platform. All rights reserved.</p>
            <p>If you didn't create this account, please ignore this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    await this.sendEmail({ to: email, subject, html });
  }

  // Booking confirmation for tourist
  async sendBookingConfirmationToTourist(
    email: string,
    name: string,
    tourTitle: string,
    bookingDate: string,
    guideName: string
  ): Promise<void> {
    const subject = 'Booking Request Sent Successfully!';
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #10b981; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
          .button { display: inline-block; background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Booking Request Sent!</h1>
          </div>
          <div class="content">
            <h2>Hi ${name},</h2>
            <p>Your booking request has been successfully sent to the guide. You'll receive a notification once the guide responds.</p>
            
            <div class="booking-details">
              <h3>Booking Details</h3>
              <div class="detail-row">
                <strong>Tour:</strong>
                <span>${tourTitle}</span>
              </div>
              <div class="detail-row">
                <strong>Guide:</strong>
                <span>${guideName}</span>
              </div>
              <div class="detail-row">
                <strong>Date:</strong>
                <span>${new Date(bookingDate).toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</span>
              </div>
              <div class="detail-row">
                <strong>Status:</strong>
                <span style="color: #f59e0b;">Pending Approval</span>
              </div>
            </div>
            
            <p>The guide typically responds within 24 hours. You can track your booking status in your dashboard.</p>
            
            <a href="${process.env.FRONTEND_URL}/dashboard/tourist" class="button">View My Bookings</a>
          </div>
        </div>
      </body>
      </html>
    `;

    await this.sendEmail({ to: email, subject, html });
  }

  // New booking notification for guide
  async sendNewBookingNotificationToGuide(
    email: string,
    guideName: string,
    tourTitle: string,
    touristName: string,
    bookingDate: string,
    numberOfPeople: number,
    totalAmount: number
  ): Promise<void> {
    const subject = '🔔 New Booking Request Received!';
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #3b82f6; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
          .alert { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 New Booking Request!</h1>
          </div>
          <div class="content">
            <h2>Hi ${guideName},</h2>
            <p>Great news! You have a new booking request for your tour.</p>
            
            <div class="booking-details">
              <h3>Booking Details</h3>
              <div class="detail-row">
                <strong>Tour:</strong>
                <span>${tourTitle}</span>
              </div>
              <div class="detail-row">
                <strong>Tourist:</strong>
                <span>${touristName}</span>
              </div>
              <div class="detail-row">
                <strong>Date:</strong>
                <span>${new Date(bookingDate).toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</span>
              </div>
              <div class="detail-row">
                <strong>Number of People:</strong>
                <span>${numberOfPeople}</span>
              </div>
              <div class="detail-row">
                <strong>Total Amount:</strong>
                <span style="color: #10b981; font-weight: bold;">$${totalAmount}</span>
              </div>
            </div>
            
            <div class="alert">
              <strong>⏰ Action Required:</strong> Please review and respond to this booking request within 24 hours.
            </div>
            
            <a href="${process.env.FRONTEND_URL}/dashboard/guide" class="button">Review Booking</a>
          </div>
        </div>
      </body>
      </html>
    `;

    await this.sendEmail({ to: email, subject, html });
  }

  // Booking accepted notification for tourist
  async sendBookingAcceptedToTourist(
    email: string,
    touristName: string,
    tourTitle: string,
    guideName: string,
    bookingDate: string,
    bookingId: string
  ): Promise<void> {
    const subject = '🎉 Your Booking Has Been Accepted!';
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #10b981; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
          .success-box { background: #d1fae5; border: 2px solid #10b981; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Booking Confirmed!</h1>
          </div>
          <div class="content">
            <h2>Excellent news, ${touristName}!</h2>
            
            <div class="success-box">
              <h3 style="color: #10b981; margin: 0;">Your booking has been accepted by ${guideName}!</h3>
            </div>
            
            <p><strong>Tour:</strong> ${tourTitle}</p>
            <p><strong>Date:</strong> ${new Date(bookingDate).toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}</p>
            
            <p>Next steps:</p>
            <ul>
              <li>Complete your payment to finalize the booking</li>
              <li>Check your booking details and meeting point</li>
              <li>Contact your guide if you have any questions</li>
            </ul>
            
            <a href="${process.env.FRONTEND_URL}/bookings/${bookingId}" class="button">Complete Payment</a>
          </div>
        </div>
      </body>
      </html>
    `;

    await this.sendEmail({ to: email, subject, html });
  }

  // Payment successful notification
  async sendPaymentSuccessEmail(
    email: string,
    name: string,
    tourTitle: string,
    amount: number,
    transactionId: string
  ): Promise<void> {
    const subject = '💳 Payment Successful - Booking Confirmed!';
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #10b981; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .payment-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border: 2px solid #10b981; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>💳 Payment Successful!</h1>
          </div>
          <div class="content">
            <h2>Hi ${name},</h2>
            <p>Your payment has been processed successfully. Your booking is now confirmed!</p>
            
            <div class="payment-box">
              <h3>Payment Details</h3>
              <p><strong>Tour:</strong> ${tourTitle}</p>
              <p><strong>Amount Paid:</strong> $${amount}</p>
              <p><strong>Transaction ID:</strong> ${transactionId}</p>
              <p><strong>Status:</strong> <span style="color: #10b981;">Confirmed</span></p>
            </div>
            
            <p>We're excited for your upcoming tour! You'll receive a reminder email 24 hours before your tour date.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    await this.sendEmail({ to: email, subject, html });
  }

  // Review reminder email
  async sendReviewReminderEmail(
    email: string,
    name: string,
    tourTitle: string,
    guideName: string,
    bookingId: string
  ): Promise<void> {
    const subject = '⭐ How was your tour? Leave a review!';
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #f59e0b; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #f59e0b; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⭐ Share Your Experience!</h1>
          </div>
          <div class="content">
            <h2>Hi ${name},</h2>
            <p>We hope you had an amazing time on your tour: <strong>${tourTitle}</strong> with ${guideName}!</p>
            
            <p>Your feedback helps other travelers discover great experiences and helps guides improve their services.</p>
            
            <p>Please take a moment to:</p>
            <ul>
              <li>Rate your experience (1-5 stars)</li>
              <li>Share what you loved about the tour</li>
              <li>Tell us about your guide</li>
            </ul>
            
            <a href="${process.env.FRONTEND_URL}/bookings/${bookingId}/review" class="button">Write a Review</a>
          </div>
        </div>
      </body>
      </html>
    `;

    await this.sendEmail({ to: email, subject, html });
  }

  // Booking cancellation notification
  async sendBookingCancellationEmail(
    email: string,
    name: string,
    tourTitle: string,
    bookingDate: string,
    cancelledBy: string
  ): Promise<void> {
    const subject = 'Booking Cancelled';
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #ef4444; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>❌ Booking Cancelled</h1>
          </div>
          <div class="content">
            <h2>Hi ${name},</h2>
            <p>Your booking for <strong>${tourTitle}</strong> scheduled for ${new Date(bookingDate).toLocaleDateString()} has been cancelled by ${cancelledBy}.</p>
            
            <p>If you have any questions, please don't hesitate to contact our support team.</p>
            
            <p>We hope to see you on another tour soon!</p>
          </div>
        </div>
      </body>
      </html>
    `;

    await this.sendEmail({ to: email, subject, html });
  }
}

export const emailService = new EmailService();