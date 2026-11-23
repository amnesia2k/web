import { RevealItem } from "@/components/motion/Reveal";
import { ContributionGrid, type GridDay } from "@/components/sections/ContributionGrid";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { getContributions, type ContributionDay } from "@/lib/github";

const number = new Intl.NumberFormat("en-US");
const dayLabel = new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const monthLabel = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });

/**
 * "GitHub activity" card at the foot of About: the year's contribution total,
 * current and longest streaks, and the contribution graph in leaf greens.
 * Data is cached for a day (lib/github.ts); if GitHub can't be reached the
 * card is left out.
 */
export async function GitHubActivity({ login, href }: { login: string; href: string }) {
  const calendar = await getContributions(login);
  if (!calendar) return null;

  const days = calendar.weeks.flat().filter((day): day is ContributionDay => day !== null);
  const { current, longest } = streaks(days);

  const weeks: (GridDay | null)[][] = calendar.weeks.map((week) =>
    week.map((day) =>
      day
        ? {
            level: day.level,
            label: `${day.count === 0 ? "No" : number.format(day.count)} contribution${day.count === 1 ? "" : "s"} on ${dayLabel.format(new Date(day.date))}`,
          }
        : null,
    ),
  );

  // A month label over the first week that starts in a new month, skipping
  // one that would crowd the previous label (or the partial first week).
  const months: { week: number; label: string }[] = [];
  calendar.weeks.forEach((week, index) => {
    const first = week.find((day) => day !== null);
    if (!first) return;
    const date = new Date(first.date);
    const previous = index > 0 ? calendar.weeks[index - 1].find((day) => day !== null) : null;
    if (previous && new Date(previous.date).getUTCMonth() === date.getUTCMonth()) return;
    const last = months.at(-1);
    if (last && index - last.week < 3) months.pop();
    months.push({ week: index, label: monthLabel.format(date) });
  });
  if (months[0]?.week === 0 && months[1] && months[1].week < 3) months.shift();

  const total = number.format(calendar.total);

  return (
    <RevealItem className="gh-card" variant="fade">
      <div className="gh-head">
        <div className="gh-summary">
          <p className="eyebrow">GitHub activity</p>
          <p className="gh-total">
            <strong>{total}</strong> contributions in the last year
          </p>
        </div>
        <dl className="gh-stats">
          <div>
            <dt>Current streak</dt>
            <dd>{plural(current, "day", current === days.length)}</dd>
          </div>
          <div>
            <dt>Longest streak</dt>
            <dd>{plural(longest, "day", longest === days.length)}</dd>
          </div>
        </dl>
      </div>
      <ContributionGrid weeks={weeks} months={months} summary={`${total} GitHub contributions in the last year`} />
      <div className="gh-foot">
        <a className="gh-profile" href={href} target="_blank" rel="noopener noreferrer">
          <SocialIcon icon="github" />
          <span>@{login}</span>
          <span aria-hidden="true">↗</span>
        </a>
        <div className="gh-legend" aria-hidden="true">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <i key={level} data-level={level} />
          ))}
          <span>More</span>
        </div>
      </div>
    </RevealItem>
  );
}

/** "12 days"; "366+ days" when the run fills the whole year shown (it may
 *  well go back further than GitHub's calendar does). */
function plural(count: number, word: string, open = false) {
  return `${number.format(count)}${open ? "+" : ""} ${word}${count === 1 ? "" : "s"}`;
}

/** Runs of consecutive days with at least one contribution. Today not having
 *  any yet doesn't break the current streak. */
function streaks(days: ContributionDay[]) {
  let longest = 0;
  let run = 0;
  for (const day of days) {
    run = day.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  let current = 0;
  for (let index = days.length - 1; index >= 0; index--) {
    if (days[index].count > 0) current++;
    else if (index !== days.length - 1) break;
  }
  return { current, longest };
}
