
const VAGUE_TERMS = [
  {
    term: "modern",
    question: "What visual style, references or design guidelines define modern?"
  },
  {
    term: "simple",
    question: "Which features and interactions should be kept simple?"
  },
  {
    term: "user-friendly",
    question: "Who are the users and what should their main journey look like?"
  },
  {
    term: "ASAP",
    question: "What is the exact delivery date?",
    priority: "high"
  },
  {
    term: "quickly",
    question: "What is the agreed project timeline?",
    priority: "high"
  },
  {
    term: "high quality",
    question: "What measurable quality or acceptance criteria are expected?"
  },
  {
    term: "attractive",
    question: "What design references define an attractive result?"
  },
  {
    term: "fast",
    question: "What loading speed or performance target is expected?"
  },
  {
    term: "secure",
    question: "What security requirements and protections are needed?"
  },
  {
    term: "easy to use",
    question: "What tasks should users be able to complete easily?"
  }
];

const REQUIREMENT_PATTERNS = [
  {
    category: "Platform",
    pattern: /\b(website|web application|mobile app|e-commerce|ecommerce)\b/gi
  },
  {
    category: "Payment",
    pattern: /\b(payment integration|payment gateway|online payment|checkout)\b/gi
  },
  {
    category: "Authentication",
    pattern: /\b(login|authentication|sign up|registration)\b/gi
  },
  {
    category: "Database",
    pattern: /\b(database|data storage|mongodb|mysql|postgresql)\b/gi
  },
  {
    category: "Administration",
    pattern: /\b(admin panel|admin dashboard|administration panel)\b/gi
  },
  {
    category: "Delivery",
    pattern: /\b(delivery|shipping|tracking)\b/gi
  },
  {
    category: "Responsive design",
    pattern: /\b(responsive|mobile-friendly)\b/gi
  },
  {
    category: "Notifications",
    pattern: /\b(notifications?|email alerts?|sms alerts?)\b/gi
  },
  {
    category: "Reporting",
    pattern: /\b(reports?|analytics|statistics|data visualization)\b/gi
  },
  {
    category: "Integration",
    pattern: /\b(api integration|third-party integration|integration)\b/gi
  },
  {
    category: "Search",
    pattern: /\b(search functionality|search feature|filters?)\b/gi
  }
];

const MISSING_FIELDS = [
  {
    field: "Project deadline",
    priority: "high",
    impact: "Without a deadline, delivery expectations cannot be planned.",
    check: /\b(by|before|on)\s+(?:\w+\s+){0,2}(?:\d{1,2}(?:st|nd|rd|th)?|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december)\b|\bwithin\s+\d+\s+(days?|weeks?|months?)\b|\bdeadline\s*(?:is|:)\s*\S+/i,
    unresolved: /\b(deadline|timeline|delivery date)\b.{0,50}\b(not decided|not finalized|not fixed|not confirmed|tbd|unknown)\b/i
  },
  {
    field: "Budget",
    priority: "high",
    impact: "Budget uncertainty can affect scope, resources and technology choices.",
    check: /(?:₹\s*[\d,]+|\$\s*[\d,]+|\b(?:rs\.?|inr)\s*[\d,]+|\b(?:budget|cost|spending)\b.{0,30}\b\d+(?:,\d{3})*(?:\.\d+)?\b|\b\d+(?:,\d{3})*(?:\.\d+)?\s*(?:rupees|inr|rs\.?)\b)/i,
    unresolved: /\b(budget|cost|spending)\b.{0,50}\b(not decided|not finalized|not fixed|not confirmed|tbd|unknown)\b/i
  },
  {
    field: "Target audience",
    priority: "high",
    impact: "The product experience depends on who will use it.",
    check: /\b(target audience\s*(?:is|:)?\s*\w+|for\s+(?:students|businesses|customers|freelancers|users|teachers|patients|employees))\b/i,
    unresolved: /\b(target audience|users|customers)\b.{0,50}\b(not decided|not finalized|not confirmed|unknown|tbd)\b/i
  },
  {
    field: "Project scope",
    priority: "high",
    impact: "The exact features and boundaries of the project need agreement.",
    check: /\b(features?|functionality|requirements|scope|modules?)\b/i,
    unresolved: /\b(scope|features|functionality|modules)\b.{0,50}\b(not decided|not finalized|not confirmed|unknown|tbd)\b/i
  },
  {
    field: "Content responsibility",
    priority: "medium",
    impact: "The team needs to know who will provide text, images and other content.",
    check: /\b(content|copy|images|photos|provided by|client will provide)\b/i,
    unresolved: /\b(content|images|photos|copy)\b.{0,50}\b(not decided|not finalized|not confirmed|unknown|tbd)\b/i
  },
  {
    field: "Success criteria",
    priority: "medium",
    impact: "The client and development team need a shared definition of success.",
    check: /\b(success criteria|acceptance criteria|performance target|measurable goals|objectives)\b/i,
    unresolved: /\b(success criteria|acceptance criteria|objectives)\b.{0,50}\b(not decided|not finalized|not confirmed|unknown|tbd)\b/i
  }
];

