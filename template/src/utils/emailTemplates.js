export const resetPasswordEmailTemplate = (resetUrl) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: Arial, sans-serif;
      background-color: #f4f4f4;
      margin: 0;
      padding: 0;
    }
    .container {
      max-width: 600px;
      margin: 40px auto;
      background-color: #ffffff;
      border-radius: 10px;
      overflow: hidden;
      box-shadow: 0 4px 10px rgba(0,0,0,0.1);
    }
    .header {
      background-color: #0d1117;
      padding: 30px;
      text-align: center;
    }
    .header h1 {
      color: #ffffff;
      margin: 0;
      font-size: 24px;
    }
    .body {
      padding: 40px 30px;
      color: #333333;
    }
    .body p {
      font-size: 16px;
      line-height: 1.6;
    }
    .btn {
      display: inline-block;
      margin: 20px 0;
      padding: 14px 32px;
      background-color: #2ea44f;
      color: #ffffff !important;
      text-decoration: none;
      border-radius: 6px;
      font-size: 16px;
      font-weight: bold;
    }
    .footer {
      background-color: #f4f4f4;
      text-align: center;
      padding: 20px;
      font-size: 12px;
      color: #999999;
    }
    .warning {
      background-color: #fff8e1;
      border-left: 4px solid #f9a825;
      padding: 12px 16px;
      margin-top: 20px;
      font-size: 14px;
      color: #555;
      border-radius: 4px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🔐 shaonu-authKit</h1>
    </div>
    <div class="body">
      <p>Hi there,</p>
      <p>We received a request to reset your password.</p>
      <p>Click the button below to reset it:</p>
      <a href="${resetUrl}" class="btn">Reset Password</a>
      <div class="warning">
        ⚠️ This link will expire in <strong>10 minutes</strong>.<br/>
        If you did not request a password reset, please ignore this email.
      </div>
    </div>
    <div class="footer">
      © 2026 shaonu-authKit. All rights reserved.
    </div>
  </div>
</body>
</html>
`;
