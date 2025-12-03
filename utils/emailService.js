const nodemailer = require('nodemailer');

// إنشاء ناقل البريد الإلكتروني
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * إرسال بريد إلكتروني لتأكيد الحساب
 * @param {string} to - عنوان البريد الإلكتروني للمستلم
 * @param {string} name - اسم المستلم
 * @param {string} token - رمز التأكيد
 * @returns {Promise} - وعد بنتيجة إرسال البريد الإلكتروني
 */
const sendVerificationEmail = async (to, name, token) => {
  const verificationLink = `${process.env.BASE_URL || 'http://localhost:3000'}/auth/verify/${token}`;

  const mailOptions = {
    from: `"Budget Buddy" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'Verify Your Budget Buddy Account',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="color: #6c5ce7;">Budget Buddy</h1>
        </div>
        <div style="margin-bottom: 30px;">
          <h2>Hello ${name},</h2>
          <p>Thank you for registering with Budget Buddy. Please verify your email address to complete your registration.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationLink}" style="background-color: #6c5ce7; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">Verify Email Address</a>
          </div>
          <p>If the button above doesn't work, you can also click on the link below or copy it into your browser:</p>
          <p><a href="${verificationLink}">${verificationLink}</a></p>
          <p>This link will expire in 24 hours.</p>
        </div>
        <div style="border-top: 1px solid #e0e0e0; padding-top: 20px; color: #666; font-size: 12px;">
          <p>If you did not create an account with Budget Buddy, please ignore this email.</p>
        </div>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Verification email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending verification email:', error);
    throw error;
  }
};

/**
 * إرسال بريد إلكتروني لإعادة تعيين كلمة المرور
 * @param {string} to - عنوان البريد الإلكتروني للمستلم
 * @param {string} name - اسم المستلم
 * @param {string} token - رمز إعادة التعيين
 * @returns {Promise} - وعد بنتيجة إرسال البريد الإلكتروني
 */
const sendPasswordResetEmail = async (to, name, token) => {
  const resetLink = `${process.env.BASE_URL || 'http://localhost:3000'}/auth/reset-password/${token}`;

  const mailOptions = {
    from: `"Budget Buddy" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'Reset Your Budget Buddy Password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="color: #6c5ce7;">Budget Buddy</h1>
        </div>
        <div style="margin-bottom: 30px;">
          <h2>Hello ${name},</h2>
          <p>We received a request to reset your password for your Budget Buddy account. Click the button below to reset it:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetLink}" style="background-color: #6c5ce7; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">Reset Password</a>
          </div>
          <p>If the button above doesn't work, you can also click on the link below or copy it into your browser:</p>
          <p><a href="${resetLink}">${resetLink}</a></p>
          <p>This link will expire in 1 hour.</p>
          <p>If you did not request a password reset, please ignore this email or contact support if you have concerns.</p>
        </div>
        <div style="border-top: 1px solid #e0e0e0; padding-top: 20px; color: #666; font-size: 12px;">
          <p>This is an automated email, please do not reply.</p>
        </div>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Password reset email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw error;
  }
};

/**
 * إرسال بريد إلكتروني للتذكير
 * @param {string} to - عنوان البريد الإلكتروني للمستلم
 * @param {string} name - اسم المستلم
 * @param {Object} reminder - كائن التذكير
 * @returns {Promise} - وعد بنتيجة إرسال البريد الإلكتروني
 */
