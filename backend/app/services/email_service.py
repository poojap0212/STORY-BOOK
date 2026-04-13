import smtplib
import os
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", 587))
SMTP_USER = os.getenv("SMTP_USER", os.getenv("SMTP_FROM", ""))
# Automatically strip spaces from password to handle Google's display format
SMTP_PASS = os.getenv("SMTP_PASSWORD", "").replace(" ", "")
SMTP_FROM = os.getenv("SMTP_FROM", SMTP_USER)
FROM_NAME = "StoryBook ✨"


def _send_email(to_email: str, subject: str, html_body: str):
    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = f"{FROM_NAME} <{SMTP_FROM}>"
    msg["To"] = to_email
    msg.attach(MIMEText(html_body, "html"))

    with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
        server.ehlo()
        server.starttls()
        # Login with USER credential but send from FROM address
        # In Gmail these are usually identical
        server.login(SMTP_USER, SMTP_PASS)
        server.sendmail(SMTP_FROM, to_email, msg.as_string())


def send_otp_email(to_email: str, otp_code: str, purpose: str, user_name: str = "Storyteller"):
    if purpose == "forgot_password":
        title = "Reset Your Password 🔑"
        action_text = "You requested a password reset. Use the OTP below to set a new password:"
        icon = "🔐"
    else:
        title = "Verify Your Email ✉️"
        action_text = "Welcome to StoryBook! Use the OTP below to verify your email and start your storytelling journey:"
        icon = "✨"

    html = f"""
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>{title}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
    * {{ margin: 0; padding: 0; box-sizing: border-box; }}
    body {{ font-family: 'Nunito', sans-serif; background: #0f0c1a; color: #e2e0f0; }}
    .wrapper {{ max-width: 600px; margin: 0 auto; padding: 40px 20px; }}
    .card {{
      background: linear-gradient(135deg, #1a1530 0%, #1e1040 100%);
      border-radius: 24px;
      overflow: hidden;
      border: 1px solid rgba(139, 92, 246, 0.3);
      box-shadow: 0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(139,92,246,0.1);
    }}
    .header {{
      background: linear-gradient(135deg, #7c3aed 0%, #4f46e5 50%, #7c3aed 100%);
      padding: 50px 40px;
      text-align: center;
      position: relative;
      overflow: hidden;
    }}
    .header::before {{
      content: '';
      position: absolute;
      width: 300px; height: 300px;
      background: rgba(255,255,255,0.05);
      border-radius: 50%;
      top: -100px; left: -50px;
    }}
    .header::after {{
      content: '';
      position: absolute;
      width: 200px; height: 200px;
      background: rgba(255,255,255,0.05);
      border-radius: 50%;
      bottom: -80px; right: -30px;
    }}
    .logo {{ font-size: 48px; margin-bottom: 10px; }}
    .header h1 {{ font-size: 28px; font-weight: 900; color: #fff; letter-spacing: -0.5px; }}
    .header p {{ font-size: 15px; color: rgba(255,255,255,0.8); margin-top: 6px; }}
    .body {{ padding: 40px; }}
    .greeting {{ font-size: 20px; font-weight: 700; color: #c4b5fd; margin-bottom: 16px; }}
    .message {{ font-size: 15px; color: #a59ec4; line-height: 1.7; margin-bottom: 32px; }}
    .otp-container {{ text-align: center; margin: 32px 0; }}
    .otp-label {{ font-size: 13px; text-transform: uppercase; letter-spacing: 2px; color: #7c6fa0; margin-bottom: 16px; }}
    .otp-box {{
      display: inline-block;
      background: linear-gradient(135deg, #2d2050, #1e1540);
      border: 2px solid rgba(139,92,246,0.5);
      border-radius: 16px;
      padding: 20px 48px;
      font-size: 42px;
      font-weight: 900;
      letter-spacing: 12px;
      color: #a78bfa;
      text-shadow: 0 0 20px rgba(167,139,250,0.5);
    }}
    .otp-expiry {{ font-size: 13px; color: #7c6fa0; margin-top: 16px; }}
    .divider {{ border: none; border-top: 1px solid rgba(139,92,246,0.2); margin: 32px 0; }}
    .warning {{
      background: rgba(245,158,11,0.1);
      border: 1px solid rgba(245,158,11,0.3);
      border-radius: 12px;
      padding: 16px 20px;
      font-size: 14px;
      color: #fbbf24;
      margin-bottom: 24px;
    }}
    .footer {{ text-align: center; padding: 24px 40px; border-top: 1px solid rgba(139,92,246,0.15); }}
    .footer p {{ font-size: 13px; color: #5a5278; line-height: 1.8; }}
    .footer .brand {{ font-size: 18px; font-weight: 900; color: #7c3aed; margin-bottom: 8px; }}
    .stars {{ font-size: 20px; margin-bottom: 8px; }}
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="card">
      <div class="header">
        <div class="logo">📖</div>
        <h1>StoryBook</h1>
        <p>Where Every Story Begins...</p>
      </div>
      <div class="body">
        <p class="greeting">Hey {user_name}! {icon}</p>
        <p class="message">{action_text}</p>
        <div class="otp-container">
          <div class="otp-label">Your One-Time Password</div>
          <div class="otp-box">{otp_code}</div>
          <p class="otp-expiry">⏰ This OTP expires in <strong>10 minutes</strong></p>
        </div>
        <hr class="divider"/>
        <div class="warning">
          🛡️ <strong>Security Notice:</strong> Never share this OTP with anyone. StoryBook will never ask for your OTP via phone or chat.
        </div>
        <p class="message" style="font-size:14px;">
          If you didn't request this, you can safely ignore this email. Your account remains secure.
        </p>
      </div>
      <div class="footer">
        <div class="stars">✨ 🌙 ⭐</div>
        <div class="brand">StoryBook</div>
        <p>Crafting magical stories for every age<br/>
        © 2025 StoryBook. All rights reserved.</p>
      </div>
    </div>
  </div>
</body>
</html>
"""
    _send_email(to_email, f"StoryBook | {title}", html)


