/** Sample data for the prototype dashboard. Replace with API calls to the Node.js backend. */

export type Status = "Drafted" | "Sent" | "Replied" | "Interview";

export type Application = {
  id: string;
  company: string;
  role: string;
  status: Status;
  updated: string;
  match: number;
};

export type Draft = {
  id: string;
  company: string;
  role: string;
  to: string;
  subject: string;
  preview: string;
  match: number;
};

export const user = {
  name: "Demo Student",
  headline: "B.Tech CSE, final year",
  initials: "DS",
  plan: "Free",
};

export const stats = [
  { label: "Applications", value: 42 },
  { label: "Replies", value: 9 },
  { label: "Interviews", value: 3 },
  { label: "Follow-ups due", value: 5 },
];

export const pipeline: { label: Status; value: number }[] = [
  { label: "Drafted", value: 8 },
  { label: "Sent", value: 25 },
  { label: "Replied", value: 6 },
  { label: "Interview", value: 3 },
];

export const applications: Application[] = [
  { id: "a1", company: "Northwind Labs", role: "Frontend Intern", status: "Interview", updated: "Today", match: 92 },
  { id: "a2", company: "Brightloop", role: "Junior React Developer", status: "Replied", updated: "Yesterday", match: 87 },
  { id: "a3", company: "Cedar Systems", role: "Full-stack Trainee", status: "Sent", updated: "2 days ago", match: 81 },
  { id: "a4", company: "Kiln Analytics", role: "Data Analyst Intern", status: "Sent", updated: "3 days ago", match: 76 },
  { id: "a5", company: "Paperplane", role: "Node.js Developer (Fresher)", status: "Drafted", updated: "3 days ago", match: 84 },
  { id: "a6", company: "Orbit Health", role: "UI Engineer Intern", status: "Replied", updated: "4 days ago", match: 79 },
  { id: "a7", company: "Quartz Pay", role: "Associate Software Engineer", status: "Sent", updated: "5 days ago", match: 73 },
  { id: "a8", company: "Lumen Works", role: "QA Automation Trainee", status: "Drafted", updated: "6 days ago", match: 68 },
];

export const drafts: Draft[] = [
  {
    id: "d1",
    company: "Paperplane",
    role: "Node.js Developer (Fresher)",
    to: "talent@paperplane.example",
    subject: "Node.js developer application: built and deployed a REST API with MongoDB",
    preview:
      "Hello, I came across your Node.js opening and wanted to introduce myself. I recently built a task-tracking API with Express and MongoDB, and my resume is attached...",
    match: 84,
  },
  {
    id: "d2",
    company: "Lumen Works",
    role: "QA Automation Trainee",
    to: "careers@lumenworks.example",
    subject: "QA automation trainee: Python and Selenium projects",
    preview:
      "Hello, your QA automation trainee role fits the testing projects I have been building in Python. I would be glad to share a short walkthrough of my test suite...",
    match: 68,
  },
  {
    id: "d3",
    company: "Quartz Pay",
    role: "Frontend Developer (Fresher)",
    to: "hiring@quartzpay.example",
    subject: "Frontend fresher application: React dashboard project",
    preview:
      "Hello, I am a final-year student who builds React interfaces and I noticed your frontend opening. My latest project is a job-tracking dashboard with animated charts...",
    match: 81,
  },
];

export const activity = [
  { id: "e1", text: "Interview invite received from Northwind Labs", time: "2 hours ago" },
  { id: "e2", text: "Draft for Paperplane is ready for review", time: "5 hours ago" },
  { id: "e3", text: "Follow-up reminder: Cedar Systems", time: "Yesterday" },
  { id: "e4", text: "Brightloop replied to your application", time: "Yesterday" },
];

export const profile = {
  skills: ["React", "TypeScript", "Node.js", "MongoDB", "Python", "Tailwind CSS", "REST APIs", "Git"],
  roles: ["Frontend developer", "Full-stack developer", "Data analyst"],
  locations: ["Remote", "Bengaluru", "Pune"],
  resume: "resume-final.pdf",
};
