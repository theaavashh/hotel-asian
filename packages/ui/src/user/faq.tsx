'use client';

import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface FAQItem {
  id: number;
  question: string;
  answer: string;
}

const faqData: FAQItem[] = [
  {
    id: 1,
    question: "What can I do with your platform?",
    answer: "Our platform offers comprehensive financial management tools including expense tracking, budget planning, investment monitoring, and financial goal setting to help you take control of your finances."
  },
  {
    id: 2,
    question: "Is my financial data safe and secure?",
    answer: "Absolutely. We use industry-standard encryption and multi-factor authentication to keep your personal and financial information protected at all times."
  },
  {
    id: 3,
    question: "Do I need to connect my bank accounts to use this app?",
    answer: "While connecting your bank accounts provides the most comprehensive experience, you can still use many features of the app without connecting them. You can manually input your financial data."
  },
  {
    id: 4,
    question: "Can I set financial goals and monitor progress?",
    answer: "Yes! Our platform allows you to set personalized financial goals, track your progress with visual indicators, and receive notifications when you reach important milestones."
  },
  {
    id: 5,
    question: "What platforms is this app available on?",
    answer: "Our app is available on iOS, Android, and web platforms. You can access your financial data seamlessly across all devices with automatic synchronization."
  }
];

export default function FAQ() {
  const [openItems, setOpenItems] = useState<Set<number>>(new Set([2]));

  const toggleItem = (id: number) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(id)) {
      newOpenItems.delete(id);
    } else {
      newOpenItems.add(id);
    }
    setOpenItems(newOpenItems);
  };

  const isOpen = (id: number) => openItems.has(id);

  return (
    <div className="min-h-screen bg-white py-16 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Simple responsive layout using block and flex */}
        <div className="block lg:flex gap-8">
          
          {/* Left Section: FAQ List */}
          <div className="w-full lg:w-[60%]">
            {/* Header */}
            <div className="mb-12">
              <h1 className="text-4xl lg:text-5xl font-bold text-black mb-4">
                Frequently Asked Questions
              </h1>
              <p className="text-lg text-black">
                These are the questions we hear more often.
              </p>
            </div>

            {/* FAQ Items */}
            <div className="space-y-0 px-10">
              {faqData.map((item, index) => (
                <div key={item.id}>
                  {/* Question Item */}
                  <div 
                    className="py-6 cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => toggleItem(item.id)}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-black pr-8">
                        {item.question}
                      </h3>
                      <div className="flex-shrink-0">
                        {isOpen(item.id) ? (
                          <X className="w-5 h-5 text-gray-600" />
                        ) : (
                          <Plus className="w-5 h-5 text-gray-600" />
                        )}
                      </div>
                    </div>
                    
                    {/* Answer */}
                    <AnimatePresence>
                      {isOpen(item.id) && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          <p className="text-base text-gray-600 mt-4 pr-8 leading-relaxed">
                            {item.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  
                  {/* Divider Line */}
                  {index < faqData.length - 1 && (
                    <div className="border-t border-gray-200"></div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right Section: Contact Box */}
          <div className="w-full lg:w-[40%]">
            <div className="bg-gray-100 rounded-lg shadow-sm p-8 h-fit">
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                Don't see the answer you need?
              </h2>
              <p className="text-gray-600 mb-8 leading-relaxed">
                That's ok. Just drop a message and we will get back to you ASAP.
              </p>
              <button className="w-full bg-black text-white font-medium py-3 px-6 rounded-lg hover:bg-gray-800 transition-colors">
                Contact us
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}