import assert from "node:assert/strict";
import { preprocessText } from "./preprocessingService.js";
import { evaluateResumeCompleteness, parseResumeSections } from "./resumeCompletenessService.js";

function analyze(text: string) {
  return evaluateResumeCompleteness(preprocessText(text));
}

function testCase(name: string, fn: () => void) {
  try {
    fn();
    console.log(`✓ ${name}`);
  } catch (error) {
    console.error(`✗ ${name}`);
    throw error;
  }
}

testCase("developer inside Projects does not create Work Experience", () => {
  const result = analyze(`Projects
- Built a recommendation system for 5000 users.
- Developed a dashboard for internal stakeholders.

Summary
- Experienced developer with strong backend skills.`);

  assert.ok(!result.detectedSections.includes("Work Experience"));
});

testCase("led inside Projects does not create Leadership", () => {
  const result = analyze(`Projects
- Led a team of four to build an analytics platform.`);

  assert.ok(!result.detectedSections.includes("Leadership"));
});

testCase("project metrics and deployment do not affect Experience", () => {
  const result = analyze(`Projects
- Deployed a web app to Vercel for 10,000 monthly users.

Work Experience
- Maintained internal support tooling.`);

  const workExperience = result.sectionQuality.find((section) => section.section === "Work Experience");
  assert.ok(workExperience);
  assert.equal(workExperience?.score, 55);
});

testCase("experience metrics do not affect Projects", () => {
  const result = analyze(`Projects
- Built an internal dashboard.

Work Experience
- Increased revenue by 25% and reduced cost by 20%.`);

  const projects = result.sectionQuality.find((section) => section.section === "Projects");
  assert.ok(projects);
  assert.equal(projects?.score, 40);
});

testCase("Certifications is detected only from its section heading", () => {
  const byHeading = analyze(`Certifications
- AWS Certified Cloud Practitioner`);
  const byBodyOnly = analyze(`Summary
- AWS Certified Cloud Practitioner`);

  assert.ok(byHeading.detectedSections.includes("Certifications"));
  assert.ok(!byBodyOnly.detectedSections.includes("Certifications"));
});

testCase("high-score sections do not receive contradictory suggestions", () => {
  const result = analyze(`Skills
Languages: Python, JavaScript, TypeScript, SQL
Frameworks: React, Node.js, Express.js, Next.js
Tools: AWS, Docker, Git, Kubernetes

Education
- B.Tech in Computer Science
- National Institute of Technology 2023 - 2027 CGPA: 8.2/10`);

  const skills = result.sectionQuality.find((section) => section.section === "Skills");
  assert.ok(skills);
  assert.equal(skills?.score, 100);
  assert.deepEqual(skills?.suggestions, []);
});

testCase("section content stops at the next recognized heading", () => {
  const sections = parseResumeSections(`Education
- B.Tech in Computer Science

Skills
- Python, React

Projects
- Built a resume parser`);

  const education = sections.find((section) => section.name === "Education");
  assert.ok(education);
  assert.match(education?.content ?? "", /B.Tech/);
  assert.doesNotMatch(education?.content ?? "", /Python/);
});

testCase("common heading variants are recognized", () => {
  const result = analyze(`Technical Skills
- Python, React

Personal Projects
- Built a portfolio website

Internships
- Software engineering intern

Professional Experience
- Built backend services

Publications
- IEEE paper

POR
- Event coordinator`);

  assert.ok(result.detectedSections.includes("Skills"));
  assert.ok(result.detectedSections.includes("Projects"));
  assert.ok(result.detectedSections.includes("Internship"));
  assert.ok(result.detectedSections.includes("Work Experience"));
  assert.ok(result.detectedSections.includes("Research"));
  assert.ok(result.detectedSections.includes("Positions of Responsibility"));
});

testCase("body lines containing section keywords are not treated as headings", () => {
  const sections = parseResumeSections(`Academic Profile
Degree/Certificate Institution Percentage/CGPA Year
B-Tech Ceramic Engineering IIT (BHU), Varanasi 7.11 2027

Projects
AwayInn is a full-stack platform built using Node.js and MongoDB.
Implemented CRUD operations and responsive design for smooth user
experience.
application for students to create project teams and collaborate on academic software projects.
ideas for improving software projects.`);

  assert.ok(!sections.some((section) => section.name === "Work Experience"));
  assert.ok(!sections.some((section) => section.name === "Certifications"));
  assert.equal(sections.filter((section) => section.name === "Projects").length, 1);

  const education = sections.find((section) => section.name === "Education");
  assert.match(education?.content ?? "", /Degree\/Certificate Institution/);
  assert.match(education?.content ?? "", /B-Tech Ceramic Engineering/);
});

testCase("content after a recognized same-line heading is retained", () => {
  const sections = parseResumeSections(`EDUCATION Bachelor of Technology in Computer Science
TECHNICAL SKILLS Programming Languages: Java, Python
SOFTWARE DEVELOPMENT EXPERIENCE Software Development Intern TechNova Solutions`);

  const education = sections.find((section) => section.name === "Education");
  const skills = sections.find((section) => section.name === "Skills");
  const workExperience = sections.find((section) => section.name === "Work Experience");

  assert.match(education?.content ?? "", /Bachelor of Technology/);
  assert.match(skills?.content ?? "", /Java, Python/);
  assert.match(workExperience?.content ?? "", /Software Development Intern TechNova/);
});

