const nodemailer = require("nodemailer");

const sendEmail = async (email, token) => {

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL,
      pass: process.env.EMAIL_PASS
    }
  });

  const link = `http://localhost:5000/api/auth/verify/${token}`;

  await transporter.sendMail({
    from: process.env.EMAIL,
    to: email,
    subject: "Email Verification",
    html: `<h2>Verify your account</h2>
           <a href="${link}">Verify Email</a>`
  });

};

module.exports = sendEmail;