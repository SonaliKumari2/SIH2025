import { useState } from 'react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import SectionHeader from '../components/ui/SectionHeader';
import FAQ from '../components/ui/FAQ';
import { apiClient } from '../services/api';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    school: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const handleChange = e => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      await apiClient.post('/contact', formData);
      setSubmitStatus('success');
      setFormData({
        name: '',
        email: '',
        school: '',
        message: '',
      });
    } catch (error) {
      setSubmitStatus('error');
      console.error('Contact form error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const faqItems = [
    {
      question: 'How do I get started with EcoQuest?',
      answer:
        'Simply request a demo through our contact form, and our team will reach out to schedule a personalized demonstration of the platform for your school or organization.',
    },
    {
      question: 'Is EcoQuest free for schools?',
      answer:
        'Yes! Our basic features are completely free for educational institutions. We also offer premium features for schools that want advanced analytics and custom integrations.',
    },
    {
      question: 'How accurate is the carbon tracking?',
      answer:
        'Our calculations are based on scientific research and industry standards, providing accurate estimates of environmental impact. We continuously update our algorithms with the latest data.',
    },
    {
      question: 'Can EcoQuest integrate with our existing systems?',
      answer:
        'Yes, we offer API integrations and can work with most school management systems, learning management platforms, and student information systems.',
    },
    {
      question: 'What kind of support do you provide?',
      answer:
        'We provide comprehensive support including training sessions, documentation, and dedicated account management for larger institutions.',
    },
    {
      question: 'How long does it take to implement EcoQuest?',
      answer:
        'Implementation typically takes 2-4 weeks depending on the size of your institution and any custom integrations required.',
    },
  ];

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <SectionHeader
          title="Get in Touch"
          description="Ready to bring EcoQuest to your school or organization? We'd love to hear from you."
          className="mb-16"
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <section aria-labelledby="form-heading">
            <Card id="contact-form">
              <h2
                id="form-heading"
                className="text-2xl font-semibold text-neutral-900 mb-6"
              >
                Request a Demo
              </h2>

              {submitStatus === 'success' && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-green-800">
                    Thank you for your interest! We'll get back to you within 24
                    hours to schedule your demo.
                  </p>
                </div>
              )}

              {submitStatus === 'error' && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-800">
                    Sorry, there was an error submitting your request. Please
                    try again or contact us directly.
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-neutral-700 mb-2"
                  >
                    Full Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="input"
                    placeholder="Your full name"
                    aria-describedby="name-error"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-neutral-700 mb-2"
                  >
                    Email Address *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="input"
                    placeholder="your.email@school.in"
                    aria-describedby="email-error"
                  />
                </div>

                <div>
                  <label
                    htmlFor="school"
                    className="block text-sm font-medium text-neutral-700 mb-2"
                  >
                    School/College/Organization *
                  </label>
                  <input
                    type="text"
                    id="school"
                    name="school"
                    value={formData.school}
                    onChange={handleChange}
                    required
                    className="input"
                    placeholder="Your school or organization name"
                    aria-describedby="school-error"
                  />
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="block text-sm font-medium text-neutral-700 mb-2"
                  >
                    Message *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={6}
                    className="input resize-none"
                    placeholder="Tell us about your interest in EcoQuest, your school's sustainability goals, or any questions you have..."
                    aria-describedby="message-error"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  loading={isSubmitting}
                  className="w-full"
                  size="lg"
                >
                  {isSubmitting ? 'Sending Request...' : 'Request Demo'}
                </Button>
              </form>
            </Card>
          </section>

          {/* Contact Information & FAQ */}
          <div className="space-y-8">
            {/* Contact Information */}
            <Card>
              <h2 className="text-2xl font-semibold text-neutral-900 mb-6">
                Contact Information
              </h2>
              <div className="space-y-6">
                <div className="flex items-start">
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mr-4 flex-shrink-0">
                    <svg
                      className="w-6 h-6 text-primary-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900 mb-1">
                      Email
                    </h3>
                    <p className="text-neutral-600">hello@ecoquest.in</p>
                    <p className="text-neutral-600">support@ecoquest.in</p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mr-4 flex-shrink-0">
                    <svg
                      className="w-6 h-6 text-primary-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900 mb-1">
                      Phone
                    </h3>
                    <p className="text-neutral-600">+91 98765 43210</p>
                    <p className="text-sm text-neutral-500">
                      Mon-Fri 9AM-6PM IST
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mr-4 flex-shrink-0">
                    <svg
                      className="w-6 h-6 text-primary-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900 mb-1">
                      Office
                    </h3>
                    <p className="text-neutral-600">123 Green Avenue</p>
                    <p className="text-neutral-600">New Delhi, Delhi 110001</p>
                  </div>
                </div>
              </div>
            </Card>

            {/* FAQ Section */}
            <Card>
              <h2 className="text-2xl font-semibold text-neutral-900 mb-6">
                Frequently Asked Questions
              </h2>
              <FAQ items={faqItems} />
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
