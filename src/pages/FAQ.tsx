import { useState } from 'react';
import { ChevronDown, ChevronUp, Search, HelpCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

const faqData: FAQItem[] = [
  // Getting Started
  {
    category: 'Getting Started',
    question: 'What is ChatFlow?',
    answer: 'ChatFlow is an AI-powered chatbot builder that helps small businesses create intelligent customer support chatbots without coding. Simply upload your FAQ documents (PDFs, text files, or website URLs), and ChatFlow automatically creates a smart chatbot that can answer customer questions 24/7 using your knowledge base.'
  },
  {
    category: 'Getting Started',
    question: 'How do I get started with ChatFlow?',
    answer: 'Getting started is easy! 1) Sign up for a free account (no credit card required), 2) Create your first chatbot and give it a name, 3) Upload your FAQ documents (PDFs, text files, or add website URLs), 4) Wait a few minutes for processing, 5) Get your embed code or share link, 6) Add it to your website. The entire setup takes less than 5 minutes!'
  },
  {
    category: 'Getting Started',
    question: 'Do I need coding skills to use ChatFlow?',
    answer: 'No coding skills required! ChatFlow is designed for non-technical users. You can create, customize, and deploy chatbots entirely through our user-friendly dashboard. The only code you\'ll need is a simple one-line embed script that we provide, which you can copy and paste into your website.'
  },
  {
    category: 'Getting Started',
    question: 'Is there a free trial?',
    answer: 'Yes! All plans include a 14-day free trial. The Free plan is permanently free with basic features. Pro and Enterprise plans offer free trials so you can test all features before committing. No credit card is required to start your free trial.'
  },

  // Features & Capabilities
  {
    category: 'Features & Capabilities',
    question: 'What types of documents can I upload?',
    answer: 'You can upload PDF files, text files (.txt), or add website URLs. ChatFlow automatically extracts text from PDFs, processes text files, and scrapes content from websites. The system supports up to 20MB PDF files and processes content up to 5MB of extracted text per document.'
  },
  {
    category: 'Features & Capabilities',
    question: 'How many documents can I upload?',
    answer: 'Document limits depend on your plan: Free plan allows 10 documents per chatbot, Pro plan allows 50 documents per chatbot, and Enterprise plan offers unlimited documents. You can upload multiple documents to build a comprehensive knowledge base for your chatbot.'
  },
  {
    category: 'Features & Capabilities',
    question: 'What AI model does ChatFlow use?',
    answer: 'ChatFlow uses OpenAI\'s GPT-4 for generating intelligent responses. The system uses advanced Retrieval Augmented Generation (RAG) technology, which means it searches your uploaded documents first, then uses GPT-4 to generate accurate, context-aware answers based on your specific content.'
  },
  {
    category: 'Features & Capabilities',
    question: 'Can the chatbot handle multiple languages?',
    answer: 'Yes! ChatFlow supports multiple languages. The chatbot can understand and respond in the language of your uploaded documents. You can customize the chatbot\'s language and tone in the customization settings to match your brand voice.'
  },
  {
    category: 'Features & Capabilities',
    question: 'Can I customize the chatbot\'s appearance?',
    answer: 'Absolutely! You can customize the chatbot widget\'s colors, position, welcome message, button text, and more. The customization options are available in the "Customize" section of your chatbot dashboard. Changes are applied instantly to your live chatbot.'
  },
  {
    category: 'Features & Capabilities',
    question: 'Does ChatFlow work on mobile devices?',
    answer: 'Yes! ChatFlow chatbots are fully responsive and work perfectly on all devices - desktop, tablet, and mobile. The chat widget automatically adapts to different screen sizes, ensuring your customers get the same great experience on any device.'
  },
  {
    category: 'Features & Capabilities',
    question: 'Can I see conversation analytics?',
    answer: 'Yes! ChatFlow provides detailed analytics including total conversations, messages per conversation, customer satisfaction scores, common questions, and response accuracy. Pro and Enterprise plans include advanced analytics with insights into user behavior and chatbot performance.'
  },

  // Integration & Setup
  {
    category: 'Integration & Setup',
    question: 'How do I add the chatbot to my website?',
    answer: 'Adding ChatFlow to your website is simple: 1) Go to your chatbot\'s settings, 2) Copy the embed code (one line of JavaScript), 3) Paste it into your website\'s HTML before the closing </body> tag. The chatbot will appear automatically. It works with WordPress, Shopify, React, HTML websites, and more.'
  },
  {
    category: 'Integration & Setup',
    question: 'Can I use ChatFlow on multiple websites?',
    answer: 'Yes! Each chatbot you create gets its own embed code and share link. You can use the same chatbot on multiple websites, or create separate chatbots for different websites. The number of chatbots depends on your plan: Free (1), Pro (5), Enterprise (unlimited).'
  },
  {
    category: 'Integration & Setup',
    question: 'How long does it take to process uploaded documents?',
    answer: 'Document processing typically takes 1-2 minutes for files up to 5MB. Larger files may take 3-5 minutes. The system processes documents in the background, and you\'ll see real-time progress updates. You\'ll receive a notification when processing is complete.'
  },
  {
    category: 'Integration & Setup',
    question: 'Can I update my chatbot\'s knowledge base after creation?',
    answer: 'Yes! You can add, update, or remove documents from your chatbot at any time. Simply go to your chatbot\'s "Setup" page, upload new documents, or delete existing ones. Changes are processed automatically and your chatbot will start using the updated information within minutes.'
  },
  {
    category: 'Integration & Setup',
    question: 'What if my chatbot gives incorrect answers?',
    answer: 'If your chatbot provides incorrect answers, you can: 1) Review and improve your source documents, 2) Add more relevant documents to your knowledge base, 3) Check the analytics to see which questions are being asked, 4) Update your documents with clearer information. The chatbot learns from your documents, so better documents = better answers.'
  },

  // Pricing & Plans
  {
    category: 'Pricing & Plans',
    question: 'What\'s included in the Free plan?',
    answer: 'The Free plan includes: 1 chatbot, 10 documents per chatbot, 1,000 messages per month, basic support, and all core features. It\'s perfect for small businesses or individuals who want to try ChatFlow without any commitment.'
  },
  {
    category: 'Pricing & Plans',
    question: 'What\'s the difference between Pro and Enterprise plans?',
    answer: 'Pro plan ($49/month) includes: 5 chatbots, 50 documents per chatbot, 10,000 messages/month, priority support, and custom branding. Enterprise plan ($199/month) includes: unlimited chatbots, unlimited documents, unlimited messages, priority support, advanced analytics, API access, and dedicated account management.'
  },
  {
    category: 'Pricing & Plans',
    question: 'Can I upgrade or downgrade my plan?',
    answer: 'Yes! You can upgrade or downgrade your plan at any time from your account settings. Upgrades take effect immediately, and downgrades take effect at the end of your current billing cycle. You\'ll only pay the prorated difference when upgrading.'
  },
  {
    category: 'Pricing & Plans',
    question: 'What happens if I exceed my message limit?',
    answer: 'If you exceed your monthly message limit, your chatbot will continue to work, but you\'ll receive a notification. You can either upgrade your plan for a higher limit, or wait until the next billing cycle when your limit resets. Enterprise plans have unlimited messages.'
  },
  {
    category: 'Pricing & Plans',
    question: 'Do you offer refunds?',
    answer: 'We offer a 14-day free trial on all paid plans, so you can test everything before committing. If you\'re not satisfied within the first 30 days of a paid subscription, contact our support team for a full refund. We want you to be happy with ChatFlow!'
  },
  {
    category: 'Pricing & Plans',
    question: 'Are there any setup fees or hidden costs?',
    answer: 'No! There are no setup fees, no hidden costs, and no long-term contracts. You only pay the monthly subscription fee for your chosen plan. The Free plan is completely free forever. All features listed in your plan are included at no extra cost.'
  },

  // Security & Privacy
  {
    category: 'Security & Privacy',
    question: 'Is my data secure?',
    answer: 'Yes! ChatFlow takes security seriously. We use end-to-end encryption for all data transmission, store data in secure databases, and follow industry-standard security practices. We\'re GDPR compliant and SOC 2 certified, ensuring your data and your customers\' data are always protected.'
  },
  {
    category: 'Security & Privacy',
    question: 'Where is my data stored?',
    answer: 'Your documents and chatbot data are stored securely in our cloud infrastructure. Vector embeddings are stored in Pinecone (a leading vector database), and metadata is stored in PostgreSQL databases. All data is encrypted at rest and in transit.'
  },
  {
    category: 'Security & Privacy',
    question: 'Can I delete my data?',
    answer: 'Yes! You have full control over your data. You can delete individual documents, chatbots, or your entire account at any time. When you delete a document, all associated data (including vector embeddings) is permanently removed from our systems. Account deletion is permanent and cannot be undone.'
  },
  {
    category: 'Security & Privacy',
    question: 'Do you share my data with third parties?',
    answer: 'No! We never share your data with third parties. Your documents and conversations are private and only used to power your chatbots. We use OpenAI\'s API for AI processing, but your data is not used to train their models. Read our Privacy Policy for complete details.'
  },
  {
    category: 'Security & Privacy',
    question: 'Is ChatFlow GDPR compliant?',
    answer: 'Yes! ChatFlow is fully GDPR compliant. We provide data export capabilities, allow data deletion, have clear privacy policies, and ensure all data processing follows GDPR requirements. If you have specific compliance needs, contact our support team.'
  },

  // Technical Questions
  {
    category: 'Technical Questions',
    question: 'What is an API key and how do I use it?',
    answer: 'An API key is a unique identifier that allows your chatbot to receive and respond to messages. When you create a chatbot, ChatFlow automatically generates an API key. You use this key in the embed code or share link. You can regenerate your API key at any time from the Settings > API Keys page.'
  },
  {
    category: 'Technical Questions',
    question: 'How does the chatbot find answers in my documents?',
    answer: 'ChatFlow uses a technology called RAG (Retrieval Augmented Generation). When a question is asked: 1) The system converts your question into a search query, 2) Searches your uploaded documents using vector similarity, 3) Finds the most relevant content, 4) Uses GPT-4 to generate an accurate answer based on that content. This ensures answers are based on your actual documents.'
  },
  {
    category: 'Technical Questions',
    question: 'What if my chatbot doesn\'t know the answer?',
    answer: 'If your chatbot doesn\'t find relevant information in your documents, it will politely let the user know and suggest they contact support or check your website. You can customize this "fallback" message in the chatbot settings. To improve coverage, add more documents covering common questions.'
  },
  {
    category: 'Technical Questions',
    question: 'Can I integrate ChatFlow with my existing systems?',
    answer: 'Enterprise plans include API access, allowing you to integrate ChatFlow with your CRM, helpdesk, or other business systems. You can send messages programmatically, receive responses, and sync conversation data. Contact our sales team to discuss your integration needs.'
  },
  {
    category: 'Technical Questions',
    question: 'How accurate are the chatbot responses?',
    answer: 'Response accuracy depends on the quality and completeness of your uploaded documents. ChatFlow uses advanced AI to understand context and provide accurate answers. The more comprehensive and well-structured your documents are, the more accurate the responses will be. Most users see 85-95% accuracy rates.'
  },
  {
    category: 'Technical Questions',
    question: 'Can I train the chatbot on specific responses?',
    answer: 'Yes! The chatbot learns from your uploaded documents. To train it on specific responses, create a document (PDF or text file) with question-answer pairs, FAQs, or detailed explanations. Upload it to your chatbot, and it will use that information to answer similar questions.'
  },

  // Support & Troubleshooting
  {
    category: 'Support & Troubleshooting',
    question: 'What support options are available?',
    answer: 'Free plan users get basic email support. Pro and Enterprise plans include priority support with faster response times. Enterprise customers also get dedicated account management. You can also check our documentation, video tutorials, and community forum for self-service help.'
  },
  {
    category: 'Support & Troubleshooting',
    question: 'My chatbot is not responding. What should I do?',
    answer: 'If your chatbot isn\'t responding: 1) Check if your chatbot is active in the dashboard, 2) Verify your embed code is correctly installed, 3) Check your browser console for errors, 4) Ensure your API key is valid, 5) Contact support if the issue persists. Most issues are resolved quickly!'
  },
  {
    category: 'Support & Troubleshooting',
    question: 'Why is my document stuck in "processing" status?',
    answer: 'If a document is stuck processing: 1) Large files (over 5MB) may take 5-10 minutes, 2) Check your OpenAI API key is configured correctly, 3) Verify your Pinecone API key is set up, 4) Try deleting and re-uploading the document. If it\'s stuck for over 15 minutes, contact support.'
  },
  {
    category: 'Support & Troubleshooting',
    question: 'Can I export my chatbot conversations?',
    answer: 'Yes! You can export conversation data from the Analytics page. Enterprise plans include API access for programmatic data export. All conversation data is available in your dashboard, and you can download it as CSV or JSON files for analysis.'
  },
  {
    category: 'Support & Troubleshooting',
    question: 'How do I contact support?',
    answer: 'You can contact support through: 1) Email: support@chatflow.com (for all plans), 2) In-app support chat (Pro and Enterprise), 3) Help center documentation, 4) Video tutorials. Pro and Enterprise customers get priority response within 24 hours.'
  },

  // Billing & Account
  {
    category: 'Billing & Account',
    question: 'What payment methods do you accept?',
    answer: 'We accept all major credit cards (Visa, Mastercard, American Express) and debit cards. Enterprise customers can also pay via invoice. All payments are processed securely through Stripe. We don\'t store your payment information on our servers.'
  },
  {
    category: 'Billing & Account',
    question: 'When will I be charged?',
    answer: 'You\'ll be charged immediately when you upgrade from Free to a paid plan, or when your free trial ends. After that, you\'ll be charged monthly on the same date each month. Enterprise annual plans are billed yearly. You\'ll receive email notifications before charges.'
  },
  {
    category: 'Billing & Account',
    question: 'Can I cancel my subscription anytime?',
    answer: 'Yes! You can cancel your subscription at any time from your account settings. Your subscription will remain active until the end of your current billing period, and you\'ll continue to have access to all features until then. No cancellation fees or penalties.'
  },
  {
    category: 'Billing & Account',
    question: 'What happens to my chatbots if I cancel?',
    answer: 'If you cancel your subscription, your chatbots will stop working at the end of your billing period. However, all your data (chatbots, documents, conversations) will be saved for 30 days. You can reactivate your account within 30 days to restore everything. After 30 days, data may be permanently deleted.'
  },
  {
    category: 'Billing & Account',
    question: 'Can I have multiple users on one account?',
    answer: 'Currently, each account is for a single user. However, you can share chatbot embed codes with team members, and they can view conversations through the analytics dashboard. Enterprise plans include team collaboration features. Contact us if you need multi-user access.'
  },

  // Advanced Features
  {
    category: 'Advanced Features',
    question: 'Can I customize the chatbot\'s personality?',
    answer: 'Yes! You can customize the chatbot\'s tone, language, and personality in the Customize section. Set a friendly, professional, or casual tone. You can also customize the welcome message, response style, and how the chatbot handles questions it doesn\'t know.'
  },
  {
    category: 'Advanced Features',
    question: 'Does ChatFlow support voice or phone integration?',
    answer: 'Currently, ChatFlow supports text-based chat only. Voice and phone integrations are on our roadmap for Enterprise customers. If you need voice capabilities, contact our sales team to discuss custom solutions or early access to upcoming features.'
  },
  {
    category: 'Advanced Features',
    question: 'Can I set up automated workflows or triggers?',
    answer: 'Enterprise plans include API access that allows you to create custom workflows and triggers. You can integrate with Zapier, webhooks, or custom applications to trigger actions based on chatbot interactions. Contact our sales team to discuss your automation needs.'
  },
  {
    category: 'Advanced Features',
    question: 'How do I track chatbot performance?',
    answer: 'ChatFlow provides comprehensive analytics including: total conversations, messages per conversation, average response time, customer satisfaction scores, most asked questions, and response accuracy. Enterprise plans include advanced analytics with custom reports and data exports.'
  },
  {
    category: 'Advanced Features',
    question: 'Can I A/B test different chatbot configurations?',
    answer: 'Currently, you can manually test different configurations by creating multiple chatbots with different settings. Advanced A/B testing features are available for Enterprise customers. Contact our sales team to learn more about A/B testing capabilities.'
  }
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', ...Array.from(new Set(faqData.map(item => item.category)))];

  const filteredFAQs = faqData.filter(item => {
    const matchesSearch = item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-[#0a1929] text-white">
      {/* Header */}
      <div className="bg-[#0f2332] border-b border-teal-500/20 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <HelpCircle className="w-12 h-12 text-teal-400" />
            <h1 className="text-4xl md:text-5xl font-bold">Frequently Asked Questions</h1>
          </div>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Find answers to common questions about ChatFlow. Can't find what you're looking for? <Link to="/register" className="text-teal-400 hover:text-teal-300">Contact our support team</Link>.
          </p>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search FAQs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0f2332] border border-teal-500/20 text-white placeholder-gray-500 rounded-lg pl-12 pr-4 py-3 focus:outline-none focus:border-teal-500"
            />
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                selectedCategory === category
                  ? 'bg-teal-500 text-white'
                  : 'bg-[#0f2332] text-gray-300 border border-teal-500/20 hover:border-teal-500/50'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* FAQ List */}
        <div className="space-y-4">
          {filteredFAQs.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <p>No FAQs found matching your search.</p>
              <p className="text-sm mt-2">Try a different search term or category.</p>
            </div>
          ) : (
            filteredFAQs.map((faq, index) => (
              <div
                key={index}
                className="bg-[#0f2332] border border-teal-500/20 rounded-xl overflow-hidden hover:border-teal-500/50 transition-colors"
              >
                <button
                  onClick={() => toggleFAQ(index)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left hover:bg-[#0a1929]/50 transition-colors"
                >
                  <span className="font-semibold text-lg text-white pr-4">{faq.question}</span>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-xs text-teal-400 bg-teal-500/10 px-2 py-1 rounded">
                      {faq.category}
                    </span>
                    {openIndex === index ? (
                      <ChevronUp className="w-5 h-5 text-teal-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </button>
                {openIndex === index && (
                  <div className="px-6 pb-5 border-t border-teal-500/20">
                    <p className="text-gray-300 leading-relaxed mt-4 whitespace-pre-line">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Still have questions */}
        <div className="mt-16 bg-gradient-to-br from-teal-500/10 to-emerald-500/10 border border-teal-500/30 rounded-2xl p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Still have questions?</h2>
          <p className="text-gray-400 mb-6">
            Can't find the answer you're looking for? Our support team is here to help.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="px-6 py-3 bg-teal-500 text-white rounded-lg font-semibold hover:bg-teal-600 transition-colors"
            >
              Contact Support
            </Link>
            <Link
              to="/register"
              className="px-6 py-3 bg-[#0f2332] border border-teal-500/30 text-white rounded-lg font-semibold hover:border-teal-500/50 transition-colors"
            >
              Start Free Trial
            </Link>
          </div>
        </div>
      </div>

      {/* Footer spacing */}
      <div className="h-20"></div>
    </div>
  );
}

