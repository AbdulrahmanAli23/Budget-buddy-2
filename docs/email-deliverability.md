# Email Deliverability Guide for Budget Buddy

This guide provides instructions on how to properly configure your email settings to ensure that emails sent from Budget Buddy are not marked as spam.

## Email Configuration

### Environment Variables

Make sure to set the following environment variables in your `.env` file:

```
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
BASE_URL=https://your-domain.com
DOMAIN=your-domain.com
```

For Gmail accounts, you need to use an App Password instead of your regular password. See [Google's documentation](https://support.google.com/accounts/answer/185833) for instructions on how to create an App Password.

### DKIM Configuration (Optional but Recommended)

DKIM (DomainKeys Identified Mail) is an email authentication method that helps prevent email spoofing. To use DKIM with Budget Buddy, set the following environment variables:

```
DKIM_PRIVATE_KEY=your-private-key
DKIM_DOMAIN=your-domain.com
DKIM_SELECTOR=default
```

## Best Practices for Email Deliverability

1. **Use a dedicated email address**: Create a dedicated email address for sending emails from your application (e.g., `noreply@yourdomain.com` or `support@yourdomain.com`).

2. **Set up proper DNS records**: Configure SPF, DKIM, and DMARC records for your domain. These records help email providers verify that your emails are legitimate.

3. **Warm up your email address**: If you're using a new email address, gradually increase the volume of emails you send to build a good reputation.

4. **Monitor your email deliverability**: Use tools like [Mail Tester](https://www.mail-tester.com/) to check your email's spam score.

5. **Include unsubscribe links**: Even for transactional emails, it's good practice to include an unsubscribe link.

6. **Use a consistent sender name and email address**: Always use the same sender name and email address for your emails.

7. **Provide both HTML and plain text versions**: Always include both HTML and plain text versions of your emails.

8. **Use unique content**: Avoid using standard email templates that might resemble spam messages.

9. **Avoid spam trigger words**: Avoid using words like "free", "special offer", "click here" in your email subjects and content.

10. **Use a professional design**: Ensure your emails have a professional look with consistent branding and formatting.

## Testing Email Deliverability

Budget Buddy includes a function to test email deliverability. You can use it as follows:

```javascript
const { testEmailDeliverability } = require("./utils/emailService");

// Test email deliverability
testEmailDeliverability("recipient@example.com")
  .then((info) => console.log("Email sent successfully:", info.messageId))
  .catch((error) => console.error("Error sending email:", error));
```

## Troubleshooting

If your emails are still being marked as spam, try the following:

1. **Check your email content**: Avoid using spam trigger words and phrases in your emails.

2. **Verify your domain**: Make sure your domain is properly verified with your email service provider.

3. **Check your IP reputation**: If you're sending emails from a shared IP address, it might have a poor reputation. Consider using a dedicated IP address.

4. **Use a professional email service**: Consider using a professional email service like SendGrid, Mailgun, or Amazon SES instead of Gmail.

5. **Test with different email providers**: Test sending emails to different email providers (Gmail, Outlook, Yahoo, etc.) to see if the issue is specific to one provider.

6. **Use a unique message ID**: Generate a unique message ID for each email to avoid being flagged as bulk mail.

7. **Avoid large images**: Minimize the use of large images in your emails, as they can trigger spam filters.

## Gmail-Specific Settings

If you're using Gmail to send emails, make sure to:

1. **Enable "Less secure app access"**: Go to your Google Account settings and enable "Less secure app access". Note that this option is being deprecated by Google, so it's better to use OAuth2 or an App Password.

2. **Use an App Password**: If you have 2-Step Verification enabled, you'll need to create an App Password for your application.

3. **Check your sending limits**: Gmail has sending limits (500 emails per day for regular accounts, 2000 for Google Workspace accounts).

4. **Use a business email address**: If you have a custom domain, consider using a business email address instead of a personal Gmail account.

## Additional Resources

- [Google's Bulk Senders Guidelines](https://support.google.com/mail/answer/81126)
- [Email Deliverability Best Practices](https://sendgrid.com/blog/10-tips-to-keep-email-out-of-the-spam-folder/)
- [SPF, DKIM, and DMARC Explained](https://www.dmarcanalyzer.com/spf-dkim-dmarc-explained/)
- [How to Avoid Email Spam Filters](https://www.mailjet.com/blog/email-best-practices/avoid-spam-filters/)