testCase("uppercase headings embedded in merged PDF lines split without losing content", () => {
  const sections = parseResumeSections(`43210 LinkedIn: linkedin.com/in/example GitHub: github.com/example EDUCATION Bachelor of
Technology in Computer Science and Engineering National Institute of Technology 2023 - 2027 Relevant
Coursework: Data Structures and Algorithms TECHNICAL SKILLS Programming Languages: Java,
Python, C++, JavaScript Web Development: HTML, CSS, JavaScript, React.js, Node.js, Express.js
Documentation and Agile Development PROJECTS
TASK MANAGEMENT WEB APPLICATION React.js, Node.js, Express.js, MongoDB, JavaScript, Git`);

  const education = sections.find((section) => section.name === "Education");
  const skills = sections.find((section) => section.name === "Skills");
  const projects = sections.find((section) => section.name === "Projects");

  assert.match(education?.content ?? "", /Bachelor of/);
  assert.match(education?.content ?? "", /Coursework: Data Structures/);
  assert.match(skills?.content ?? "", /Programming Languages: Java/);
  assert.match(skills?.content ?? "", /Documentation and Agile Development/);
  assert.match(projects?.content ?? "", /TASK MANAGEMENT/);
});

testCase("Project Work is recognized as Projects", () => {
  const sections = parseResumeSections(`Education
- B.E. in Computer Science

Project Work
• Word Lookup Dictionary: Developed a desktop software.`);

  const projects = sections.find((section) => section.name === "Projects");
  assert.ok(projects);
  assert.match(projects?.content ?? "", /Word Lookup Dictionary/);
});

testCase("Education recognizes common Indian degree and institution formats", () => {
  const hiral = analyze(`Academic Profile
Degree/Certificate Institution Percentage/CGPA Year
B-Tech Ceramic Engineering IIT (BHU), Varanasi 7.11 2027`);
  const ashish = analyze(`Education
BITS Hyderabad Aug 2013 - Jun 2017
B.E. in Computer Science and Engineering CGPA: 7.96/10`);

  const hiralEducation = hiral.sectionQuality.find((section) => section.section === "Education");
  const ashishEducation = ashish.sectionQuality.find((section) => section.section === "Education");

  assert.equal(hiralEducation?.score, 100);
  assert.equal(ashishEducation?.score, 100);
});

testCase("Skills quality is based on list structure instead of a fixed technology vocabulary", () => {
  const result = analyze(`Technical Skills
Languages: Go, Rust, C#
Frameworks: Next.js, Flask, FastAPI
Databases: PostgreSQL, Redis, DynamoDB
Platforms: Kubernetes, Kafka, Terraform`);

  const skills = result.sectionQuality.find((section) => section.section === "Skills");
  assert.ok(skills);
  assert.equal(skills?.score, 100);
  assert.deepEqual(skills?.suggestions, []);
});

testCase("Certifications are optional but scored for credential and issuer evidence when present", () => {
  const absent = analyze(`Education
B.Tech in Computer Science
National Institute of Technology 2023 - 2027

Skills
Languages: Java, Python, JavaScript, SQL
Tools: Git, Docker, Kubernetes, Redis

Projects
Inventory API: Built a REST API using PostgreSQL and Redis.`);
  const present = analyze(`Certifications
Machine Learning Specialization on Coursera
Data Engineering Nanodegree on Udacity`);

  assert.ok(!absent.missingSections.includes("Certifications"));

  const certifications = present.sectionQuality.find((section) => section.section === "Certifications");
  assert.equal(certifications?.score, 100);
  assert.deepEqual(certifications?.suggestions, []);
});

testCase("Missing sections require core sections and one practical evidence section only", () => {
  const result = analyze(`Education
B.Tech in Computer Science
National Institute of Technology 2023 - 2027

Skills
Languages: Java, Python, JavaScript, SQL
Tools: Git, Docker, Kubernetes, Redis`);

  assert.deepEqual(result.missingSections, ["Contact Information", "Practical Evidence"]);
  assert.ok(!result.missingSections.includes("Internship"));
  assert.ok(!result.missingSections.includes("Work Experience"));
  assert.ok(!result.missingSections.includes("Certifications"));
});

testCase("Education date ranges do not satisfy contact phone detection", () => {
  const result = analyze(`Education
B.Tech in Computer Science
National Institute of Technology 2023 - 2027

Skills
Languages: Java, Python, JavaScript, SQL
Tools: Git, Docker, Kubernetes, Redis

Projects
Inventory API: Built a REST API using PostgreSQL and Redis.`);

  const contact = result.sectionQuality.find((section) => section.section === "Contact Information");
  assert.equal(contact?.score, 0);
  assert.ok(result.missingSections.includes("Contact Information"));
});

console.log("All resume completeness regression checks passed.");
