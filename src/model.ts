import {
  LayoutDashboard,
  Sun,
  Inbox,
  CalendarDays,
  Layers,
  CheckSquare2,
  Map,
  Target,
  BookOpen,
  Lightbulb,
  FlaskConical,
  Files,
  Bookmark,
  BriefcaseBusiness,
  Users,
  Wallet,
  ChartNoAxesCombined,
  ChartPie,
  Repeat,
  NotebookPen,
  Timer,
  GraduationCap,
  CalendarCheck,
  Sparkles,
  Workflow,
  Trash2,
  Settings,
  Milestone,
  FileText,
  MousePointerClick,
  AudioLines,
  Box,
  Orbit,
  Hexagon,
  Triangle,
  Code2,
  PenTool,
  Star,
  Clock,
  Library,
  Folder,
  Focus,
} from "lucide-react";
export const icons: any = {
  Overview: LayoutDashboard,
  Today: Sun,
  Inbox,
  Calendar: CalendarDays,
  Projects: Layers,
  Tasks: CheckSquare2,
  Roadmaps: Map,
  Goals: Target,
  Research: BookOpen,
  Ideas: Lightbulb,
  Lab: FlaskConical,
  Documents: Files,
  Resources: Bookmark,
  Businesses: BriefcaseBusiness,
  CRM: Users,
  Finances: Wallet,
  Analytics: ChartNoAxesCombined,
  Habits: Repeat,
  Journal: NotebookPen,
  "Time tracking": Timer,
  Learning: GraduationCap,
  Reviews: CalendarCheck,
  Assistant: Sparkles,
  Automations: Workflow,
  Trash: Trash2,
  Settings,
  Milestones: Milestone,
  Activities: MousePointerClick,
  Templates: Library,
  Focus,
};
export const groups = {
  "": ["Overview", "Today", "Inbox", "Calendar"],
  Workspace: ["Projects", "Tasks", "Roadmaps", "Goals"],
  Explore: ["Research", "Lab", "Ideas", "Documents", "Resources"],
  Business: ["Businesses", "CRM", "Activities", "Finances", "Analytics"],
  Personal: ["Habits", "Journal", "Time tracking", "Learning", "Reviews"],
  System: ["Assistant", "Automations", "Templates", "Trash"],
};
export const symbols = {
  Wave: AudioLines,
  Cube: Box,
  Layers,
  Orbit,
  Hexagon,
  Triangle,
  Code: Code2,
  Design: PenTool,
  Star,
  Clock,
  Folder,
  FileText,
  ChartPie,
};
export const colors = {
  Blue: "#83aaff",
  Violet: "#b399ff",
  Orange: "#ffad72",
  Green: "#68d5a5",
  Rose: "#f38cad",
  Cyan: "#63cfe5",
  Yellow: "#e5c774",
};
export type Item = {
  id: string;
  kind: string;
  title: string;
  [k: string]: any;
};
export const pick = (s: string) => s.split("|");
export const kinds: any = {
  Tasks: [
    "task",
    "Planned|In progress|Waiting|Blocked|Backlog|Inbox|Completed|Cancelled",
    "date time minutes priority project category repeat dependency steps",
  ],
  Calendar: [
    "event",
    "Scheduled|Completed|Cancelled",
    "date time minutes project repeat color location",
  ],
  Projects: [
    "project",
    "Active|Idea|Researching|Validating|Planning|Building|Launched|Growing|On hold|Completed|Archived|Abandoned",
    "icon color business goal start date objective next blocker budget stack url progress",
  ],
  Roadmaps: [
    "roadmap",
    "Planning|Active|On hold|Completed",
    "start date project goal objective risks",
  ],
  Milestones: [
    "milestone",
    "Planned|In progress|Blocked|Completed",
    "roadmap phase start date dependency project",
  ],
  Goals: [
    "goal",
    "Active|On hold|Completed",
    "start date metric target current business",
  ],
  Research: [
    "research entry",
    "To explore|Researching|Analyzing|Ready to test|Validated|Inconclusive|Rejected|Archived",
    "project category url sources question evidence contrary confidence findings next",
  ],
  Lab: [
    "experiment",
    "Proposed|Queued|Running|Successful|Failed|Inconclusive|Paused|Completed",
    "project start date hypothesis criteria method tools budget cost metrics results decision",
  ],
  Ideas: [
    "idea",
    "Inbox|Cooling off|Evaluating|Validated|Rejected|Archived",
    "category problem audience solution demand speed reach income profit leverage edge scale capital fit date",
  ],
  Documents: [
    "document",
    "Draft|Published|Archived",
    "project folder url parent",
  ],
  Resources: [
    "resource",
    "Saved|Read later|Reviewed|Archived",
    "category url project folder rating prompt",
  ],
  Businesses: [
    "business",
    "Active|Validating|Paused|Closed",
    "icon color start market offer pricing objective budget next",
  ],
  CRM: [
    "lead",
    "Identified|Qualified|Contacted|Replied|Interested|Discovery scheduled|Proposal sent|Negotiating|Won|Lost|Follow up later",
    "business contact email url source permission value date problem offer next project",
  ],
  Activities: [
    "sales activity",
    "Prospect researched|Message sent|Follow-up|Reply|Positive reply|Meeting booked|Proposal sent|Closed",
    "date lead business",
  ],
  Finances: [
    "transaction",
    "Revenue|Expense|Invoice|Subscription|MRR|Budget|Savings",
    "amount currency rate date business lead project",
  ],
  Habits: ["habit", "Active|Paused", "category target"],
  Journal: [
    "entry",
    "Daily|Reflection|Gratitude",
    "date mood wins lessons next",
  ],
  "Time tracking": [
    "session",
    "Work|Deep focus|Learning|Break",
    "date minutes project category task",
  ],
  Learning: [
    "learning plan",
    "Planned|Learning|Completed",
    "project category date url progress next",
  ],
  Reviews: [
    "review",
    "Weekly|Monthly|Quarterly|Annual",
    "date wins lessons blocker next",
  ],
  Automations: ["rule", "Enabled|Paused", "trigger action project"],
  Templates: ["template", "Active|Archived", "type"],
};
export const labels: any = {
  date: "Due / review date",
  start: "Start date",
  time: "Start time",
  minutes: "Duration (min)",
  priority: "Priority",
  steps: "Subtasks · one per line",
  url: "Link",
  progress: "Progress override (%)",
  next: "Next action",
  target: "Target",
  current: "Current value",
  budget: "Budget (USD)",
  cost: "Actual cost (USD)",
  value: "Deal value (USD)",
  amount: "Amount",
  rate: "USD per unit of currency",
  sources: "Sources and publication dates",
  contrary: "Contradictory evidence",
  reach: "Acquisition",
  income: "Revenue potential",
  capital: "Low investment",
  edge: "Defensibility",
  fit: "Founder fit",
  leverage: "AI leverage",
  speed: "Speed to revenue",
  parent: "Parent document",
  permission: "Contact permission",
  type: "Create in",
  metrics: "Metrics · one per line",
  prompt: "Prompt text",
  repeat: "Repeat",
  goal: "Goal",
  trigger: "When a record is saved",
  action: "Create for review",
};
export const options: any = {
  priority: pick("High|Medium|Low|None|Urgent"),
  repeat: pick("Never|Daily|Weekdays|Weekly|Monthly"),
  icon: Object.keys(symbols),
  color: Object.keys(colors),
  currency: pick("USD|PKR|EUR|GBP|AED"),
  metric: pick("Manual|Collected revenue|Completed tasks|Focus hours"),
  permission: pick("Unknown|Invited|Permitted|Opted out"),
  confidence: pick("Low|Medium|High"),
  decision: pick("Pending|Continue|Iterate|Integrate|Launch|Archive|Abandon"),
  trigger: pick(
    "Task completed|Project completed|Lead replied|Payment recorded|Experiment finished|Research validated",
  ),
  action: pick("Follow-up task|Review document|Inbox reminder"),
  type: Object.keys(kinds).filter((k) => k !== "Templates"),
};
export const relations: any = {
  project: "Projects",
  business: "Businesses",
  roadmap: "Roadmaps",
  goal: "Goals",
  task: "Tasks",
  lead: "CRM",
  parent: "Documents",
  dependency: "Tasks|Milestones",
};
export const ratings = pick(
  "demand|speed|reach|income|profit|leverage|edge|scale|capital|fit",
);
export const numberKeys = [
  "minutes",
  "progress",
  "budget",
  "cost",
  "rating",
  "value",
  "amount",
  "rate",
  "target",
  "current",
  ...ratings,
];
export const longKeys = pick(
  "steps|objective|risks|sources|evidence|contrary|findings|hypothesis|criteria|method|metrics|results|problem|solution|prompt|wins|lessons",
);
export const score = (i: Item) =>
  Math.round(
    ratings.reduce(
      (n, k, j) =>
        n + Number(i[k] || 0) * [15, 15, 15, 15, 10, 10, 5, 5, 5, 5][j],
      0,
    ),
  ) / 10;
