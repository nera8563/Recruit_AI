// One place that knows what a "skill" is, so matching, career fit and resume scanning agree.

// Display name + regex source (matched case-insensitively, never inside a longer word).
// Optional 3rd item: the text must ALSO contain this pattern (avoids plain-English false positives).
const BANK = [
  ["React", String.raw`react(?:\.?js)?`],
  ["JavaScript", String.raw`javascript|ecmascript|es6`],
  ["TypeScript", String.raw`typescript`],
  ["HTML", String.raw`html5?`],
  ["CSS3", String.raw`css3?`],
  ["Tailwind", String.raw`tailwind(?:\s?css)?`],
  ["Node.js", String.raw`node(?:\.?js)?`],
  ["Express", String.raw`express(?:\.?js)?`, /node|mern|mean|backend|api/i],
  ["MongoDB", String.raw`mongo(?:db)?`],
  ["SQL", String.raw`sql`],
  ["PostgreSQL", String.raw`postgres(?:ql)?`],
  ["MySQL", String.raw`mysql`],
  ["Python", String.raw`python`],
  ["Java", String.raw`java`],
  ["C++", String.raw`c\+\+`],
  ["Django", String.raw`django`],
  ["Flask", String.raw`flask`],
  ["AWS", String.raw`aws|amazon\s?web\s?services`],
  ["Docker", String.raw`docker`],
  ["Kubernetes", String.raw`kubernetes|k8s`],
  ["CI/CD", String.raw`ci\s?/\s?cd|cicd`],
  ["Git", String.raw`git(?:hub|lab)?`],
  ["Linux", String.raw`linux`],
  ["REST", String.raw`rest\s?apis?|restful(?:\s?apis?)?`],
  ["GraphQL", String.raw`graphql`],
  ["Figma", String.raw`figma`],
  ["UI/UX", String.raw`ui\s?/\s?ux|ux\s?/\s?ui`],
  ["Prototyping", String.raw`prototyp(?:ing|es?)`],
  ["Power BI", String.raw`power\s?bi`],
  ["Tableau", String.raw`tableau`],
  ["Excel", String.raw`(?:ms\s|microsoft\s|advanced\s)?excel(?!\s+(?:in|at|as|with|under|on|to)\b)`],
  ["Statistics", String.raw`statistics|statistical`],
  ["Machine Learning", String.raw`machine\s?learning|ml`],
  ["Pandas", String.raw`pandas`],
  ["System Design", String.raw`system\s?design`],
  ["Redux", String.raw`redux`],
  ["Next.js", String.raw`next\.?js`],
];

export const SKILL_BANK = BANK.map(([name]) => name);

const COMPILED = BANK.map(([name, src, needs]) => ({
  name,
  needs,
  re: new RegExp(String.raw`(?<![a-z0-9+#])(?:${src})(?![a-z0-9+#])`, "i"),
}));

// Skills mentioned in free text (whole words only: "interest" is not REST, "digital" is not Git).
export const detectSkills = (text = "") =>
  COMPILED.filter((c) => c.re.test(text) && (!c.needs || c.needs.test(text))).map((c) => c.name);

// ---- comparing skills typed by humans: "Node.js" == "NodeJS" == "node" ----
const ALIAS = {
  reactjs: "react", nodejs: "node", expressjs: "express", css: "css3", html5: "html", tailwindcss: "tailwind",
  mongo: "mongodb", postgres: "postgresql", js: "javascript", es6: "javascript", ts: "typescript", nextjs: "next",
  k8s: "kubernetes", ml: "machinelearning", restapi: "rest", restapis: "rest", restful: "rest", restfulapi: "rest",
  amazonwebservices: "aws", golang: "go", vuejs: "vue", angularjs: "angular", cpp: "c++", github: "git", gitlab: "git",
  postgre: "postgresql", powerbi: "powerbi", uxui: "uiux", cicd: "cicd",
};

export const skillKey = (s) => {
  const k = String(s ?? "").toLowerCase().replace(/[\s._\-/]/g, "");
  return ALIAS[k] || k;
};

export const skillKeys = (skills = []) => new Set(skills.map(skillKey).filter(Boolean));