function unique(items) {
  return [...new Set(items)];
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function analyzeRequest(input, answers = {}) {
  if (typeof input !== "string" || !input.trim()) {
    throw new Error("Please enter a project request.");
  }

  const original = input.trim();

  if (original.length < 15) {
    throw new Error("Please provide a more detailed project request.");
  }

  if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
    answers = {};
  }

  const confirmed = [];
  const unclear = [];
  const missing = [];

  // 1. Detect requirements explicitly mentioned in the request.
  REQUIREMENT_PATTERNS.forEach(({ category, pattern }) => {
    const regex = new RegExp(pattern.source, pattern.flags);
    const matches = [...original.matchAll(regex)];

    matches.forEach(match => {
      const value = match[0];
      const alreadyExists = confirmed.some(
        item =>
          item.category === category &&
          item.value.toLowerCase() === value.toLowerCase()
      );

      if (!alreadyExists) {
        confirmed.push({
          category,
          field: category,
          value,
          evidence: value,
          status: "mentioned"
        });
      }
    });
  });

  // 2. Detect vague or subjective language.
  VAGUE_TERMS.forEach(({ term, question, priority = "medium" }) => {
    const regex = new RegExp(`\\b${escapeRegex(term)}\\b`, "gi");
    const matches = [...original.matchAll(regex)];

    matches.forEach(match => {
      unclear.push({
        category: "Unclear requirement",
        field: term,
        term,
        evidence: match[0],
        question,
        priority,
        status: "unclear"
      });
    });
  });

  // 3. Check for missing project decisions.
  MISSING_FIELDS.forEach(({ field, priority, impact, check, unresolved }) => {
    const answer =
      typeof answers[field] === "string"
        ? answers[field].trim()
        : "";

    const isUnresolved = unresolved.test(original);

    if (answer) {
      confirmed.push({
        category: "Clarified requirement",
        field,
        value: answer,
        evidence: answer,
        status: "clarified"
      });
    } else if (!check.test(original) || isUnresolved) {
      missing.push({
        field,
        status: "missing",
        value: "To be confirmed",
        priority,
        impact,
        question: `What are the agreed details for ${field.toLowerCase()}?`
      });
    }
  });

  // 4. Prepare clarification questions.
  const questionDetails = [
    ...unclear.map(item => ({
      question: item.question,
      field: item.field,
      priority: item.priority,
      reason: `The request uses the vague term "${item.evidence}".`
    })),
    ...missing.map(item => ({
      question: item.question,
      field: item.field,
      priority: item.priority,
      reason: item.impact
    }))
  ];

  const questions = unique(
    questionDetails.map(item => item.question)
  );

  // 5. Identify project risks.
  const risks = [
    ...unclear.map(item => ({
      title: `Unclear requirement: ${item.term}`,
      description: `The phrase "${item.evidence}" needs clarification.`,
      priority: item.priority,
      type: "unclear"
    })),
    ...missing.map(item => ({
      title: `Missing information: ${item.field}`,
      description: item.impact,
      priority: item.priority,
      type: "missing"
    }))
  ];

  // 6. Calculate a transparent rule-based clarity score.
  const highPriorityMissing = missing.filter(
    item => item.priority === "high"
  ).length;

  const otherMissing = missing.length - highPriorityMissing;

  const unclearPenalty = unclear.length * 5;
  const highMissingPenalty = highPriorityMissing * 15;
  const otherMissingPenalty = otherMissing * 8;

  const totalPenalty =
    highMissingPenalty + otherMissingPenalty + unclearPenalty;

  const clarityScore = Math.max(0, 100 - totalPenalty);

  let clarityLevel = "Needs improvement";

  if (clarityScore >= 80) {
    clarityLevel = "Clear";
  } else if (clarityScore >= 60) {
    clarityLevel = "Moderate";
  }

  const scoreBreakdown = {
    startingScore: 100,
    highPriorityMissing,
    otherMissing,
    unclearCount: unclear.length,
    highMissingPenalty,
    otherMissingPenalty,
    unclearPenalty,
    totalPenalty
  };

  return {
    original,
    confirmed,
    unclear,
    missing,
    questions,
    questionDetails,
    risks,
    clarityScore,
    clarityLevel,
    scoreBreakdown,
    summary: {
      confirmed: confirmed.length,
      unclear: unclear.length,
      missing: missing.length,
      risks: risks.length
    }
  };
}

