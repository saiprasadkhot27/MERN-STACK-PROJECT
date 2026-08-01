const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'ultratrein@gmail.com',
    pass: process.env.EMAIL_PASS || 'your-app-password'
  }
});

// Send booking confirmation email
const sendBookingConfirmation = async (bookingDetails) => {
  try {
    const { email, bookingId, type, amount, date } = bookingDetails;
    
    const mailOptions = {
      from: 'UltraTrein <ultratrein@gmail.com>',
      to: email,
      subject: `✅ ${type.toUpperCase()} Booking Confirmed - ${bookingId}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #9333ea, #ec4899); padding: 30px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 32px;">UltraTrein</h1>
            <p style="margin: 10px 0 0 0; font-size: 18px;">Booking Confirmation</p>
          </div>
          
          <div style="padding: 30px; background: #f9fafb;">
            <h2 style="color: #1f2937;">Booking Confirmed! 🎉</h2>
            <p style="color: #6b7280;">Your ${type} booking has been confirmed successfully.</p>
            
            <div style="background: white; padding: 20px; border-radius: 10px; margin: 20px 0;">
              <p><strong>Booking ID:</strong> ${bookingId}</p>
              <p><strong>Type:</strong> ${type.toUpperCase()}</p>
              <p><strong>Amount Paid:</strong> ₹${amount}</p>
              <p><strong>Date:</strong> ${date}</p>
              <p><strong>Status:</strong> <span style="color: #10b981; font-weight: bold;">CONFIRMED</span></p>
            </div>
            
            <p style="color: #6b7280; font-size: 14px;">You can download your ticket from the UltraTrein app.</p>
            <p style="color: #6b7280; font-size: 14px;">Thank you for choosing UltraTrein!</p>
          </div>
          
          <div style="background: #1f2937; padding: 20px; text-align: center; color: white;">
            <p style="margin: 0; font-size: 12px;">© 2024 UltraTrein. All rights reserved.</p>
          </div>
        </div>
      `
    };
    
    await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent to ${email}`);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};

// Send SMS (using Fast2SMS or similar service)
const sendSMS = async (phone, message) => {
  try {
    // TODO: Integrate with Fast2SMS, MSG91, or Twilio
    // For now, log the SMS
    console.log(`📱 SMS to ${phone}: ${message}`);
    return true;
  } catch (error) {
    console.error('Error sending SMS:', error);
    return false;
  }
};

// Send booking SMS
const sendBookingSMS = async (phone, bookingDetails) => {
  const { bookingId, type, amount } = bookingDetails;
  const message = `UltraTrein: Your ${type} booking ${bookingId} confirmed! Amount: Rs.${amount}. Download ticket from app.`;
  return await sendSMS(phone, message);
};

module.exports = {
  sendBookingConfirmation,
  sendBookingSMS,
  sendSMS
};
