# ChatFlow Customer User Guide

## Table of Contents

1. [Introduction](#introduction)
2. [Getting Started](#getting-started)
3. [Account Management](#account-management)
4. [Creating Your First Chatbot](#creating-your-first-chatbot)
5. [Uploading Knowledge Base Documents](#uploading-knowledge-base-documents)
6. [Customizing Your Chatbot](#customizing-your-chatbot)
7. [Deploying Your Chatbot](#deploying-your-chatbot)
8. [Managing Chatbots](#managing-chatbots)
9. [Viewing Analytics](#viewing-analytics)
10. [API Key Management](#api-key-management)
11. [Subscription Management](#subscription-management)
12. [Settings & Preferences](#settings--preferences)
13. [Troubleshooting](#troubleshooting)
14. [Best Practices](#best-practices)
15. [Support & Resources](#support--resources)

---

## Introduction

### What is ChatFlow?

ChatFlow is an AI-powered chatbot builder that helps businesses create intelligent customer support chatbots without any coding. Simply upload your FAQ documents, and ChatFlow automatically creates a smart chatbot that can answer customer questions 24/7 using your knowledge base.

### Key Features

- **No Coding Required**: Create and deploy chatbots with a simple, user-friendly interface
- **Multiple Document Types**: Upload PDFs, text files, or add website URLs
- **AI-Powered Responses**: Powered by GPT-4 for intelligent, context-aware answers
- **Easy Integration**: One-line embed code for any website
- **Analytics Dashboard**: Track conversations, satisfaction, and performance
- **Mobile-Friendly**: Responsive chat widget works on all devices
- **Secure & Compliant**: GDPR compliant with enterprise-grade security

---

## Getting Started

### Step 1: Create Your Account

1. Visit the ChatFlow website
2. Click **"Get Started"** or **"Start Free"**
3. Fill in your registration form:
   - Email address
   - Password (minimum 8 characters)
   - Full name
4. Click **"Create Account"**
5. Verify your email (if required)

### Step 2: Log In

1. Go to the login page
2. Enter your email and password
3. Click **"Log In"**
4. You'll be redirected to your dashboard

### Step 3: Explore the Dashboard

Your dashboard provides an overview of:
- Total chatbots created
- Total conversations
- Active chatbots
- Recent activity

---

## Account Management

### Profile Settings

To update your profile:

1. Click on your **avatar** (top right)
2. Select **"Settings"**
3. Update your information:
   - Full name
   - Email address
   - Password
4. Click **"Save Changes"**

### Password Reset

If you forget your password:

1. Go to the login page
2. Click **"Forgot Password?"**
3. Enter your email address
4. Check your email for reset instructions
5. Follow the link to create a new password

---

## Creating Your First Chatbot

### Step-by-Step Guide

#### Step 1: Create a New Chatbot

1. From your dashboard, click **"Create New Chatbot"**
2. Fill in the chatbot details:
   - **Name**: Give your chatbot a descriptive name (e.g., "Customer Support Bot")
   - **Industry**: Select your industry from the dropdown
   - **Use Case**: Choose how you'll use the chatbot:
     - Customer Support
     - Sales & Lead Generation
     - FAQ Assistant
     - Product Information
     - Other
3. Click **"Create Chatbot"**

#### Step 2: Upload Your Knowledge Base

After creating your chatbot, you'll be taken to the Setup page.

**Option A: Upload PDF Files**
1. Click **"Upload PDF"**
2. Select your PDF file (max 20MB)
3. Wait for processing (1-2 minutes for files up to 5MB)
4. You'll see the document status change from "Processing" to "Ready"

**Option B: Upload Text Files**
1. Click **"Upload Text File"**
2. Select your .txt file
3. Wait for processing

**Option C: Add Website URL**
1. Click **"Add URL"**
2. Enter the website URL
3. Click **"Add"**
4. Wait for processing (the system will scrape and extract content)

**Tips for Best Results:**
- Upload comprehensive FAQ documents
- Include common customer questions and answers
- Use clear, well-structured content
- Multiple documents are better than one large document
- Keep individual documents under 5MB for faster processing

#### Step 3: Monitor Processing

- Documents show as **"Processing"** while being analyzed
- You'll see the chunk count increase as content is processed
- Status changes to **"Ready"** when complete
- Processing typically takes 1-2 minutes per document

#### Step 4: Customize Your Chatbot

1. Click **"Customize"** in the chatbot menu
2. Customize appearance:
   - **Primary Color**: Choose your brand color
   - **Position**: Select where the widget appears (bottom-right, bottom-left, etc.)
   - **Welcome Message**: Set the initial greeting
   - **Button Text**: Customize the chat button label
3. Customize behavior:
   - **Language**: Select the chatbot's language
   - **Tone**: Choose friendly, professional, or casual
   - **Response Style**: Set how detailed responses should be
4. Click **"Save Changes"**

---

## Uploading Knowledge Base Documents

### Supported File Types

- **PDF Files**: Up to 20MB per file
- **Text Files (.txt)**: Up to 50MB per file
- **Website URLs**: Any publicly accessible website

### Document Limits by Plan

- **Free Plan**: 10 documents per chatbot
- **Pro Plan**: 50 documents per chatbot
- **Enterprise Plan**: Unlimited documents

### Best Practices for Document Upload

1. **Structure Your Content**
   - Use clear headings and sections
   - Include question-answer pairs
   - Organize information logically

2. **Content Quality**
   - Write in clear, simple language
   - Include specific details and examples
   - Cover common customer questions

3. **File Organization**
   - Upload related documents together
   - Name files descriptively
   - Keep documents focused on specific topics

4. **Updating Documents**
   - You can add new documents anytime
   - Delete outdated documents
   - The chatbot automatically uses updated content

### Managing Documents

**View All Documents:**
1. Go to your chatbot's **"Setup"** page
2. See all uploaded documents with their status

**Delete a Document:**
1. Find the document in the list
2. Click the **trash icon**
3. Confirm deletion
4. The document and its data will be permanently removed

**Document Status:**
- **Processing**: Document is being analyzed
- **Ready**: Document is processed and ready to use
- **Failed**: Processing encountered an error (try re-uploading)

---

## Customizing Your Chatbot

### Appearance Customization

**Colors:**
- Choose a primary color that matches your brand
- The widget will use this color for buttons and accents

**Position:**
- Bottom-right (default)
- Bottom-left
- Custom positioning (Enterprise plans)

**Widget Style:**
- Modern rounded design
- Compact or expanded view
- Custom branding (Pro and Enterprise)

### Behavior Customization

**Welcome Message:**
- Set a friendly greeting when users open the chat
- Example: "Hi! How can I help you today?"

**Response Tone:**
- **Friendly**: Casual and approachable
- **Professional**: Formal and business-like
- **Casual**: Relaxed and conversational

**Language:**
- Select the primary language for responses
- The chatbot will respond in the language of your documents

### Advanced Customization (Enterprise)

- Custom CSS styling
- White-label options
- Custom domain
- Advanced widget positioning

---

## Deploying Your Chatbot

### Method 1: Embed Code (Recommended)

1. Go to your chatbot's detail page
2. Click **"Get Embed Code"**
3. Copy the provided JavaScript code
4. Paste it into your website's HTML before the closing `</body>` tag

**Example:**
```html
<script src="https://chatflow.com/widget.js" data-api-key="YOUR_API_KEY"></script>
```

**For Different Platforms:**

**WordPress:**
1. Go to Appearance → Theme Editor
2. Edit `footer.php`
3. Paste the code before `</body>`
4. Save changes

**Shopify:**
1. Go to Online Store → Themes
2. Click "Actions" → "Edit code"
3. Open `theme.liquid`
4. Paste code before `</body>`
5. Save

**React/Next.js:**
1. Create a component or add to `_app.js`
2. Use `useEffect` to load the script
3. Or use a library like `react-helmet`

**HTML Websites:**
1. Open your HTML file
2. Find the `</body>` tag
3. Paste the code before it
4. Save and upload

### Method 2: Share Link

1. Go to your chatbot's detail page
2. Click **"Copy Share Link"**
3. Share the link directly with users
4. Users can chat via the link without embedding

### Testing Your Chatbot

1. Click **"Test Chat"** on the chatbot detail page
2. Try asking common questions
3. Verify responses are accurate
4. Check that the widget appears correctly

---

## Managing Chatbots

### Viewing All Chatbots

1. Go to **"Chatbots"** in the main menu
2. See a list of all your chatbots
3. View key information:
   - Chatbot name
   - Status (Active/Inactive)
   - Number of documents
   - Total conversations

### Chatbot Actions

**View Details:**
- Click on a chatbot to see full details
- View analytics, documents, and settings

**Edit Chatbot:**
1. Go to chatbot detail page
2. Click **"Edit"**
3. Update name, industry, or use case
4. Save changes

**Delete Chatbot:**
1. Go to chatbot detail page
2. Click **"Delete"**
3. Confirm deletion
4. All associated data will be permanently removed

**Activate/Deactivate:**
- Toggle chatbot status
- Inactive chatbots won't respond to messages
- Useful for maintenance or updates

### Organizing Chatbots

- Use descriptive names
- Group by purpose (Support, Sales, etc.)
- Keep track of which chatbots are active

---

## Viewing Analytics

### Accessing Analytics

1. Go to your chatbot's detail page
2. Click **"Analytics"** in the menu
3. View comprehensive statistics

### Available Metrics

**Conversation Statistics:**
- Total conversations
- Messages per conversation
- Average response time
- Peak usage times

**User Engagement:**
- Active users
- Returning users
- Session duration
- Message volume

**Performance Metrics:**
- Response accuracy
- User satisfaction
- Most asked questions
- Unanswered questions

**Export Data:**
- Download conversation logs (CSV/JSON)
- Export analytics reports
- Generate custom reports (Enterprise)

### Using Analytics Insights

1. **Identify Common Questions**: See what users ask most
2. **Improve Responses**: Update documents based on unanswered questions
3. **Optimize Performance**: Track response times and satisfaction
4. **Plan Resources**: Understand peak usage times

---

## API Key Management

### What is an API Key?

An API key is a unique identifier that allows your chatbot to receive and respond to messages. Each chatbot has its own API key.

### Viewing API Keys

1. Go to **Settings** → **API Keys**
2. See all your chatbots and their API keys
3. API keys are partially hidden for security

### Regenerating API Keys

If your API key is compromised:

1. Go to **Settings** → **API Keys**
2. Find your chatbot
3. Click **"Regenerate"**
4. Confirm the action
5. **Important**: Update your embed code with the new key

### Security Best Practices

- **Never share your API key publicly**
- **Regenerate keys if compromised**
- **Use different keys for different environments** (dev, staging, production)
- **Keep keys secure** in environment variables

---

## Subscription Management

### Viewing Your Subscription

1. Go to **Settings** → **Subscription**
2. See your current plan details:
   - Plan name (Free, Pro, Enterprise)
   - Subscription status
   - Billing cycle
   - Usage limits

### Available Plans

**Free Plan:**
- 1 chatbot
- 10 documents per chatbot
- 1,000 messages per month
- Basic support

**Pro Plan ($49/month):**
- 5 chatbots
- 50 documents per chatbot
- 10,000 messages per month
- Priority support
- Custom branding

**Enterprise Plan ($199/month):**
- Unlimited chatbots
- Unlimited documents
- Unlimited messages
- Priority support
- Advanced analytics
- API access
- Dedicated account manager

### Upgrading Your Plan

1. Go to **Settings** → **Subscription**
2. Click **"Upgrade Plan"**
3. Select your desired plan
4. Enter payment information
5. Confirm upgrade
6. New limits apply immediately

### Downgrading Your Plan

1. Go to **Settings** → **Subscription**
2. Click **"Change Plan"**
3. Select a lower tier
4. Confirm downgrade
5. Changes take effect at the end of your billing cycle

### Canceling Subscription

1. Go to **Settings** → **Subscription**
2. Click **"Cancel Subscription"**
3. Confirm cancellation
4. Your subscription remains active until the end of the billing period
5. You can reactivate within 30 days

### Reactivating Subscription

1. Go to **Settings** → **Subscription**
2. Click **"Reactivate"**
3. Confirm reactivation
4. Your subscription resumes immediately

### Payment Methods

- Credit cards (Visa, Mastercard, American Express)
- Debit cards
- Enterprise: Invoice billing available

### Billing Information

- Billing cycle: Monthly
- Payment date: Same day each month
- Receipts: Emailed automatically
- Invoice history: Available in settings

---

## Settings & Preferences

### Account Settings

**Profile Information:**
- Update name and email
- Change password
- Set timezone

**Notification Preferences:**
- Email notifications
- Usage alerts
- Performance reports

**Privacy Settings:**
- Data export
- Account deletion
- Privacy preferences

### Chatbot Defaults

Set default settings for new chatbots:
- Default language
- Default tone
- Default colors
- Default position

---

## Troubleshooting

### Common Issues and Solutions

#### Chatbot Not Responding

**Problem**: Chatbot doesn't answer questions

**Solutions:**
1. Check if chatbot is active (status should be "Active")
2. Verify your embed code is correctly installed
3. Check browser console for errors
4. Ensure API key is correct
5. Verify documents are processed and ready

#### Document Stuck in "Processing"

**Problem**: Document shows "Processing" for more than 10 minutes

**Solutions:**
1. Check file size (should be under 20MB for PDFs)
2. Verify OpenAI API key is configured
3. Check Pinecone API key is set up
4. Try deleting and re-uploading the document
5. Contact support if issue persists

#### Incorrect Responses

**Problem**: Chatbot gives wrong or irrelevant answers

**Solutions:**
1. Review and improve your source documents
2. Add more relevant documents
3. Ensure documents contain clear, accurate information
4. Check analytics for common questions
5. Update documents with better content

#### Embed Code Not Working

**Problem**: Chat widget doesn't appear on website

**Solutions:**
1. Verify code is placed before `</body>` tag
2. Check for JavaScript errors in browser console
3. Ensure website allows external scripts
4. Try clearing browser cache
5. Test in different browsers

#### Slow Response Times

**Problem**: Chatbot takes too long to respond

**Solutions:**
1. Check your internet connection
2. Verify OpenAI API is accessible
3. Reduce document size if possible
4. Contact support to check system status

#### Can't Upload Documents

**Problem**: Document upload fails

**Solutions:**
1. Check file size limits (20MB for PDFs, 50MB for text)
2. Verify file format is supported
3. Check your subscription limits
4. Ensure stable internet connection
5. Try a different file

### Getting Help

If you can't resolve an issue:

1. **Check FAQ**: Visit `/faq` for common questions
2. **Contact Support**: 
   - Email: support@chatflow.com
   - In-app support (Pro and Enterprise)
   - Response time: 24-48 hours (Free), 24 hours (Pro), Same day (Enterprise)

---

## Best Practices

### Creating Effective Chatbots

1. **Start with Clear Goals**
   - Define what your chatbot should do
   - Identify common customer questions
   - Set success metrics

2. **Prepare Quality Content**
   - Write clear, concise answers
   - Include examples and details
   - Organize information logically
   - Cover edge cases

3. **Test Thoroughly**
   - Ask various question types
   - Test edge cases
   - Verify accuracy
   - Check response quality

4. **Monitor and Improve**
   - Review analytics regularly
   - Identify gaps in knowledge
   - Update documents based on feedback
   - Continuously refine responses

### Document Preparation Tips

1. **Structure Matters**
   - Use clear headings
   - Organize by topic
   - Include table of contents for large documents

2. **Content Quality**
   - Write in simple language
   - Be specific and detailed
   - Include FAQs format
   - Add examples where helpful

3. **Regular Updates**
   - Keep documents current
   - Remove outdated information
   - Add new questions as they arise
   - Version control important changes

### Deployment Best Practices

1. **Test Before Launch**
   - Test on staging environment
   - Verify all features work
   - Check mobile responsiveness
   - Test on different browsers

2. **Monitor Performance**
   - Track response accuracy
   - Monitor user satisfaction
   - Review conversation logs
   - Identify improvement areas

3. **User Communication**
   - Inform users about the chatbot
   - Set expectations
   - Provide fallback to human support
   - Collect feedback

---

## Support & Resources

### Getting Help

**Free Plan Support:**
- Email: support@chatflow.com
- FAQ page: `/faq`
- Documentation: This guide
- Response time: 24-48 hours

**Pro Plan Support:**
- Priority email support
- In-app chat support
- Response time: 24 hours
- All Free plan resources

**Enterprise Plan Support:**
- Dedicated account manager
- Priority support (same day)
- Custom onboarding
- All Pro plan resources

### Resources

**Documentation:**
- This user guide
- API documentation (Enterprise)
- Video tutorials
- Best practices guide

**Community:**
- User forum (coming soon)
- Feature requests
- Community support

**Updates:**
- Product updates via email
- Release notes
- Feature announcements

### Contact Information

**General Support:**
- Email: support@chatflow.com
- Response: 24-48 hours (Free), 24 hours (Pro), Same day (Enterprise)

**Sales Inquiries:**
- Email: sales@chatflow.com
- For Enterprise plans and custom solutions

**Technical Issues:**
- Email: tech@chatflow.com
- For urgent technical problems

---

## Frequently Asked Questions

### General Questions

**Q: Do I need coding skills to use ChatFlow?**
A: No! ChatFlow is designed for non-technical users. You can create, customize, and deploy chatbots entirely through our user-friendly interface.

**Q: How long does it take to set up a chatbot?**
A: The entire setup process takes less than 5 minutes: create chatbot (1 min), upload documents (1-2 min), customize (1 min), deploy (1 min).

**Q: Is there a free plan?**
A: Yes! Our Free plan includes 1 chatbot, 10 documents, and 1,000 messages per month. No credit card required.

### Technical Questions

**Q: What file types can I upload?**
A: You can upload PDF files (up to 20MB), text files (.txt, up to 50MB), or add website URLs.

**Q: How does the chatbot find answers?**
A: ChatFlow uses RAG (Retrieval Augmented Generation) technology. It searches your uploaded documents using vector similarity, then uses GPT-4 to generate accurate answers based on that content.

**Q: Can I update my chatbot's knowledge base?**
A: Yes! You can add, update, or remove documents at any time. Changes are processed automatically and your chatbot will use the updated information within minutes.

### Pricing Questions

**Q: Can I upgrade or downgrade my plan?**
A: Yes! You can change your plan at any time from Settings → Subscription. Upgrades take effect immediately, downgrades take effect at the end of your billing cycle.

**Q: What happens if I exceed my message limit?**
A: Your chatbot will continue to work, but you'll receive a notification. You can upgrade your plan or wait until the next billing cycle when your limit resets.

**Q: Do you offer refunds?**
A: We offer a 14-day free trial on all paid plans. If you're not satisfied within the first 30 days of a paid subscription, contact support for a full refund.

### Security Questions

**Q: Is my data secure?**
A: Yes! We use end-to-end encryption, GDPR compliance, and SOC 2 certification. Your data is never shared with third parties.

**Q: Where is my data stored?**
A: Your documents and chatbot data are stored securely in our cloud infrastructure. Vector embeddings are stored in Pinecone, and metadata is stored in PostgreSQL databases.

**Q: Can I delete my data?**
A: Yes! You can delete individual documents, chatbots, or your entire account at any time. When you delete data, it's permanently removed from our systems.

---

## Appendix

### Keyboard Shortcuts

- **Dashboard**: `Ctrl/Cmd + D`
- **New Chatbot**: `Ctrl/Cmd + N`
- **Settings**: `Ctrl/Cmd + ,`
- **Search**: `Ctrl/Cmd + K`

### Browser Compatibility

ChatFlow works on:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

### System Requirements

- Modern web browser
- Internet connection
- JavaScript enabled
- Cookies enabled

### Glossary

- **API Key**: Unique identifier for your chatbot
- **Embed Code**: JavaScript code to add chatbot to your website
- **Vector Embedding**: Numerical representation of text for AI processing
- **RAG**: Retrieval Augmented Generation - AI technique used by ChatFlow
- **Chunk**: A portion of text extracted from documents for processing
- **Session**: A conversation between a user and your chatbot

---

## Version History

**Version 1.0** (Current)
- Initial release
- Core chatbot functionality
- Document upload (PDF, text, URL)
- Basic customization
- Analytics dashboard
- Subscription management

---

## Legal & Compliance

### Terms of Service
- By using ChatFlow, you agree to our Terms of Service
- Available at: `/terms`

### Privacy Policy
- We respect your privacy
- Full policy available at: `/privacy`

### GDPR Compliance
- ChatFlow is GDPR compliant
- Data export and deletion available
- Privacy controls in settings

---

**Last Updated**: December 2024

**Document Version**: 1.0

For the most up-to-date information, visit our website or contact support.

---

*This guide is designed to help you get the most out of ChatFlow. If you have questions or suggestions for improvement, please contact our support team.*