export const done = (i: Item) =>
  [
    "Completed",
    "Cancelled",
    "Won",
    "Lost",
    "Archived",
    "Abandoned",
    "Closed",
    "Rejected",
    "Failed",
    "Successful",
  ].includes(i.status);
export const id = () => crypto.randomUUID();
export const iso = (d: Date) => d.toISOString().slice(0, 10);
export const dateObj = (s: string) => new Date(s + "T12:00:00Z");
export const fmt = (s: string, o: any = { month: "short", day: "numeric" }) =>
  s ? dateObj(s).toLocaleDateString("en-US", { ...o, timeZone: "UTC" }) : "";
export const add = (s: string, n: number) =>
  iso(new Date(+dateObj(s) + 86400000 * n));
export const nowIn = (tz: string) =>
  new Date().toLocaleString("sv-SE", { timeZone: tz });
export const clock = (m: number) =>
  ("0" + (Math.floor(m / 60) % 24)).slice(-2) +
  ":" +
  ("0" + (m % 60)).slice(-2);
export const minute = (s: string) =>
  s ? +s.slice(0, 2) * 60 + +s.slice(3) : 0;
export const am = (s: string) =>
  s
    ? (+s.slice(0, 2) % 12 || 12) +
      s.slice(2, 5) +
      (+s.slice(0, 2) >= 12 ? " PM" : " AM")
    : "Anytime";
