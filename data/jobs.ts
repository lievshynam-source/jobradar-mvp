import type { Job } from "@/types";

export const jobs: Job[] = [
  {
    id: 1, title: "Senior Product Designer", company: "Mistral AI", location: "Paris",
    pattern: "product-office", companyType: "startup", workSetup: "hybrid",
    keywords: ["AI", "design systems", "product strategy"], language: ["English-speaking", "French-speaking"],
    checkBeforeApplying: "Ask how design partners with the model and research teams.",
  },
  {
    id: 2, title: "Product Designer", company: "Alan", location: "Paris",
    pattern: "product-office", companyType: "scaleup", workSetup: "remote",
    keywords: ["SaaS", "design systems"], language: ["English-speaking", "French-speaking"],
    checkBeforeApplying: "Confirm the expected balance of discovery and delivery work.",
  },
  {
    id: 3, title: "UX Designer", company: "Photoroom", location: "Paris",
    pattern: "product-office", companyType: "scaleup", workSetup: "on-site",
    keywords: ["AI", "product strategy"], language: ["English-speaking"],
    checkBeforeApplying: "Check whether the role focuses on mobile, web, or both.",
  },
  {
    id: 4, title: "Head of Engineering", company: "Hugging Face", location: "Paris",
    pattern: "leadership-tech", companyType: "scaleup", workSetup: "remote",
    keywords: ["AI", "leadership", "equity"], language: ["English-speaking"],
    checkBeforeApplying: "Clarify team scope, reporting lines, and equity terms.",
  },
  {
    id: 5, title: "CTO — Applied AI", company: "Mistral AI", location: "Paris",
    pattern: "leadership-tech", companyType: "startup", workSetup: "hybrid",
    keywords: ["AI", "fundraising", "leadership", "equity"], language: ["English-speaking", "French-speaking"],
    checkBeforeApplying: "Confirm the mandate, runway, and founder responsibilities.",
  },
  {
    id: 6, title: "Product Director", company: "Alan", location: "Paris",
    pattern: "leadership-tech", companyType: "scaleup", workSetup: "hybrid",
    keywords: ["SaaS", "leadership"], language: ["English-speaking", "French-speaking"],
    checkBeforeApplying: "Ask which outcomes and teams this director will own.",
  },
  {
    id: 7, title: "Barista", company: "Café République", location: "Paris",
    pattern: "hospitality-local", placeType: "café", workingTime: ["full-time", "morning", "weekend"],
    keywords: [], language: ["French-speaking", "English-speaking"], experience: ["beginner accepted"],
    checkBeforeApplying: "Confirm the opening shifts and weekend rotation.",
  },
  {
    id: 8, title: "Restaurant Waiter", company: "Le Bristol Paris", location: "Paris",
    pattern: "hospitality-local", placeType: "hotel", workingTime: ["full-time", "evening", "weekend"],
    keywords: [], language: ["French-speaking", "English-speaking"], experience: ["experienced"],
    checkBeforeApplying: "Ask about service charge, uniform, and split shifts.",
  },
  {
    id: 9, title: "Part-time Waitress", company: "La Table Verte", location: "Paris",
    pattern: "hospitality-local", placeType: "restaurant", workingTime: ["part-time", "evening"],
    keywords: [], language: ["French-speaking"], experience: ["beginner accepted"],
    checkBeforeApplying: "Confirm the weekly hours and evening closing time.",
  },
  {
    id: 10, title: "Artisan Baker", company: "Boulangerie Utopie", location: "Paris",
    pattern: "craft-local", placeType: "bakery", workingTime: ["full-time", "morning", "weekend"],
    keywords: [], language: ["French-speaking"], experience: ["artisan", "experienced"],
    checkBeforeApplying: "Ask about night work, production volume, and days off.",
  },
  {
    id: 11, title: "Baker — Viennoiserie", company: "Du Pain et des Idées", location: "Paris",
    pattern: "craft-local", placeType: "bakery", workingTime: ["full-time", "morning"],
    keywords: [], language: ["French-speaking"], experience: ["experienced", "artisan"],
    checkBeforeApplying: "Confirm start time and the expected viennoiserie techniques.",
  },
  {
    id: 12, title: "Apprentice Pâtissier", company: "Le Bristol Paris", location: "Paris",
    pattern: "craft-local", placeType: "hotel kitchen", workingTime: ["full-time", "weekend"],
    keywords: [], language: ["French-speaking", "English-speaking"], experience: ["apprentice"],
    checkBeforeApplying: "Check the apprenticeship rhythm and assigned kitchen section.",
  },
];
