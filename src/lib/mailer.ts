import nodemailer from "nodemailer";

function validateEmailConfig() {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error(
      "Email configuration is missing. Please check EMAIL_USER and EMAIL_PASS in your environment variables.",
    );
  }
}

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

function escapeHtml(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getAppUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(
    /\/+$/,
    "",
  );
}

export interface PaymentMethodSummary {
  id: string;
  name: string;
  type: string;
  instruction: string;
  accountNumber?: string | null;
  accountName?: string | null;
}

export interface PaymentEmailData {
  orderId: string;
  customerName: string;
  customerEmail: string;
  eventTitle: string;
  eventShowDate?: Date | string | null;
  ticketCategory: string;
  ticketQuantity: number;
  totalAmount: number;
  paymentMethod: string;
  paymentDetails?: PaymentMethodSummary | null;
}

function renderEmailShell({
  title,
  badgeText,
  badgeBg,
  badgeColor,
  subtitle,
  bodyHtml,
}: {
  title: string;
  badgeText: string;
  badgeBg: string;
  badgeColor: string;
  subtitle: string;
  bodyHtml: string;
}): string {
  return `
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${escapeHtml(title)}</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #eef0f4; color: #111827;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #eef0f4; padding: 36px 16px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
              <tr>
                <td style="background-color: #111827; padding: 32px 30px; text-align: left; border-bottom: 4px solid #f97316;">
                  <span style="display: inline-block; background-color: ${badgeBg}; color: ${badgeColor}; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; padding: 6px 12px; border-radius: 999px; margin-bottom: 14px;">
                    ${escapeHtml(badgeText)}
                  </span>
                  <h1 style="color: #ffffff; margin: 0 0 8px 0; font-size: 24px; font-weight: 700; line-height: 1.3;">
                    ${escapeHtml(title)}
                  </h1>
                  <p style="color: #d4d4d8; margin: 0; font-size: 14px; line-height: 1.5;">
                    ${escapeHtml(subtitle)}
                  </p>
                </td>
              </tr>
              <tr>
                <td style="padding: 32px 30px;">
                  ${bodyHtml}
                </td>
              </tr>
              <tr>
                <td style="background-color: #f8fafc; padding: 20px 30px; text-align: center; border-top: 1px solid #e2e8f0;">
                  <p style="color: #475569; margin: 0 0 6px 0; font-size: 12px; font-weight: 600;">
                    LTC Indonesia - Platform E-Ticketing Resmi
                  </p>
                  <p style="color: #64748b; margin: 0; font-size: 11px;">
                    Email ini dikirim otomatis oleh sistem. Mohon tidak membalas langsung ke alamat ini.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
}

function buildDynamicPaymentInstructionHtml(orderData: PaymentEmailData): string {
  const details = orderData.paymentDetails;
  if (!details) {
    return `
      <div style="background-color: #fff7ed; border: 1px solid #fed7aa; padding: 16px; margin: 16px 0 24px 0; border-radius: 12px;">
        <p style="margin: 0 0 6px 0; color: #9a3412; font-size: 14px; font-weight: 700;">
          Metode: ${escapeHtml(orderData.paymentMethod.toUpperCase())}
        </p>
        <p style="margin: 0; color: #7c2d12; font-size: 13px; line-height: 1.5;">
          Silakan buka halaman pembayaran untuk melihat rincian rekening atau kode QRIS yang aktif.
        </p>
      </div>
    `;
  }

  const accountInfo =
    details.type === "bank_transfer" || details.type === "e_wallet"
      ? `
        <p style="margin: 10px 0 0 0; color: #111827; font-size: 14px; line-height: 1.6;">
          ${details.accountNumber ? `<strong>Nomor Rekening / Akun:</strong> ${escapeHtml(details.accountNumber)}<br>` : ""}
          ${details.accountName ? `<strong>Atas Nama:</strong> ${escapeHtml(details.accountName)}` : ""}
        </p>
      `
      : `
        <p style="margin: 10px 0 0 0; color: #7c2d12; font-size: 13px; line-height: 1.5;">
          Klik tombol di bawah untuk memindai kode QRIS resmi pada halaman pembayaran.
        </p>
      `;

  return `
    <div style="background-color: #fff7ed; border: 1px solid #fed7aa; padding: 16px; margin: 16px 0 24px 0; border-radius: 12px;">
      <p style="margin: 0 0 6px 0; color: #9a3412; font-size: 15px; font-weight: 700;">
        ${escapeHtml(details.name)}
      </p>
      <p style="margin: 0; color: #7c2d12; font-size: 13px; line-height: 1.5;">
        ${escapeHtml(details.instruction)}
      </p>
      ${accountInfo}
    </div>
  `;
}

/**
 * Send payment instruction email to customer after checkout
 */
export async function sendPaymentEmail(orderData: PaymentEmailData) {
  try {
    validateEmailConfig();

    const {
      orderId,
      customerName,
      customerEmail,
      eventTitle,
      ticketCategory,
      ticketQuantity,
      totalAmount,
    } = orderData;

    const appUrl = getAppUrl();
    const paymentUrl = `${appUrl}/payment/${encodeURIComponent(orderId)}`;
    const dashboardUrl = `${appUrl}/dashboard`;

    const deadline = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const deadlineStr = deadline.toLocaleString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    });

    const bodyHtml = `
      <h2 style="color: #111827; margin: 0 0 12px 0; font-size: 19px;">Halo, ${escapeHtml(customerName)}</h2>
      <p style="color: #52525b; margin: 0 0 20px 0; line-height: 1.6; font-size: 14px;">
        Pesanan tiket Anda telah kami catat. Selesaikan pembayaran dan unggah bukti transfer sebelum batas waktu 24 jam agar kuota kursi tetap aman.
      </p>

      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px 20px; margin-bottom: 20px;">
        <p style="color: #64748b; margin: 0 0 4px 0; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em;">
          Batas Waktu Pembayaran
        </p>
        <p style="color: #ea580c; margin: 0; font-size: 15px; font-weight: 700;">
          ${escapeHtml(deadlineStr)} WIB
        </p>
      </div>

      <div style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin-bottom: 22px;">
        <h3 style="color: #111827; margin: 0 0 12px 0; font-size: 15px; font-weight: 700; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px;">
          Ringkasan Pesanan
        </h3>
        <table width="100%" cellpadding="6" cellspacing="0">
          <tr>
            <td style="color: #52525b; font-size: 13px;">ID Pesanan</td>
            <td style="color: #111827; font-size: 13px; font-weight: 700; text-align: right; font-family: monospace;">${escapeHtml(orderId)}</td>
          </tr>
          <tr>
            <td style="color: #52525b; font-size: 13px;">Pertunjukan</td>
            <td style="color: #111827; font-size: 13px; font-weight: 600; text-align: right;">${escapeHtml(eventTitle)}</td>
          </tr>
          <tr>
            <td style="color: #52525b; font-size: 13px;">Kategori &amp; Jumlah</td>
            <td style="color: #111827; font-size: 13px; font-weight: 600; text-align: right;">${escapeHtml(ticketCategory)} (${ticketQuantity} tiket)</td>
          </tr>
          <tr>
            <td style="color: #111827; font-size: 15px; font-weight: 700; padding-top: 12px; border-top: 1px solid #e2e8f0;">Total Pembayaran</td>
            <td style="color: #ea580c; font-size: 18px; font-weight: 800; text-align: right; padding-top: 12px; border-top: 1px solid #e2e8f0;">Rp ${totalAmount.toLocaleString("id-ID")}</td>
          </tr>
        </table>
      </div>

      <h3 style="color: #111827; margin: 0 0 8px 0; font-size: 15px; font-weight: 700;">Instruksi Pembayaran</h3>
      ${buildDynamicPaymentInstructionHtml(orderData)}

      <div style="text-align: center; margin: 28px 0;">
        <a href="${paymentUrl}" style="display: inline-block; background-color: #f97316; color: #ffffff; text-decoration: none; padding: 14px 28px; border-radius: 10px; font-weight: 700; font-size: 14px;">
          Bayar &amp; Unggah Bukti Transfer
        </a>
        <div style="margin-top: 12px;">
          <a href="${dashboardUrl}" style="color: #111827; font-size: 13px; font-weight: 600; text-decoration: underline;">
            Pantau status pesanan di Dashboard Penonton
          </a>
        </div>
      </div>

      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 14px 16px; border-radius: 10px;">
        <p style="margin: 0; color: #3f3f46; font-size: 13px; line-height: 1.6;">
          <strong>Catatan:</strong> Setelah bukti diunggah, tim LTC Indonesia akan memverifikasi pembayaran Anda. E-Tiket QR otomatis tersedia di Dashboard Penonton setelah diverifikasi.
        </p>
      </div>
    `;

    const htmlContent = renderEmailShell({
      title: "Menunggu Pembayaran",
      badgeText: "Pesanan Dibuat",
      badgeBg: "#f97316",
      badgeColor: "#ffffff",
      subtitle: `ID Pesanan ${orderId}`,
      bodyHtml,
    });

    const info = await transporter.sendMail({
      from: {
        name: "LTC Indonesia",
        address: process.env.EMAIL_USER!,
      },
      to: customerEmail,
      subject: `Menunggu Pembayaran - Tiket LTC Indonesia [${orderId}]`,
      html: htmlContent,
    });

    return {
      success: true,
      messageId: info.messageId,
    };
  } catch (error) {
    console.error("Error sending payment email:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to send payment email",
    };
  }
}

/**
 * Send e-ticket email to customer after payment verification
 */
export async function sendETicketEmail(orderData: PaymentEmailData) {
  try {
    validateEmailConfig();

    const {
      orderId,
      customerName,
      customerEmail,
      eventTitle,
      eventShowDate,
      ticketCategory,
      ticketQuantity,
      totalAmount,
    } = orderData;

    const displayEventTitle = eventTitle || "Pertunjukan LTC Indonesia";
    const appUrl = getAppUrl();
    const eTicketUrl = `${appUrl}/e-tiket/${encodeURIComponent(orderId)}`;
    const dashboardUrl = `${appUrl}/dashboard`;

    const showDateLabel = eventShowDate
      ? new Date(eventShowDate).toLocaleString("id-ID", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "Asia/Jakarta",
        }) + " WIB"
      : null;

    const qrBlocks = Array.from(
      { length: ticketQuantity },
      (_, index) => `
        <div style="display: inline-block; margin: 8px; text-align: center; vertical-align: top;">
          <div style="background-color: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 10px;">
            <img
              src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(orderId + "-" + (index + 1))}"
              alt="QR Code Tiket ${index + 1}"
              width="160"
              height="160"
              style="display: block; border-radius: 6px;"
            />
          </div>
          <p style="color: #111827; font-size: 12px; font-weight: 700; margin: 8px 0 0 0;">Tiket ${index + 1}</p>
          <p style="color: #64748b; font-size: 11px; font-family: monospace; margin: 2px 0 0 0;">${escapeHtml(orderId)}-${index + 1}</p>
        </div>
      `,
    ).join("");

    const bodyHtml = `
      <h2 style="color: #111827; margin: 0 0 12px 0; font-size: 19px;">Halo, ${escapeHtml(customerName)}</h2>
      <p style="color: #52525b; margin: 0 0 22px 0; line-height: 1.6; font-size: 14px;">
        Pembayaran Anda telah diverifikasi. Berikut E-Tiket resmi Anda untuk pertunjukan <strong>${escapeHtml(displayEventTitle)}</strong>.
      </p>

      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
        <h3 style="color: #111827; margin: 0 0 12px 0; font-size: 15px; font-weight: 700; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px;">
          Detail E-Tiket
        </h3>
        <table width="100%" cellpadding="6" cellspacing="0">
          <tr>
            <td style="color: #52525b; font-size: 13px;">ID Pesanan</td>
            <td style="color: #111827; font-size: 13px; font-weight: 700; text-align: right; font-family: monospace;">${escapeHtml(orderId)}</td>
          </tr>
          <tr>
            <td style="color: #52525b; font-size: 13px;">Pertunjukan</td>
            <td style="color: #111827; font-size: 13px; font-weight: 600; text-align: right;">${escapeHtml(displayEventTitle)}</td>
          </tr>
          ${
            showDateLabel
              ? `<tr>
                  <td style="color: #52525b; font-size: 13px;">Jadwal Tampil</td>
                  <td style="color: #111827; font-size: 13px; font-weight: 600; text-align: right;">${escapeHtml(showDateLabel)}</td>
                </tr>`
              : ""
          }
          <tr>
            <td style="color: #52525b; font-size: 13px;">Kategori &amp; Jumlah</td>
            <td style="color: #111827; font-size: 13px; font-weight: 600; text-align: right;">${escapeHtml(ticketCategory)} (${ticketQuantity}x)</td>
          </tr>
          <tr>
            <td style="color: #111827; font-size: 14px; font-weight: 700; padding-top: 10px; border-top: 1px solid #e2e8f0;">Total Dibayar</td>
            <td style="color: #ea580c; font-size: 16px; font-weight: 800; text-align: right; padding-top: 10px; border-top: 1px solid #e2e8f0;">Rp ${totalAmount.toLocaleString("id-ID")}</td>
          </tr>
        </table>
      </div>

      <div style="text-align: center; margin: 24px 0;">
        <a href="${eTicketUrl}" style="display: inline-block; background-color: #f97316; color: #ffffff; text-decoration: none; padding: 14px 28px; border-radius: 10px; font-weight: 700; font-size: 14px;">
          Buka Halaman E-Tiket QR
        </a>
        <div style="margin-top: 12px;">
          <a href="${dashboardUrl}" style="color: #111827; font-size: 13px; font-weight: 600; text-decoration: underline;">
            Kelola tiket di Dashboard Penonton
          </a>
        </div>
      </div>

      <div style="text-align: center; margin: 24px 0; padding: 20px; background-color: #f8fafc; border-radius: 12px; border: 1px dashed #cbd5e1;">
        <p style="color: #111827; font-size: 14px; font-weight: 700; margin: 0 0 4px 0;">QR Code Masuk Teater</p>
        <p style="color: #52525b; font-size: 12px; margin: 0 0 16px 0;">Setiap QR hanya berlaku untuk 1 kali pemindaian di pintu masuk.</p>
        ${qrBlocks}
      </div>

      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 14px 16px; border-radius: 10px;">
        <p style="margin: 0; color: #3f3f46; font-size: 13px; line-height: 1.6;">
          <strong>Petunjuk Kehadiran:</strong> Tunjukkan E-Tiket dari Dashboard Penonton atau email ini kepada petugas gate paling lambat 30 menit sebelum pertunjukan dimulai.
        </p>
      </div>
    `;

    const htmlContent = renderEmailShell({
      title: "Pembayaran Terverifikasi",
      badgeText: "E-Tiket Aktif",
      badgeBg: "#16a34a",
      badgeColor: "#ffffff",
      subtitle: `${displayEventTitle} (${ticketQuantity} Tiket)`,
      bodyHtml,
    });

    const info = await transporter.sendMail({
      from: {
        name: "LTC Indonesia",
        address: process.env.EMAIL_USER!,
      },
      to: customerEmail,
      subject: `Pembayaran Diverifikasi - E-Tiket ${displayEventTitle} [${orderId}]`,
      html: htmlContent,
    });

    return {
      success: true,
      messageId: info.messageId,
    };
  } catch (error) {
    console.error("Error sending e-ticket email:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to send e-ticket email",
    };
  }
}

export async function sendStatusUpdateEmail(
  orderData: PaymentEmailData,
  status: "cancelled" | "rejected",
) {
  try {
    validateEmailConfig();

    const { orderId, customerName, customerEmail, eventTitle } = orderData;
    const displayEventTitle = eventTitle || "Pertunjukan LTC Indonesia";
    const appUrl = getAppUrl();
    const tiketUrl = `${appUrl}/tiket`;

    const isCancelled = status === "cancelled";
    const title = isCancelled ? "Pesanan Dibatalkan" : "Pembayaran Ditolak";
    const badgeText = isCancelled ? "Dibatalkan" : "Perlu Pesanan Ulang";
    const badgeBg = isCancelled ? "#dc2626" : "#d97706";
    const subject = `${title} - Tiket ${displayEventTitle} [${orderId}]`;
    const message = isCancelled
      ? `Pesanan tiket Anda untuk pertunjukan <strong>${escapeHtml(displayEventTitle)}</strong> telah dibatalkan karena batas waktu pembayaran berakhir atau pembatalan manual.`
      : `Pembayaran Anda untuk pertunjukan <strong>${escapeHtml(displayEventTitle)}</strong> belum dapat kami verifikasi (misalnya bukti transfer tidak terbaca atau nominal tidak sesuai). Kuota kursi telah dikembalikan sehingga Anda perlu membuat pesanan baru bila ingin melanjutkan pembelian.`;

    const bodyHtml = `
      <h2 style="color: #111827; margin: 0 0 12px 0; font-size: 19px;">Halo, ${escapeHtml(customerName)}</h2>
      <p style="color: #52525b; margin: 0 0 22px 0; line-height: 1.6; font-size: 14px;">
        ${message}
      </p>

      <div style="text-align: center; margin: 24px 0;">
        <a href="${tiketUrl}" style="display: inline-block; background-color: #111827; color: #ffffff; text-decoration: none; padding: 13px 26px; border-radius: 10px; font-weight: 700; font-size: 14px;">
          Lihat Jadwal Pertunjukan
        </a>
      </div>

      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 14px 16px; border-radius: 10px;">
        <p style="margin: 0; color: #3f3f46; font-size: 13px; line-height: 1.6;">
          <strong>Butuh Bantuan?</strong> Jika dana sudah terlanjur ditransfer, hubungi tim layanan pelanggan LTC Indonesia dengan menyertakan ID Pesanan <span style="font-family: monospace;">${escapeHtml(orderId)}</span>.
        </p>
      </div>
    `;

    const htmlContent = renderEmailShell({
      title,
      badgeText,
      badgeBg,
      badgeColor: "#ffffff",
      subtitle: `ID Pesanan ${orderId}`,
      bodyHtml,
    });

    const info = await transporter.sendMail({
      from: {
        name: "LTC Indonesia",
        address: process.env.EMAIL_USER!,
      },
      to: customerEmail,
      subject,
      html: htmlContent,
    });

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Error sending status email:", error);
    return { success: false, error: "Failed to send status email" };
  }
}

export async function sendPasswordResetEmail(input: {
  email: string;
  name: string;
  resetUrl: string;
  expiresInMinutes: number;
}) {
  try {
    validateEmailConfig();

    const safeResetUrl = escapeHtml(input.resetUrl);
    const bodyHtml = `
      <h2 style="color: #111827; margin: 0 0 12px 0; font-size: 19px;">Halo, ${escapeHtml(input.name)}</h2>
      <p style="color: #52525b; margin: 0 0 20px 0; line-height: 1.6; font-size: 14px;">
        Kami menerima permintaan untuk mengatur ulang kata sandi akun LTC Indonesia Anda. Klik tombol di bawah ini untuk membuat kata sandi baru.
      </p>

      <div style="text-align: center; margin: 28px 0;">
        <a href="${safeResetUrl}" style="display: inline-block; background-color: #f97316; color: #ffffff; text-decoration: none; padding: 14px 30px; border-radius: 10px; font-weight: 700; font-size: 14px;">
          Atur Ulang Kata Sandi
        </a>
      </div>

      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 14px 16px; border-radius: 10px; margin-bottom: 16px;">
        <p style="margin: 0; color: #3f3f46; font-size: 13px; line-height: 1.6;">
          Tautan ini hanya berlaku selama <strong>${input.expiresInMinutes} menit</strong> dan hanya dapat digunakan satu kali. Jika Anda tidak merasa meminta pengaturan ulang kata sandi, abaikan email ini.
        </p>
      </div>

      <p style="color: #64748b; margin: 0; font-size: 12px; line-height: 1.5; word-break: break-all;">
        Jika tombol tidak berfungsi, salin tautan berikut ke browser Anda:<br>
        ${safeResetUrl}
      </p>
    `;

    const htmlContent = renderEmailShell({
      title: "Atur Ulang Kata Sandi",
      badgeText: "Keamanan Akun",
      badgeBg: "#f97316",
      badgeColor: "#ffffff",
      subtitle: "Permintaan reset kata sandi akun LTC Indonesia",
      bodyHtml,
    });

    const info = await transporter.sendMail({
      from: {
        name: "LTC Indonesia",
        address: process.env.EMAIL_USER!,
      },
      to: input.email,
      subject: "Atur Ulang Kata Sandi Akun LTC Indonesia",
      html: htmlContent,
    });

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Error sending password reset email:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to send password reset email",
    };
  }
}