const sendReminderEmail = async (to, name, reminder) => {
  // Format the date
  const formattedDate = new Date(reminder.dueDate).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // Format the amount
  const formattedAmount = reminder.amount.toFixed(2);

  // Determine status and color
  let statusText = 'Upcoming';
  let statusColor = '#6c5ce7'; // Default purple

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const reminderDate = new Date(reminder.dueDate);
  reminderDate.setHours(0, 0, 0, 0);

  if (reminderDate < today) {
    statusText = 'Overdue';
    statusColor = '#e74c3c'; // Red
  } else if (reminderDate.getTime() === today.getTime()) {
    statusText = 'Due Today';
    statusColor = '#f39c12'; // Orange
  }

  const mailOptions = {
    from: `"Budget Buddy" <${process.env.EMAIL_USER}>`,
    to,
    subject: `Reminder: ${reminder.title} - ${statusText}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="color: #6c5ce7;">Budget Buddy</h1>
        </div>
        <div style="margin-bottom: 30px;">
          <h2>Hello ${name},</h2>
          <p>This is a reminder about your upcoming financial obligation:</p>

          <div style="background-color: #f8f9fa; border-left: 4px solid ${statusColor}; padding: 15px; margin: 20px 0; border-radius: 4px;">
            <h3 style="margin-top: 0; color: ${statusColor};">${reminder.title}</h3>
            <p><strong>Amount:</strong> $${formattedAmount}</p>
            <p><strong>Due Date:</strong> ${formattedDate}</p>
            <p><strong>Status:</strong> <span style="color: ${statusColor}; font-weight: bold;">${statusText}</span></p>
            <p><strong>Description:</strong> ${reminder.description || 'No description provided'}</p>
          </div>

          <p>Please make sure to take care of this payment on time to avoid any late fees or penalties.</p>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.BASE_URL || 'http://localhost:3000'}/reminders"
               style="background-color: #6c5ce7; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">
              View All Reminders
            </a>
          </div>
        </div>
        <div style="border-top: 1px solid #e0e0e0; padding-top: 20px; color: #666; font-size: 12px;">
          <p>You received this email because you have email notifications enabled for reminders in your Budget Buddy account.</p>
          <p>To manage your notification preferences, please visit your <a href="${process.env.BASE_URL || 'http://localhost:3000'}/profile">profile settings</a>.</p>
        </div>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Reminder email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending reminder email:', error);
    throw error;
  }
};

/**
 * إرسال بريد إلكتروني للتذكير اليومي
 * @param {string} to - عنوان البريد الإلكتروني للمستلم
 * @param {string} name - اسم المستلم
 * @param {Array} reminders - مصفوفة من التذكيرات
 * @returns {Promise} - وعد بنتيجة إرسال البريد الإلكتروني
 */
const sendDailyReminderDigest = async (to, name, reminders) => {
  // Skip if no reminders
  if (!reminders || reminders.length === 0) {
    console.log('No reminders to send digest for');
    return null;
  }

  // Group reminders by status
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const overdue = [];
  const dueToday = [];
  const upcoming = [];

  reminders.forEach(reminder => {
    const reminderDate = new Date(reminder.dueDate);
    reminderDate.setHours(0, 0, 0, 0);

    if (reminderDate < today) {
      overdue.push(reminder);
    } else if (reminderDate.getTime() === today.getTime()) {
      dueToday.push(reminder);
    } else {
      upcoming.push(reminder);
    }
  });

  // Create reminder items HTML
  const createReminderHTML = (reminder, status, color) => {
    const formattedDate = new Date(reminder.dueDate).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });

    return `
      <tr>
        <td style="padding: 12px; border-bottom: 1px solid #e0e0e0;">
          <div style="font-weight: bold;">${reminder.title}</div>
          <div style="color: #666; font-size: 12px;">${reminder.description || 'No description'}</div>
        </td>
        <td style="padding: 12px; border-bottom: 1px solid #e0e0e0; text-align: right;">$${reminder.amount.toFixed(2)}</td>
        <td style="padding: 12px; border-bottom: 1px solid #e0e0e0; text-align: right;">${formattedDate}</td>
        <td style="padding: 12px; border-bottom: 1px solid #e0e0e0; text-align: right;">
          <span style="background-color: ${color}; color: white; padding: 4px 8px; border-radius: 4px; font-size: 12px;">${status}</span>
        </td>
      </tr>
    `;
  };

  // Build reminder sections
  let overdueHTML = '';
  let dueTodayHTML = '';
  let upcomingHTML = '';

  if (overdue.length > 0) {
    overdueHTML = `
      <h3 style="color: #e74c3c; margin-top: 30px;">Overdue (${overdue.length})</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <tr style="background-color: #f8f9fa;">
          <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e0e0e0;">Title</th>
          <th style="padding: 12px; text-align: right; border-bottom: 2px solid #e0e0e0;">Amount</th>
          <th style="padding: 12px; text-align: right; border-bottom: 2px solid #e0e0e0;">Due Date</th>
          <th style="padding: 12px; text-align: right; border-bottom: 2px solid #e0e0e0;">Status</th>
        </tr>
        ${overdue.map(r => createReminderHTML(r, 'Overdue', '#e74c3c')).join('')}
      </table>
    `;
  }

  if (dueToday.length > 0) {
    dueTodayHTML = `
      <h3 style="color: #f39c12; margin-top: 30px;">Due Today (${dueToday.length})</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <tr style="background-color: #f8f9fa;">
          <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e0e0e0;">Title</th>
          <th style="padding: 12px; text-align: right; border-bottom: 2px solid #e0e0e0;">Amount</th>
          <th style="padding: 12px; text-align: right; border-bottom: 2px solid #e0e0e0;">Due Date</th>
          <th style="padding: 12px; text-align: right; border-bottom: 2px solid #e0e0e0;">Status</th>
        </tr>
        ${dueToday.map(r => createReminderHTML(r, 'Today', '#f39c12')).join('')}
      </table>
    `;
  }

  if (upcoming.length > 0) {
    upcomingHTML = `
      <h3 style="color: #6c5ce7; margin-top: 30px;">Upcoming (${upcoming.length})</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <tr style="background-color: #f8f9fa;">
          <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e0e0e0;">Title</th>
          <th style="padding: 12px; text-align: right; border-bottom: 2px solid #e0e0e0;">Amount</th>
          <th style="padding: 12px; text-align: right; border-bottom: 2px solid #e0e0e0;">Due Date</th>
          <th style="padding: 12px; text-align: right; border-bottom: 2px solid #e0e0e0;">Status</th>
        </tr>
        ${upcoming.map(r => createReminderHTML(r, 'Upcoming', '#6c5ce7')).join('')}
      </table>
    `;
  }

  const mailOptions = {
    from: `"Budget Buddy" <${process.env.EMAIL_USER}>`,
    to,
    subject: `Your Daily Reminder Digest - ${new Date().toLocaleDateString()}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="color: #6c5ce7;">Budget Buddy</h1>
        </div>
        <div style="margin-bottom: 30px;">
          <h2>Hello ${name},</h2>
          <p>Here's your daily digest of financial reminders:</p>

          <div style="background-color: #f8f9fa; padding: 15px; margin: 20px 0; border-radius: 4px;">
            <h3 style="margin-top: 0;">Summary</h3>
            <ul>
              <li><strong style="color: #e74c3c;">${overdue.length}</strong> overdue reminders</li>
              <li><strong style="color: #f39c12;">${dueToday.length}</strong> reminders due today</li>
              <li><strong style="color: #6c5ce7;">${upcoming.length}</strong> upcoming reminders</li>
            </ul>
          </div>

          ${overdueHTML}
          ${dueTodayHTML}
          ${upcomingHTML}

          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.BASE_URL || 'http://localhost:3000'}/reminders"
               style="background-color: #6c5ce7; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">
              Manage Your Reminders
            </a>
          </div>
        </div>
        <div style="border-top: 1px solid #e0e0e0; padding-top: 20px; color: #666; font-size: 12px;">
          <p>You received this email because you have email notifications enabled for reminders in your Budget Buddy account.</p>
          <p>To manage your notification preferences, please visit your <a href="${process.env.BASE_URL || 'http://localhost:3000'}/profile">profile settings</a>.</p>
        </div>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Daily reminder digest email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending daily reminder digest email:', error);
    throw error;
  }
};

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendReminderEmail,
  sendDailyReminderDigest
};
