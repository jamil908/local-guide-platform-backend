const layout = (title: string, body: string) => `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden">
    <div style="background:#2563eb;color:#fff;padding:20px;text-align:center">
      <h1 style="margin:0">🗺️ LocalGuide</h1>
    </div>
    <div style="padding:24px">
      <h2 style="color:#111827">${title}</h2>
      ${body}
    </div>
    <div style="background:#f9fafb;padding:12px;text-align:center;color:#6b7280;font-size:12px">
      © LocalGuide Platform
    </div>
  </div>
`;

export const welcomeEmail = (name: string, role: string) =>
  layout(
    `Welcome, ${name}!`,
    `<p>Your <b>${role}</b> account has been created successfully.</p>
     <p>Start exploring authentic local experiences today.</p>`
  );

export const bookingRequestEmail = (
  guideName: string,
  touristName: string,
  tourTitle: string,
  date: string,
  people: number
) =>
  layout(
    'New Booking Request',
    `<p>Hi ${guideName},</p>
     <p><b>${touristName}</b> has requested to book your tour:</p>
     <ul>
       <li>Tour: <b>${tourTitle}</b></li>
       <li>Date: ${date}</li>
       <li>People: ${people}</li>
     </ul>
     <p>Please login to your dashboard to accept or decline.</p>`
  );

export const bookingStatusEmail = (
  touristName: string,
  tourTitle: string,
  status: string
) =>
  layout(
    `Booking ${status}`,
    `<p>Hi ${touristName},</p>
     <p>Your booking for <b>${tourTitle}</b> is now <b>${status}</b>.</p>`
  );

export const paymentSuccessEmail = (
  touristName: string,
  tourTitle: string,
  amount: number,
  transactionId: string
) =>
  layout(
    'Payment Successful ✅',
    `<p>Hi ${touristName},</p>
     <p>We received your payment for <b>${tourTitle}</b>.</p>
     <ul>
       <li>Amount: <b>${amount}</b></li>
       <li>Transaction ID: ${transactionId}</li>
     </ul>`
  );