def send_welcome_email(to_email: str, user_name: str):
    html = f"""
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Welcome to StoryBook!</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
    * {{ margin: 0; padding: 0; box-sizing: border-box; }}
    body {{ font-family: 'Nunito', sans-serif; background: #0f0c1a; color: #e2e0f0; }}
    .wrapper {{ max-width: 600px; margin: 0 auto; padding: 40px 20px; }}
    .card {{
      background: linear-gradient(135deg, #1a1530 0%, #1e1040 100%);
      border-radius: 24px;
      overflow: hidden;
      border: 1px solid rgba(139, 92, 246, 0.3);
      box-shadow: 0 20px 60px rgba(0,0,0,0.5);
    }}
    .header {{
      background: linear-gradient(135deg, #7c3aed 0%, #4f46e5 50%, #db2777 100%);
      padding: 50px 40px;
      text-align: center;
    }}
    .logo {{ font-size: 56px; margin-bottom: 16px; animation: bounce 1s infinite; }}
    .header h1 {{ font-size: 32px; font-weight: 900; color: #fff; }}
    .header p {{ font-size: 16px; color: rgba(255,255,255,0.85); margin-top: 8px; }}
    .body {{ padding: 40px; }}
    .welcome-msg {{ font-size: 22px; font-weight: 800; color: #c4b5fd; margin-bottom: 20px; text-align:center; }}
    .message {{ font-size: 15px; color: #a59ec4; line-height: 1.7; margin-bottom: 24px; }}
    .features {{ display: grid; gap: 16px; margin: 32px 0; }}
    .feature {{
      background: rgba(139,92,246,0.08);
      border: 1px solid rgba(139,92,246,0.2);
      border-radius: 12px;
      padding: 16px 20px;
      display: flex;
      align-items: center;
      gap: 14px;
    }}
    .feature-icon {{ font-size: 28px; }}
    .feature-text h3 {{ font-size: 15px; font-weight: 700; color: #c4b5fd; }}
    .feature-text p {{ font-size: 13px; color: #7c6fa0; margin-top: 2px; }}
    .cta-container {{ text-align: center; margin: 32px 0; }}
    .cta-btn {{
      display: inline-block;
      background: linear-gradient(135deg, #7c3aed, #4f46e5);
      color: #fff;
      text-decoration: none;
      border-radius: 14px;
      padding: 16px 40px;
      font-size: 16px;
      font-weight: 800;
      letter-spacing: 0.5px;
    }}
    .footer {{ text-align: center; padding: 24px 40px; border-top: 1px solid rgba(139,92,246,0.15); }}
    .footer p {{ font-size: 13px; color: #5a5278; line-height: 1.8; }}
    .footer .brand {{ font-size: 18px; font-weight: 900; color: #7c3aed; margin-bottom: 8px; }}
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="card">
      <div class="header">
        <div class="logo">📖</div>
        <h1>Welcome to StoryBook!</h1>
        <p>Your magical storytelling journey begins now</p>
      </div>
      <div class="body">
        <p class="welcome-msg">🎉 Hello, {user_name}!</p>
        <p class="message">
          We're so excited to have you join the StoryBook family! You're now part of a magical world 
          where stories come alive. Whether you're 6 or 60, our AI-powered storyteller will craft 
          personalized tales just for you.
        </p>
        <div class="features">
          <div class="feature">
            <div class="feature-icon">🎙️</div>
            <div class="feature-text">
              <h3>Voice or Text Input</h3>
              <p>Tell your story idea by speaking or typing</p>
            </div>
          </div>
          <div class="feature">
            <div class="feature-icon">🤖</div>
            <div class="feature-text">
              <h3>AI Story Generation</h3>
              <p>Gemini AI crafts personalized stories for your age group</p>
            </div>
          </div>
          <div class="feature">
            <div class="feature-icon">🎧</div>
            <div class="feature-text">
              <h3>Listen to Stories</h3>
              <p>Enjoy your stories read aloud like an audiobook</p>
            </div>
          </div>
          <div class="feature">
            <div class="feature-icon">📚</div>
            <div class="feature-text">
              <h3>Story Library</h3>
              <p>All your stories saved and ready to revisit anytime</p>
            </div>
          </div>
        </div>
        <div class="cta-container">
          <a href="#" class="cta-btn">✨ Start Your Story</a>
        </div>
      </div>
      <div class="footer">
        <div class="brand">StoryBook</div>
        <p>Crafting magical stories for every age<br/>
        © 2025 StoryBook. All rights reserved.</p>
      </div>
    </div>
  </div>
</body>
</html>
"""
    _send_email(to_email, "StoryBook | Welcome to the Magic! 🎉📖", html)
