import { Link } from 'react-router-dom';
import { useState } from 'react';
import { 
  Upload, 
  Brain, 
  Code, 
  BarChart3, 
  Smartphone, 
  Lock,
  Check,
  Star,
  Play,
  ArrowRight,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  Building2
} from 'lucide-react';
import { ChatWidget } from '../components/ChatWidget';

export function Landing() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#0a1929] text-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-[#0a1929]/95 backdrop-blur-md z-50 border-b border-teal-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-teal-400 to-emerald-500 rounded-lg flex items-center justify-center transform rotate-45">
                <div className="w-4 h-4 bg-white rounded-sm transform -rotate-45"></div>
              </div>
              <span className="text-xl font-bold text-white">ChatFlow</span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-6">
              <div className="relative group">
                <button className="flex items-center gap-1 text-gray-300 hover:text-white transition-colors">
                  <Building2 className="w-4 h-4" />
                  Solutions
                  <ChevronDown className="w-4 h-4" />
                </button>
                <div className="absolute top-full left-0 mt-2 w-48 bg-[#0f2332] border border-teal-500/20 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                  <div className="p-2">
                    <Link to="/register" className="block px-4 py-2 rounded hover:bg-teal-500/10 text-gray-300 hover:text-white">For Businesses</Link>
                    <Link to="/register" className="block px-4 py-2 rounded hover:bg-teal-500/10 text-gray-300 hover:text-white">For Developers</Link>
                    <Link to="/register" className="block px-4 py-2 rounded hover:bg-teal-500/10 text-gray-300 hover:text-white">Enterprise</Link>
                  </div>
                </div>
              </div>
              
              <button 
                onClick={() => scrollToSection('pricing')}
                className="flex items-center gap-1 px-4 py-2 bg-teal-500/20 text-teal-400 rounded-lg hover:bg-teal-500/30 transition-colors"
              >
                Pricing
                <ChevronDown className="w-4 h-4" />
              </button>
              
              <button 
                onClick={() => scrollToSection('features')}
                className="text-gray-300 hover:text-white transition-colors"
              >
                Features
              </button>
              
              <Link 
                to="/faq"
                className="text-gray-300 hover:text-white transition-colors"
              >
                FAQ
              </Link>
            </div>

            {/* Right Actions */}
            <div className="hidden md:flex items-center gap-4">
              <Link 
                to="/register" 
                className="px-4 py-2 bg-teal-500 text-white rounded-lg font-medium hover:bg-teal-600 transition-colors flex items-center gap-2"
              >
                Create
                <ChevronDown className="w-4 h-4" />
              </Link>
              <Link to="/login" className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center text-white font-semibold hover:bg-purple-700 transition-colors">
                A
              </Link>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-gray-300 hover:text-white transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile menu */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-teal-500/20 mt-4 pt-4 pb-4">
              <div className="flex flex-col space-y-4">
                <button onClick={() => scrollToSection('features')} className="text-left text-gray-300 hover:text-white transition-colors py-2">
                  Features
                </button>
                <button onClick={() => scrollToSection('pricing')} className="text-left text-gray-300 hover:text-white transition-colors py-2">
                  Pricing
                </button>
                <Link to="/login" className="text-gray-300 hover:text-white transition-colors py-2">
                  Login
                </Link>
                <Link 
                  to="/register" 
                  className="bg-teal-500 text-white px-6 py-3 rounded-lg font-medium text-center"
                >
                  Get Started
                </Link>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 min-h-screen flex items-center">
        <div className="max-w-7xl mx-auto w-full">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            {/* Left Image */}
            <div className="lg:col-span-4 hidden lg:block">
              <div className="relative transform -rotate-3 hover:rotate-0 transition-transform duration-300">
                <div className="absolute inset-0 bg-gradient-to-br from-teal-500/20 to-emerald-500/20 rounded-2xl blur-xl"></div>
                <div className="relative bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-8 border border-teal-500/30 shadow-2xl">
                  <div className="aspect-square bg-gradient-to-br from-blue-600 to-indigo-800 rounded-xl flex items-center justify-center">
                    <Brain className="w-24 h-24 text-blue-400 opacity-50" />
                  </div>
                </div>
              </div>
            </div>

            {/* Center Content */}
            <div className="lg:col-span-4 text-center">
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-4 leading-tight">
                Your AI Chatbot
                <span className="block text-teal-400 mt-2">Powered by AI</span>
              </h1>
              
              <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto leading-relaxed">
                Generate smart chatbots, automate customer support, and engage users instantly. The all-in-one platform for businesses and creators.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
                <Link
                  to="/register"
                  className="px-8 py-4 bg-teal-500 text-white rounded-lg font-semibold text-lg hover:bg-teal-600 transition-all transform hover:scale-105 flex items-center gap-2 shadow-lg shadow-teal-500/50"
                >
                  Start Designing Now
                  <Sparkles className="w-5 h-5" />
                </Link>
                <button
                  onClick={() => scrollToSection('demo')}
                  className="px-8 py-4 bg-transparent border-2 border-gray-600 text-white rounded-lg font-semibold text-lg hover:border-teal-500 hover:text-teal-400 transition-all flex items-center gap-2"
                >
                  <Play className="w-5 h-5" />
                  Watch Demo
                </button>
              </div>

              {/* Social Proof */}
              <div className="flex items-center justify-center gap-4 mb-4">
                <div className="flex -space-x-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 border-2 border-[#0a1929] flex items-center justify-center text-xs font-bold">A</div>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 border-2 border-[#0a1929] flex items-center justify-center text-xs font-bold">B</div>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 border-2 border-[#0a1929] flex items-center justify-center text-xs font-bold">C</div>
                </div>
                <p className="text-gray-400 text-sm">
                  Join over <span className="text-teal-400 font-semibold">10,000+</span> happy creators bringing their ideas to life
                </p>
              </div>
            </div>

            {/* Right Image */}
            <div className="lg:col-span-4 hidden lg:block">
              <div className="relative transform rotate-3 hover:rotate-0 transition-transform duration-300">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-2xl blur-xl"></div>
                <div className="relative bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-8 border border-teal-500/30 shadow-2xl">
                  <div className="aspect-square bg-gradient-to-br from-emerald-600 to-teal-800 rounded-xl flex items-center justify-center">
                    <Code className="w-24 h-24 text-emerald-400 opacity-50" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-[#0f2332]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Everything You Need to
              <span className="block text-teal-400">Automate Support</span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Powerful features designed to save time and delight customers
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: Upload, title: "Upload Your FAQ Instantly", desc: "Simply upload PDFs or text files. Our AI extracts and processes your content automatically.", color: "from-purple-500 to-purple-600" },
              { icon: Brain, title: "Smart AI Responses", desc: "Powered by GPT-4, your chatbot understands context and provides accurate, helpful answers.", color: "from-blue-500 to-blue-600" },
              { icon: Code, title: "One Line Embed", desc: "Add to any website with a single line of code. Works seamlessly on Shopify, WordPress, React.", color: "from-indigo-500 to-indigo-600" },
              { icon: BarChart3, title: "Analytics Dashboard", desc: "Track conversations, satisfaction scores, and identify common questions. Make data-driven improvements.", color: "from-green-500 to-green-600" },
              { icon: Smartphone, title: "Mobile-Friendly Widget", desc: "Beautiful, responsive chat widget that works perfectly on all devices.", color: "from-pink-500 to-pink-600" },
              { icon: Lock, title: "Enterprise Security", desc: "GDPR compliant, end-to-end encryption, and SOC 2 certified. Your data is always secure.", color: "from-red-500 to-red-600" },
            ].map((feature, index) => (
              <div key={index} className="bg-[#0a1929] p-8 rounded-2xl border border-teal-500/20 hover:border-teal-500/50 transition-all transform hover:-translate-y-2">
                <div className={`w-14 h-14 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center mb-6`}>
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-3">{feature.title}</h3>
                <p className="text-gray-400 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Video Section */}
      <section id="demo" className="py-20 px-4 sm:px-6 lg:px-8 bg-[#0a1929]">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            See ChatFlow in
            <span className="block text-teal-400">Action</span>
          </h2>
          <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto">
            Watch how easy it is to create and deploy your AI chatbot in minutes
          </p>

          <div className="relative rounded-2xl overflow-hidden shadow-2xl mb-8 bg-[#0f2332] aspect-video max-w-4xl mx-auto border border-teal-500/30">
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-teal-600 to-emerald-600">
              <div className="text-center text-white p-8">
                <div className="w-20 h-20 mx-auto mb-6 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <Play className="w-10 h-10 ml-1" />
                </div>
                <p className="text-xl font-semibold mb-2">Demo Video</p>
                <p className="text-sm opacity-90">Replace with your YouTube video embed</p>
              </div>
            </div>
          </div>

          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-teal-500 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-teal-600 transition-all transform hover:scale-105"
          >
            Get Started Free
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#0f2332]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Loved by Businesses
              <span className="block text-teal-400">Everywhere</span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Join thousands of companies automating their customer support
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { name: "Sarah Chen", role: "E-commerce Owner, StyleHub", text: "ChatFlow cut our support tickets by 70%. The setup was literally 5 minutes, and our customers love the instant responses." },
              { name: "Marcus Johnson", role: "Founder, CloudSync", text: "As a SaaS founder, I needed something that works out of the box. ChatFlow delivered. The analytics help us understand our users better." },
              { name: "Emily Rodriguez", role: "Operations Manager, TechFlow", text: "The mobile widget is perfect for our customers. We've seen a 50% reduction in support emails, and our team can focus on complex issues." },
            ].map((testimonial, index) => (
              <div key={index} className="bg-[#0a1929] p-8 rounded-2xl border border-teal-500/20">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-300 mb-6 leading-relaxed">"{testimonial.text}"</p>
                <div>
                  <div className="font-bold text-white">{testimonial.name}</div>
                  <div className="text-gray-400 text-sm">{testimonial.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 bg-[#0a1929]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Simple, Transparent
              <span className="block text-teal-400">Pricing</span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Choose the plan that fits your business. All plans include a 14-day free trial.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Free Plan */}
            <div className="bg-[#0f2332] p-8 rounded-2xl border border-teal-500/20">
              <div className="mb-6">
                <h3 className="text-2xl font-bold mb-2">Free</h3>
                <div className="flex items-baseline">
                  <span className="text-5xl font-bold">$0</span>
                  <span className="text-gray-400 ml-2">/month</span>
                </div>
              </div>
              <ul className="space-y-4 mb-8">
                {['1 chatbot', '10 documents per chatbot', '1,000 messages/month', 'Basic support'].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-teal-400 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-300">{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/register"
                className="block w-full text-center bg-[#0a1929] border border-teal-500/30 text-white px-6 py-3 rounded-lg font-semibold hover:bg-teal-500/10 transition-colors"
              >
                Start Free
              </Link>
            </div>

            {/* Pro Plan - Most Popular */}
            <div className="bg-[#0f2332] p-8 rounded-2xl border-2 border-teal-500 relative transform scale-105">
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className="bg-teal-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
                  Most Popular
                </span>
              </div>
              <div className="mb-6">
                <h3 className="text-2xl font-bold mb-2">Pro</h3>
                <div className="flex items-baseline">
                  <span className="text-5xl font-bold">$49</span>
                  <span className="text-gray-400 ml-2">/month</span>
                </div>
              </div>
              <ul className="space-y-4 mb-8">
                {['5 chatbots', '50 documents per chatbot', '10,000 messages/month', 'Priority support', 'Custom branding'].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-teal-400 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-300">{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/register"
                className="block w-full text-center bg-teal-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-teal-600 transition-all transform hover:scale-105"
              >
                Start Free Trial
              </Link>
            </div>

            {/* Enterprise Plan */}
            <div className="bg-[#0f2332] p-8 rounded-2xl border border-teal-500/20">
              <div className="mb-6">
                <h3 className="text-2xl font-bold mb-2">Enterprise</h3>
                <div className="flex items-baseline">
                  <span className="text-5xl font-bold">$199</span>
                  <span className="text-gray-400 ml-2">/month</span>
                </div>
              </div>
              <ul className="space-y-4 mb-8">
                {['Unlimited chatbots', 'Unlimited documents', 'Unlimited messages', 'Priority support', 'Advanced analytics', 'API access'].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-teal-400 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-300">{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/register"
                className="block w-full text-center bg-[#0a1929] border border-teal-500/30 text-white px-6 py-3 rounded-lg font-semibold hover:bg-teal-500/10 transition-colors"
              >
                Contact Sales
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Preview Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#0f2332]">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Common Questions
              <span className="block text-teal-400">Answered</span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Quick answers to the most frequently asked questions
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {[
              {
                question: 'How do I get started?',
                answer: 'Sign up for free, create your chatbot, upload your FAQ documents, and get your embed code. The entire setup takes less than 5 minutes!'
              },
              {
                question: 'Do I need coding skills?',
                answer: 'No coding required! ChatFlow is designed for non-technical users. Just upload your documents and copy-paste the embed code.'
              },
              {
                question: 'What documents can I upload?',
                answer: 'You can upload PDF files, text files, or add website URLs. ChatFlow automatically processes and extracts information from your content.'
              },
              {
                question: 'Is there a free plan?',
                answer: 'Yes! Our Free plan includes 1 chatbot, 10 documents, and 1,000 messages per month. Perfect for getting started with no credit card required.'
              },
              {
                question: 'How secure is my data?',
                answer: 'Very secure! We use end-to-end encryption, GDPR compliance, and SOC 2 certification. Your data is never shared with third parties.'
              },
              {
                question: 'Can I customize the chatbot?',
                answer: 'Absolutely! Customize colors, position, welcome message, tone, and more. All changes are applied instantly to your live chatbot.'
              }
            ].map((faq, index) => (
              <div key={index} className="bg-[#0a1929] p-6 rounded-xl border border-teal-500/20 hover:border-teal-500/50 transition-colors">
                <h3 className="font-semibold text-lg mb-2 text-white">{faq.question}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link
              to="/faq"
              className="inline-flex items-center gap-2 text-teal-400 hover:text-teal-300 font-semibold transition-colors"
            >
              View All FAQs
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-teal-600 to-emerald-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Ready to Automate Your Support?
          </h2>
          <p className="text-xl text-white/90 mb-10 max-w-2xl mx-auto">
            Join 10K+ businesses saving hours daily with ChatFlow. No credit card required.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-white text-teal-600 px-10 py-5 rounded-lg font-bold text-xl hover:shadow-2xl transition-all transform hover:scale-105"
          >
            Create Your First Bot
            <ArrowRight className="w-6 h-6" />
          </Link>
        </div>
      </section>

      {/* Chat Widget */}
      <ChatWidget 
        apiKey="c57f062f8ae2ff426ee57a171b7c365176257f34f51308775931e03789e673e1"
        chatbotName="ChatFlow Assistant"
      />

      {/* Footer */}
      <footer className="bg-[#0a1929] border-t border-teal-500/20 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-teal-400 to-emerald-500 rounded-lg flex items-center justify-center transform rotate-45">
                  <div className="w-4 h-4 bg-white rounded-sm transform -rotate-45"></div>
                </div>
                <span className="text-xl font-bold text-white">ChatFlow</span>
              </div>
              <p className="text-gray-400">
                AI chatbots that work instantly. No coding required.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-white">Product</h4>
              <ul className="space-y-2 text-gray-400">
                <li><button onClick={() => scrollToSection('features')} className="hover:text-teal-400 transition-colors">Features</button></li>
                <li><button onClick={() => scrollToSection('pricing')} className="hover:text-teal-400 transition-colors">Pricing</button></li>
                <li><Link to="/faq" className="hover:text-teal-400 transition-colors">FAQ</Link></li>
                <li><Link to="/register" className="hover:text-teal-400 transition-colors">Get Started</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-white">Company</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-teal-400 transition-colors">About</a></li>
                <li><a href="#" className="hover:text-teal-400 transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-teal-400 transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-white">Legal</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-teal-400 transition-colors">Privacy</a></li>
                <li><a href="#" className="hover:text-teal-400 transition-colors">Terms</a></li>
                <li><a href="#" className="hover:text-teal-400 transition-colors">Security</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-teal-500/20 pt-8 text-center text-gray-400">
            <p>&copy; 2024 ChatFlow. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
