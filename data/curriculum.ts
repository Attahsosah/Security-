import { DayTopic } from '../types';

export const CURRICULUM: DayTopic[] = [
  // Week 1: Fundamentals
  { day: 1, title: "CIA Triad, Threats, Risk", domain: 1, week: 1 },
  { day: 2, title: "Social Engineering", domain: 1, week: 1 },
  { day: 3, title: "Malware & Vulnerabilities", domain: 2, week: 1 },
  { day: 4, title: "Network Security Fundamentals", domain: 3, week: 1 },
  { day: 5, title: "Secure Protocols", domain: 3, week: 1 },
  { day: 6, title: "Cryptography & PKI", domain: 5, week: 1 },
  { day: 7, title: "Weekly Review + Practice Test (Week 1)", domain: 0, week: 1 },

  // Week 2: Identity, Architecture & Cloud
  { day: 8, title: "IAM (Identity & Access Mgmt)", domain: 4, week: 2 },
  { day: 9, title: "Authentication Protocols", domain: 4, week: 2 },
  { day: 10, title: "Secure Architecture & Models", domain: 3, week: 2 },
  { day: 11, title: "Cloud & Virtualization Security", domain: 3, week: 2 },
  { day: 12, title: "Containers & Serverless", domain: 3, week: 2 },
  { day: 13, title: "Endpoint & Mobile Security", domain: 3, week: 2 },
  { day: 14, title: "Weekly Review + Analytics (Week 2)", domain: 0, week: 2 },

  // Week 3: Ops, IR, Policies & Final Prep
  { day: 15, title: "Incident Response Procedures", domain: 2, week: 3 },
  { day: 16, title: "BCP/DR (Business Continuity)", domain: 2, week: 3 },
  { day: 17, title: "Application Security", domain: 3, week: 3 },
  { day: 18, title: "Governance, Risk, Compliance (GRC)", domain: 5, week: 3 },
  { day: 19, title: "Vulnerability Mgmt + Pentesting", domain: 2, week: 3 },
  { day: 20, title: "Full Practice Exam Simulation", domain: 0, week: 3 },
  { day: 21, title: "Final Review + Weak Areas Focus", domain: 0, week: 3 },
];

export const DOMAIN_NAMES: Record<number, string> = {
  1: "General Security Concepts",
  2: "Threats, Vulns & Mitigations",
  3: "Security Architecture",
  4: "Security Operations",
  5: "Security Program Mgmt",
};
