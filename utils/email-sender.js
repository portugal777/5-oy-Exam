const nodemailer = require("nodemailer");
const CustomErrorHandler = require("./custom-error-handler");

const sendMessage = async (email, code) => {
  try {
    // If no real credentials, use Ethereal for testing
    let testAccount = await nodemailer.createTestAccount();

    const transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });

    const info = await transporter.sendMail({
      from: '"Car Showcase Test" <test@ethereal.email>',
      to: email,
      subject: "Verification Code",
      text: `Your code is: ${code}`,
      html: `<h1><b>${code}</b></h1><br><h3><b>you have 5 minutes to verify</b></h3>`,
    });

    console.log("---------------------------------------");
    console.log("TEST EMAIL SENT!");
    console.log("View it here:", nodemailer.getTestMessageUrl(info));
    console.log("---------------------------------------");

    return info;
  } catch (error) {
    throw CustomErrorHandler.BadRequest(error.message);
  }
};

module.exports = sendMessage;