const nodemailer = require("nodemailer");

let transporter = null;
let smtpConfigured = false;
let verifiedOnce = false;

function getTransporter() {
    if (transporter) return transporter;

    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

    if (SMTP_HOST && SMTP_PORT && SMTP_USER && SMTP_PASS) {
        transporter = nodemailer.createTransport({
            host: SMTP_HOST,
            port: Number(SMTP_PORT),
            secure: Number(SMTP_PORT) === 465,
            auth: {
                user: SMTP_USER,
                pass: SMTP_PASS
            }
        });
        smtpConfigured = true;

        console.log("📧 SMTP configured:", {
            host: SMTP_HOST,
            port: SMTP_PORT,
            user: SMTP_USER,
            passLength: String(SMTP_PASS).length,
            from: process.env.SMTP_FROM || SMTP_USER
        });
    } else {
        transporter = nodemailer.createTransport({ jsonTransport: true });
        smtpConfigured = false;
        console.log(
            "📧 SMTP not configured — OTPs will be printed in the server console."
        );
    }
    return transporter;
}

async function verifySmtpOnce() {
    if (verifiedOnce || !smtpConfigured) return;
    verifiedOnce = true;
    try {
        await getTransporter().verify();
        console.log("✅ SMTP connection verified successfully.");
    } catch (err) {
        console.error("❌ SMTP verify failed:", err.message);
        console.error(
            "   → The OTP will still print in the console as a fallback."
        );
    }
}

async function sendOtpEmail({ to, name, otp, expiryMinutes = 10 }) {
    const from =
        process.env.SMTP_FROM ||
        process.env.SMTP_USER ||
        "no-reply@modernschool.local";

    const subject = "Your Password Reset OTP - Modern School";

    const html = `
    <div style="font-family:'Segoe UI',Arial,sans-serif;background:#f4f7fb;padding:32px 16px;">
      <div style="max-width:520px;margin:0 auto;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 4px 20px rgba(15,41,66,0.08);">
        <div style="background:linear-gradient(135deg,#0e2740,#235a8c);padding:24px 28px;color:#fff;">
          <h2 style="margin:0;font-size:19px;">Modern School Information System</h2>
          <p style="margin:6px 0 0;font-size:13px;opacity:.8;">Password Reset Verification</p>
        </div>
        <div style="padding:28px;">
          <p style="margin:0 0 12px;font-size:14px;color:#1e2a3a;">Hello <strong>${name || "there"}</strong>,</p>
          <p style="margin:0 0 18px;font-size:14px;color:#4b5a6d;line-height:1.55;">
            We received a request to reset your password. Use the One-Time Password (OTP) below to continue:
          </p>
          <div style="text-align:center;margin:22px 0;">
            <span style="display:inline-block;background:#eef4fa;color:#0e2740;font-size:32px;font-weight:800;letter-spacing:8px;padding:14px 26px;border-radius:12px;border:1px dashed #b8cbe0;">
              ${otp}
            </span>
          </div>
          <p style="margin:0 0 8px;font-size:13px;color:#5f7085;">
            This code is valid for <strong>${expiryMinutes} minutes</strong> and can only be used once.
          </p>
          <p style="margin:0;font-size:12.5px;color:#8a99ad;">
            If you did not request a password reset, you can safely ignore this email.
          </p>
        </div>
      </div>
    </div>`;

    const t = getTransporter();
    await verifySmtpOnce();

    let info = null;
    let sendFailed = false;

    try {
        info = await t.sendMail({
            from,
            to,
            subject,
            html,
            text: `Your password reset OTP is ${otp}. Valid for ${expiryMinutes} minutes.`
        });
    } catch (err) {
        sendFailed = true;
        console.error("❌ sendOtpEmail SMTP error:", err.message);
        if (err.response) {
            console.error("   SMTP response:", err.response);
        }
    }

    // Always print the OTP to the console when SMTP is not configured
    // OR when SMTP send failed — so testing is never blocked.
    if (!smtpConfigured || sendFailed) {
        console.log("\n════════════════════════════════════════════════");
        console.log("📧 [DEV MAIL] Password Reset OTP");
        console.log("   To   :", to);
        console.log("   Name :", name || "-");
        console.log("   OTP  :", otp);
        if (sendFailed) {
            console.log("   ⚠️  SMTP send failed — this OTP is printed as fallback.");
        }
        console.log("════════════════════════════════════════════════\n");
    }

    return info;
}

module.exports = { sendOtpEmail, isSmtpConfigured: () => smtpConfigured };