"use client";

import { useState } from "react";
import Link from "next/link";
import {
  IconChevronDown,
  IconHelpCircle,
  IconSearch,
  IconPhone,
} from "@tabler/icons-react";

const faqCategories = [
  {
    id: "general",
    label: "General",
  },
  {
    id: "help",
    label: "Finding Help",
  },
  {
    id: "volunteer",
    label: "Volunteers",
  },
  {
    id: "organization",
    label: "Organizations",
  },
  {
    id: "safety",
    label: "Safety & Emergency",
  },
];

const faqs = [
  {
    id: 1,
    category: "general",
    question: "What is HPBD?",
    answer:
      "HPBD is a community assistance platform that helps people find nearby emergency services, volunteers, organizations, blood donors, hospitals, pharmacies, and other sources of support.",
  },
  {
    id: 2,
    category: "general",
    question: "Is HPBD available throughout Bangladesh?",
    answer:
      "HPBD is designed to connect people with services across Bangladesh. Available providers depend on the locations and organizations registered on the platform.",
  },
  {
    id: 3,
    category: "help",
    question: "How can I find help near me?",
    answer:
      "Go to the Find Help page, select the type of help you need, choose your division, district, and upazila, then search for available service providers.",
  },
  {
    id: 4,
    category: "help",
    question: "What types of help can I find?",
    answer:
      "You can find police stations, fire and rescue services, hospitals and ambulances, doctors and clinics, blood banks and donors, pharmacies, emergency transport, disaster rescue services, volunteers, and organizations.",
  },
  {
    id: 5,
    category: "help",
    question: "Can I contact a service provider directly?",
    answer:
      "Yes. Depending on the provider type, you may be able to call a volunteer, donor, or service provider directly. Organization profiles may provide additional information and help-request options.",
  },
  {
    id: 6,
    category: "volunteer",
    question: "How can I become a volunteer?",
    answer:
      "You can register as a volunteer and complete your volunteer profile with your location, skills, availability, and the types of assistance you can provide.",
  },
  {
    id: 7,
    category: "volunteer",
    question: "What types of assistance can volunteers provide?",
    answer:
      "Volunteers can offer assistance such as first aid, medical support, blood donation, emergency transport, disaster rescue, and community support.",
  },
  {
    id: 8,
    category: "organization",
    question: "How can an organization join HelpConnect?",
    answer:
      "Organizations can register through the organization registration process and provide their organization details, services, registration information, and verification documents.",
  },
  {
    id: 9,
    category: "organization",
    question: "Are organizations verified?",
    answer:
      "Organizations may go through a verification process before receiving verified status. Verification helps users identify organizations that have been reviewed by the platform.",
  },
  {
    id: 10,
    category: "safety",
    question: "What should I do in a serious emergency?",
    answer:
      "If you or someone nearby is in immediate danger or needs urgent emergency assistance, contact official emergency services directly. In Bangladesh, call 999.",
  },
  {
    id: 11,
    category: "safety",
    question: "Should I rely on HelpConnect instead of emergency services?",
    answer:
      "No. HelpConnect is designed to help you discover and connect with available support. It does not replace official emergency services. For immediate danger, contact the appropriate emergency service directly.",
  },
  {
    id: 12,
    category: "safety",
    question: "Is my personal information safe?",
    answer:
      "HelpConnect is designed to protect user privacy and avoid unnecessarily exposing sensitive personal information. Always share only the information required to request or provide assistance.",
  },
];

export default function FAQPage() {
  const [activeCategory, setActiveCategory] = useState("general");
  const [openFaq, setOpenFaq] = useState(null);
  const [search, setSearch] = useState("");

  const filteredFaqs = faqs.filter((faq) => {
    const matchesCategory = faq.category === activeCategory;

    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      !searchText ||
      faq.question.toLowerCase().includes(searchText) ||
      faq.answer.toLowerCase().includes(searchText);

    return matchesCategory && matchesSearch;
  });

  return (
    <main className="min-h-screen bg-white">
      {/* Hero */}
      <section className="border-b border-slate-100">
        <div className="container py-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center bg-primary/10 text-primary">
            <IconHelpCircle size={28} stroke={1.7} />
          </div>

          {/* <p className="mt-6 font-medium text-primary">
            Help Center
          </p> */}

          <h1 className="mt-5 text-4xl font-medium tracking-tight text-slate-900 sm:text-5xl">
            Frequently Asked Questions
          </h1>

          
        </div>
      </section>

      {/* FAQ Content */}
      <section className="container py-16">
        <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
          {/* Categories */}
          <aside>
            <h2 className="font-medium text-slate-900">
              Categories
            </h2>

            <div className="mt-4 flex flex-col border border-slate-200">
              {faqCategories.map((category) => {
                const active = activeCategory === category.id;

                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => {
                      setActiveCategory(category.id);
                      setOpenFaq(null);
                    }}
                    className={`border-b border-slate-100 px-4 py-3 text-left font-medium transition last:border-b-0 ${
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-slate-600 hover:bg-slate-50 hover:text-primary"
                    }`}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Questions */}
          <div>
            <div className="mb-5">
              <p className="text-primary">
                {faqCategories.find(
                  (item) => item.id === activeCategory
                )?.label}
              </p>

              <h2 className="mt-1 text-2xl font-medium text-slate-900">
                Common questions
              </h2>
            </div>

            <div className="border-t border-slate-200">
              {filteredFaqs.length > 0 ? (
                filteredFaqs.map((faq) => {
                  const isOpen = openFaq === faq.id;

                  return (
                    <div
                      key={faq.id}
                      className="border-b border-slate-200"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setOpenFaq(isOpen ? null : faq.id)
                        }
                        className="flex w-full items-center justify-between gap-6 py-5 text-left"
                      >
                        <span className="font-medium text-slate-800">
                          {faq.question}
                        </span>

                        <IconChevronDown
                          size={20}
                          stroke={1.7}
                          className={`shrink-0 text-slate-400 transition-transform ${
                            isOpen ? "rotate-180 text-primary" : ""
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div className="pb-5 pr-10 leading-7 text-slate-500">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="border border-slate-200 py-16 text-center">
                  <IconSearch
                    size={30}
                    stroke={1.5}
                    className="mx-auto text-slate-300"
                  />

                  <h3 className="mt-4 font-medium text-slate-800">
                    No questions found
                  </h3>

                  <p className="mt-2 text-slate-500">
                    Try searching with a different keyword.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Emergency CTA */}
      <section className="border-t border-slate-100 bg-slate-50">
        <div className="container py-16">
          <div className="flex flex-col items-start justify-between gap-6 border border-slate-200 bg-white p-8 md:flex-row md:items-center">
            <div>
              <p className="font-medium text-primary">
                Need immediate help?
              </p>

              <h2 className="mt-2 text-2xl font-medium text-slate-900">
                For serious emergencies, call 999.
              </h2>

              <p className="mt-2 leading-7 text-slate-500">
                HPBD does not replace official emergency services.
              </p>
            </div>

            <a
              href="tel:999"
              className="flex h-11 shrink-0 items-center gap-2 bg-primary px-6 font-medium text-white transition hover:bg-primary/90"
            >
              <IconPhone size={18} stroke={1.8} />
              Call 999
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}