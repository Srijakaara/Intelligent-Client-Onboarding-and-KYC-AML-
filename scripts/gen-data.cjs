const fs = require('fs');
const path = require('path');
const cases = require('../src/data/cases.json');

const pepNotes = {
  Low: 'No PEP association identified across domestic or international registers.',
  Medium: 'Distant family connection to a state-level public official flagged for review.',
  High: 'Direct or close-family PEP association identified; enhanced due diligence required.',
};
const sanctionsNotes = {
  Low: 'No match against OFAC, UN, EU, or domestic sanctions lists.',
  Medium: 'Fuzzy name match against a watchlist entry; resolved as false positive pending confirmation.',
  High: 'Potential match against a sanctions list entry; escalated for manual disambiguation.',
};
const mediaNotes = {
  Low: 'No adverse media coverage found in the trailing 24-month window.',
  Medium: 'Minor adverse coverage related to a civil commercial dispute, non-financial-crime.',
  High: 'Adverse media reporting linked to a regulatory inquiry or financial-crime allegation.',
};

const docTypesBySegment = {
  HNI: ['PAN Card', 'Aadhaar Card', 'Bank Statement (6mo)'],
  UHNI: ['PAN Card', 'Aadhaar Card', 'Passport', 'Company Filing (MCA)', 'Source-of-Wealth Declaration'],
};

function docStatusFor(c, idx) {
  if (c.status === 'Rejected' || c.status === 'Exception') {
    return idx === 0 ? 'mismatch' : idx === 1 ? 'missing' : 'verified';
  }
  if (c.status === 'Pending' && c.riskTier !== 'Low') {
    return idx === 1 ? 'illegible' : 'verified';
  }
  return 'verified';
}

const issuesByStatus = {
  verified: [],
  missing: ['Document not submitted by client — requested via portal reminder.'],
  mismatch: ['Name on document does not match application form (spelling variant detected).'],
  illegible: ['Scan quality below OCR confidence threshold — re-upload requested.'],
  expired: ['Document validity date has lapsed — renewal required before activation.'],
};

const riskAssessments = {};
const documents = {};
const journey = {};
const overrides = [];