// Scope comparison keywords.
// These are practical indicators, not a complete understanding of project scope.
const SCOPE_FEATURES = [
  { name: "User login", pattern: /\b(login|log in|authentication|sign in|sign up|registration)\b/i },
  { name: "Online payments", pattern: /\b(payment|payments|checkout|payment gateway|online transaction)\b/i },
  { name: "Product catalogue", pattern: /\b(product catalogue|product catalog|product listing|product pages)\b/i },
  { name: "Admin dashboard", pattern: /\b(admin dashboard|admin panel|administration panel)\b/i },
  { name: "Live chat", pattern: /\b(live chat|chat support|real[- ]time chat|messaging)\b/i },
  { name: "Delivery tracking", pattern: /\b(delivery tracking|order tracking|shipment tracking|track delivery)\b/i },
  { name: "Loyalty points", pattern: /\b(loyalty points|reward points|rewards program|loyalty program)\b/i },
  { name: "Search and filters", pattern: /\b(search|filters?|filtering)\b/i },
  { name: "Notifications", pattern: /\b(notifications?|email alerts?|sms alerts?)\b/i },
  { name: "Reports and analytics", pattern: /\b(reports?|analytics|statistics|data visualization)\b/i },
  { name: "Responsive design", pattern: /\b(responsive|mobile[- ]friendly)\b/i },
  { name: "Database", pattern: /\b(database|mongodb|mysql|postgresql|data storage)\b/i },
  { name: "User profile", pattern: /\b(user profile|customer profile|account profile)\b/i },
  { name: "Booking system", pattern: /\b(booking|appointment|reservation)\b/i },
  { name: "Reviews and ratings", pattern: /\b(reviews?|ratings?|feedback)\b/i },
  { name: "Wishlist", pattern: /\b(wishlist|wish list|save for later)\b/i },
  { name: "Inventory management", pattern: /\b(inventory|stock management|stock tracking)\b/i },
  { name: "Maps and location", pattern: /\b(map|maps|location tracking|geolocation)\b/i }
];

export function analyzeScopeChange(originalScope, newRequest) {
  if (typeof originalScope !== "string" || !originalScope.trim()) {
    throw new Error("Enter the original agreed project scope.");
  }

  if (typeof newRequest !== "string" || !newRequest.trim()) {
    throw new Error("Enter the new client request.");
  }

  const original = originalScope.trim();
  const updated = newRequest.trim();

  if (original.length < 5 || updated.length < 5) {
    throw new Error("Please provide more detail in both scope descriptions.");
  }

  const includedInOriginal = [];
  const mentionedInNewRequest = [];
  const possibleAdditions = [];

  SCOPE_FEATURES.forEach(feature => {
    const inOriginal = feature.pattern.test(original);
    const inNew = feature.pattern.test(updated);

    if (inOriginal) {
      includedInOriginal.push(feature.name);
    }

    if (inNew) {
      mentionedInNewRequest.push(feature.name);
    }

    if (inNew && !inOriginal) {
      possibleAdditions.push({
        feature: feature.name,
        reason: `This feature was detected in the new request but was not detected in the original scope.`,
        status: "Needs client agreement"
      });
    }
  });

  return {
    originalScope: original,
    newRequest: updated,
    includedInOriginal,
    mentionedInNewRequest,
    possibleAdditions,
    summary: {
      originalFeatures: includedInOriginal.length,
      newRequestFeatures: mentionedInNewRequest.length,
      possibleAdditions: possibleAdditions.length
    },
    note: "This is a keyword-based comparison. Review each possible addition with the client before deciding whether it changes the agreed scope."
  };
}
