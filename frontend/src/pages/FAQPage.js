import React from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-gray-50" data-testid="faq-page">
      <div className="bg-white border-b py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">Frequently Asked Questions</h1>
          <p className="text-gray-600">Find answers to common questions about our digital resources and services.</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-12">
        <Accordion type="single" collapsible className="space-y-4">
          {faqs.map((faq, idx) => (
            <AccordionItem key={idx} value={`item-${idx}`} className="bg-white rounded-xl shadow-sm border">
              <AccordionTrigger className="px-6 py-4 text-left font-semibold hover:no-underline">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4 text-gray-600">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <div className="mt-12 bg-indigo-50 rounded-xl p-8 text-center">
          <h3 className="text-xl font-semibold mb-2">Still have questions?</h3>
          <p className="text-gray-600 mb-4">We're here to help! Contact us anytime.</p>
          <a href="mailto:support@churchfiles.online" className="text-indigo-600 font-medium hover:underline">
            support@churchfiles.online
          </a>
        </div>
      </div>
    </div>
  );
}

const faqs = [
  {
    question: "How do I download my purchased resources?",
    answer: "After completing your purchase, you'll receive an email with download links. You can also access your downloads anytime from your dashboard by signing in to your account."
  },
  {
    question: "What file formats are included?",
    answer: "Most resources include multiple formats such as PDF, DOCX, and sometimes audio files. The specific formats are listed on each product page."
  },
  {
    question: "How long do I have access to my downloads?",
    answer: "Once purchased, you have 30 days to download your files with up to 5 download attempts. However, once downloaded, the files are yours to keep forever."
  },
  {
    question: "Can I use these resources in my church?",
    answer: "Yes! All resources are licensed for use within your church or ministry. You may use them for teaching, printing handouts for your congregation, and internal use."
  },
  {
    question: "What payment methods do you accept?",
    answer: "We accept all major credit and debit cards including Visa, Mastercard, and American Express. We also support GCash and PayMaya through our payment processor."
  },
  {
    question: "Do you offer refunds?",
    answer: "Due to the digital nature of our products, we generally don't offer refunds after download. However, if you experience any issues with your purchase, please contact us and we'll do our best to help."
  },
  {
    question: "How do memberships work?",
    answer: "Memberships give you unlimited access to our resource library for the duration of your subscription. You can download as many resources as you like while your membership is active."
  },
  {
    question: "Can I share my account with others?",
    answer: "Your account is for individual use only. If multiple people in your church need access, please contact us about our church licensing options."
  },
];