for (const c of cases) {
  riskAssessments[c.id] = {
    riskTier: c.riskTier,
    pep: { flagged: c.riskTier !== 'Low', details: pepNotes[c.riskTier] },
    sanctions: {
      flagged: c.riskTier === 'High',
      listsChecked: ['OFAC SDN', 'UN Consolidated', 'EU Consolidated', 'India MHA UAPA'],
      matches: c.riskTier === 'High' ? 1 : 0,
      details: sanctionsNotes[c.riskTier],
    },
    adverseMedia: {
      flagged: c.riskTier !== 'Low',
      articlesReviewed: c.riskTier === 'High' ? 4 : c.riskTier === 'Medium' ? 2 : 0,
      details: mediaNotes[c.riskTier],
    },
    networkAnalytics: {
      relatedEntities: c.segment === 'UHNI' ? 3 : 1,
      summary:
        c.segment === 'UHNI'
          ? 'Beneficial-ownership graph resolved across 3 linked entities; no undisclosed control structures detected beyond declared holding.'
          : 'Single-entity relationship; no linked-party network complexity detected.',
    },
  };

  const docTypes = docTypesBySegment[c.segment];
  documents[c.id] = docTypes.map((docType, idx) => {
    const status = docStatusFor(c, idx);
    return {
      docType,
      status,
      extractedFields:
        status === 'verified' || status === 'mismatch'
          ? { name: c.clientName, documentId: `XXXX-${1000 + idx * 37}`, issueDate: `2023-0${(idx % 9) + 1}-14` }
          : {},
      issues: issuesByStatus[status],
    };
  });

  const baseSteps = [
    {
      step: 1,
      actor: 'Client',
      description: 'Client submits onboarding application and uploads KYC documents via secure portal.',
      clientFacingScript: 'Thanks for submitting your documents — our system is reviewing them now.',
      regulatoryNote: 'Consent captured under DPDP 2023; purpose-limitation notice served at submission.',
    },
    {
      step: 2,
      actor: 'AI',
      description: 'Document Intelligence pillar runs OCR + LLM extraction against submitted KYC documents.',
      clientFacingScript: 'We are verifying your identity documents using AI-assisted checks.',
      regulatoryNote: 'Extraction logged with model version and confidence score for audit replay.',
    },
    {
      step: 3,
      actor: 'AI',
      description: 'AML Risk Assessment pillar runs PEP, sanctions, and adverse-media screening.',
      clientFacingScript: 'We are running standard regulatory background checks required for all new accounts.',
      regulatoryNote: 'Screening performed against OFAC, UN, EU, and domestic watchlists per PMLA/KYC norms.',
    },
  ];

  const branchStep =
    c.status === 'Auto Approved'
      ? {
          step: 4,
          actor: 'AI',
          description: 'Onboarding Agent routes case to automated approval path — confidence and risk thresholds met.',
          clientFacingScript: 'Good news — your account has been approved.',
          regulatoryNote: 'Auto-approval permitted within the configured autonomy envelope for this segment/value band.',
        }
      : {
          step: 4,
          actor: 'AI',
          description: 'Onboarding Agent routes case to human-in-the-loop review — confidence or risk threshold triggered escalation.',
          clientFacingScript: 'Your application needs a quick review by our onboarding team — we will update you shortly.',
          regulatoryNote: 'Low-confidence and high-value-band cases route to mandatory HITL review per POC safety gate.',
        };

  const finalStep =
    c.status === 'Rejected'
      ? {
          step: 5,
          actor: 'Ops',
          description: 'Operational reviewer rejects the case citing unresolved AML or documentation findings.',
          clientFacingScript: 'We are unable to proceed with your application at this time; our team will contact you.',
          regulatoryNote: 'Rejection rationale and reviewer identity captured in immutable audit log.',
        }
      : c.status === 'Approved' || c.status === 'Auto Approved'
        ? {
            step: 5,
            actor: 'Ops',
            description: 'Case finalized and client account activated.',
            clientFacingScript: 'Your account is now active. Welcome to Aurum.',
            regulatoryNote: 'Final decision, rationale, and model version stored for 7-year audit retention.',
          }
        : {
            step: 5,
            actor: 'Ops',
            description: 'Case awaiting operational reviewer action in the work queue.',
            clientFacingScript: 'Your application is in final review — thank you for your patience.',
            regulatoryNote: 'Case held in HITL queue; SLA clock running per configured envelope.',
          };

  journey[c.id] = [...baseSteps, branchStep, finalStep].map((s, i) => ({
    ...s,
    timestamp: `${c.createdAt}T${String(9 + i).padStart(2, '0')}:00:00Z`,
  }));

  if (c.status === 'Approved' || c.status === 'Rejected') {
    overrides.push({
      caseId: c.id,
      user: c.status === 'Rejected' ? 'Priya Nair' : c.advisor,
      action: c.status === 'Rejected' ? 'Reject' : 'Approve',
      reasonCode: c.status === 'Rejected' ? 'AML-FINDING-UNRESOLVED' : 'RISK-REVIEWED-CLEARED',
      previousState: 'Pending',
      newState: c.status,
      timestamp: `${c.createdAt}T11:30:00Z`,
    });
  }
}

const dataDir = path.join(__dirname, '..', 'src', 'data');
fs.writeFileSync(path.join(dataDir, 'riskAssessments.json'), JSON.stringify(riskAssessments, null, 2));
fs.writeFileSync(path.join(dataDir, 'documents.json'), JSON.stringify(documents, null, 2));
fs.writeFileSync(path.join(dataDir, 'journey.json'), JSON.stringify(journey, null, 2));
fs.writeFileSync(path.join(dataDir, 'overrides.json'), JSON.stringify(overrides, null, 2));
console.log('Generated data for', cases.length, 'cases;', overrides.length, 'seed overrides.');