export const money = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  });
export function nextDay(s: string, r: string) {
  if (r === "Monthly") {
    let d = dateObj(s),
      j = d.getUTCDate();
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() + 2);
    d.setUTCDate(0);
    d.setUTCDate(Math.min(j, d.getUTCDate()));
    return iso(d);
  }
  let a = add(s, r === "Weekly" ? 7 : 1);
  while (r === "Weekdays" && [6, 0].includes(dateObj(a).getUTCDay()))
    a = add(a, 1);
  return a;
}
export const fields = (kind: string) => kinds[kind][2].split(" ");
export function fresh(kind: string, today: string, data: any = {}): Item {
  let i: any = {
    id: id(),
    kind,
    title: "",
    status: pick(kinds[kind][1])[0],
    updated: Date.now(),
  };
  for (const k of fields(kind)) {
    if (options[k]) i[k] = options[k][0];
    if (k === "minutes") i.minutes = 30;
    if (
      k === "date" &&
      [
        "Journal",
        "Calendar",
        "Time tracking",
        "Activities",
        "Reviews",
        "Finances",
        "Tasks",
      ].includes(kind)
    )
      i.date = today;
    if (k === "rate") i.rate = 1;
    if (k === "target") i.target = kind === "Habits" ? 7 : 100;
    if (ratings.includes(k)) i[k] = 5;
  }
  return { ...i, ...data };
}
export const defaults = {
  name: "",
  workspace: "Personal",
  tz: "Asia/Karachi",
  theme: "Dark",
  accent: "Blue",
  compact: false,
  limit: 3,
  weekly: 75,
  experiment: 4,
  hidden: [],
  collapsed: [],
  widgets: ["Priorities", "Schedule", "Projects", "Goals", "Habits"],
  start: 9,
  end: 22,
};
