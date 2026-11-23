import { cacheLife } from "next/cache";

export type ContributionDay = {
  /** YYYY-MM-DD */
  date: string;
  count: number;
  /** 0 (none) to 4 (busiest), GitHub's own quartiles. */
  level: 0 | 1 | 2 | 3 | 4;
};

export type ContributionCalendar = {
  total: number;
  /** One entry per week (Sunday first), oldest first; the first and last weeks can be partial. */
  weeks: (ContributionDay | null)[][];
};

const HEADERS = { "User-Agent": "portfolio-site" };

/**
 * The last year of GitHub contributions for `login`, refreshed daily.
 *
 * With GITHUB_TOKEN set (any token, no scopes needed) it uses GitHub's
 * GraphQL API. Without one it reads the public contributions calendar that
 * GitHub profiles load. Returns null if neither works, so the graph is
 * simply left out rather than breaking the page.
 */
export async function getContributions(login: string): Promise<ContributionCalendar | null> {
  "use cache";
  cacheLife("days");

  try {
    const token = process.env.GITHUB_TOKEN;
    return token ? await fromGraphQL(login, token) : await fromPublicCalendar(login);
  } catch (error) {
    console.error(`GitHub contributions for ${login} could not be loaded`, error);
    return null;
  }
}

const LEVELS = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
} as const;

type GraphQLResponse = {
  data?: {
    user: {
      contributionsCollection: {
        contributionCalendar: {
          totalContributions: number;
          weeks: {
            contributionDays: {
              date: string;
              weekday: number;
              contributionCount: number;
              contributionLevel: keyof typeof LEVELS;
            }[];
          }[];
        };
      };
    } | null;
  };
};

async function fromGraphQL(login: string, token: string): Promise<ContributionCalendar> {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { ...HEADERS, Authorization: `bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      query: `query ($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar {
        totalContributions weeks { contributionDays { date weekday contributionCount contributionLevel } }
      } } } }`,
      variables: { login },
    }),
  });
  if (!response.ok) throw new Error(`GitHub GraphQL ${response.status}`);
  const json = (await response.json()) as GraphQLResponse;
  const calendar = json.data?.user?.contributionsCollection.contributionCalendar;
  if (!calendar) throw new Error("GitHub GraphQL returned no calendar");

  return {
    total: calendar.totalContributions,
    weeks: calendar.weeks.map((week) => {
      const days: (ContributionDay | null)[] = Array(7).fill(null);
      for (const day of week.contributionDays) {
        days[day.weekday] = { date: day.date, count: day.contributionCount, level: LEVELS[day.contributionLevel] };
      }
      return days;
    }),
  };
}

/**
 * Parses github.com/users/<login>/contributions. Each day is a cell with
 * `data-date`, `data-level` and an id of `contribution-day-component-<weekday>-<week>`;
 * its count is in a matching <tool-tip for="…">"9 contributions on …"</tool-tip>.
 */
async function fromPublicCalendar(login: string): Promise<ContributionCalendar> {
  const response = await fetch(`https://github.com/users/${encodeURIComponent(login)}/contributions`, {
    headers: HEADERS,
  });
  if (!response.ok) throw new Error(`GitHub contributions page ${response.status}`);
  const html = await response.text();

  const counts = new Map<string, number>();
  for (const [, id, text] of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const match = /^\s*([\d,]+)\+?\s+contributions?/.exec(text);
    counts.set(id, match ? Number(match[1].replace(/,/g, "")) : 0);
  }

  const weeks: (ContributionDay | null)[][] = [];
  for (const [cell] of html.matchAll(/<td\b[^>]*\bContributionCalendar-day\b[^>]*>/g)) {
    const id = /\bid="contribution-day-component-(\d)-(\d+)"/.exec(cell);
    const date = /\bdata-date="(\d{4}-\d{2}-\d{2})"/.exec(cell)?.[1];
    const level = Number(/\bdata-level="(\d)"/.exec(cell)?.[1] ?? 0);
    if (!id || !date) continue;
    const weekday = Number(id[1]);
    const week = Number(id[2]);
    weeks[week] ??= Array(7).fill(null);
    weeks[week][weekday] = {
      date,
      count: counts.get(id[0].slice(4, -1)) ?? 0,
      level: Math.min(4, Math.max(0, level)) as ContributionDay["level"],
    };
  }
  if (weeks.length === 0) throw new Error("No contribution cells found");

  const heading = /([\d,]+)\s+contributions?\s+in the last year/.exec(html);
  const total = heading
    ? Number(heading[1].replace(/,/g, ""))
    : weeks.flat().reduce((sum, day) => sum + (day?.count ?? 0), 0);

  return { total, weeks: Array.from(weeks, (week) => week ?? Array(7).fill(null)) };
}
