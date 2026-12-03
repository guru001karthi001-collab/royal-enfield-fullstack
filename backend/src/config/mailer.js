import nodemailer from "nodemailer";

export async function sendBookingStatusEmail(booking) {
  let transporter;

  try {
    const {
      SMTP_HOST,
      SMTP_PORT,
      SMTP_USER,
      SMTP_PASS,
    } = process.env;

    if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
      throw new Error("SMTP configuration is missing");
    }

    const customerEmail = booking.user?.email?.trim();

    if (!customerEmail) {
      throw new Error("Customer email address not found");
    }

    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: Number(SMTP_PORT) === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS.replace(/\s/g, ""),
      },
    });

    await transporter.verify();

    const bikeName =
      booking.bike?.name || "Royal Enfield Motorcycle";

    const customerName =
      booking.user?.name || booking.fullName || "Customer";

    const statusMessages = {
      Pending: {
        subject: "Royal Enfield Test Ride Booking - Pending",
        message:
          "Your test ride booking has been received and is currently pending confirmation.",
      },

      Confirmed: {
        subject: "Your Royal Enfield Test Ride is Confirmed!",
        message:
          "Good news! Your test ride booking has been confirmed.",
      },

      Completed: {
        subject: "Your Royal Enfield Test Ride is Completed!",
        message:
          "Your test ride has been completed. Thank you for choosing us!",
      },

      Cancelled: {
        subject: "Your Royal Enfield Booking is Cancelled",
        message:
          "Your test ride booking has been cancelled. Please contact our showroom if you have any questions.",
      },
    };

    const emailContent = statusMessages[booking.status];

    if (!emailContent) {
      throw new Error("Invalid booking status");
    }

    const preferredDate = new Date(
      booking.preferredDate
    ).toLocaleDateString("en-IN");

    const info = await transporter.sendMail({
      from: `"Royal Enfield Showroom" <${SMTP_USER}>`,
      to: customerEmail,
      subject: emailContent.subject,

      text: `
Hello ${customerName},

${emailContent.message}

Motorcycle: ${bikeName}

Preferred Date: ${preferredDate}

Booking Status: ${booking.status}

Thank you for choosing Royal Enfield Showroom!
      `,

      html: `
        <div style="font-family: Arial, sans-serif; padding: 25px; background: #f5f5f5;">
          <div style="max-width: 550px; margin: auto; background: white; padding: 30px; border-radius: 12px;">

            <h2 style="color: #b91c1c;">
              Royal Enfield Showroom
            </h2>

            <h3>Hello ${customerName},</h3>

            <p>${emailContent.message}</p>

            <div style="background: #f5f5f5; padding: 15px; border-radius: 8px;">

              <p><strong>Motorcycle:</strong> ${bikeName}</p>

              <p>
                <strong>Preferred Date:</strong>
                ${preferredDate}
              </p>

              <p>
                <strong>Booking Status:</strong>
                ${booking.status}
              </p>

            </div>

            <p>Thank you for choosing Royal Enfield Showroom!</p>

          </div>
        </div>
      `,
    });


    if (!info.accepted || info.accepted.length === 0) {
      throw new Error("SMTP did not accept the customer email");
    }

    return info;

  } catch (error) {
    console.error("MAILER ERROR:", error.message);

    if (error.response) {
      console.error("SMTP Error Response:", error.response);
    }

    throw error;
  }
}