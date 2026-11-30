import nodemailer from "nodemailer";

export async function sendBookingStatusEmail(booking) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    throw new Error("SMTP configuration is missing in .env");
  }

  const customerEmail = booking.user?.email;

  if (!customerEmail) {
    throw new Error("Customer email address not found");
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: Number(SMTP_PORT) === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  const bikeName = booking.bike?.name || "Royal Enfield Motorcycle";

  const statusMessages = {
    Confirmed: {
      subject: "Your Royal Enfield Test Ride is Confirmed!",
      message: "Your test ride booking has been confirmed.",
    },

    Completed: {
      subject: "Your Royal Enfield Test Ride is Completed!",
      message:
        "Your test ride has been marked as completed. Thank you for choosing us!",
    },

    Cancelled: {
      subject: "Your Royal Enfield Booking is Cancelled",
      message:
        "Your test ride booking has been cancelled. Please contact our showroom if you have any questions.",
    },
  };

  const emailContent = statusMessages[booking.status];

  if (!emailContent) {
    return null;
  }


  const info = await transporter.sendMail({
    from: `"Royal Enfield Showroom" <${SMTP_USER}>`,
    to: customerEmail,
    subject: emailContent.subject,

    text: `
Hello ${booking.fullName},

${emailContent.message}

Motorcycle: ${bikeName}
Preferred Date: ${new Date(booking.preferredDate).toLocaleDateString("en-IN")}
Booking Status: ${booking.status}

Thank you for choosing Royal Enfield Showroom!
    `,

    html: `
      <div style="font-family: Arial, sans-serif; padding: 25px; background: #f5f5f5;">
        <div style="max-width: 550px; margin: auto; background: white; padding: 30px; border-radius: 12px;">

          <h2 style="color: #b91c1c;">
            Royal Enfield Showroom
          </h2>

          <h3>Hello ${booking.fullName},</h3>

          <p>${emailContent.message}</p>

          <div style="background: #f5f5f5; padding: 15px; border-radius: 8px;">
            <p><strong>Motorcycle:</strong> ${bikeName}</p>
            <p><strong>Preferred Date:</strong> ${new Date(booking.preferredDate).toLocaleDateString("en-IN")}</p>
            <p><strong>Booking Status:</strong> ${booking.status}</p>
          </div>

          <p>Thank you for choosing Royal Enfield Showroom!</p>

        </div>
      </div>
    `,
  });

  return info;
}