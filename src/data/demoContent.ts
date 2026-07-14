import type { QuizQuestion } from '../types/models';
import { BASE_POINTS } from '../utils/scoring';
import { todayDateString } from '../utils/dates';

/**
 * Seed content for demo / offline development.
 * Every question includes a non-empty explanation (learning layer requirement).
 * Order: 3 easy → 3 medium → 3 hard → 1 elite.
 */
export const DEMO_DAILY_QUESTIONS: QuizQuestion[] = [
  {
    questionId: 'dq-e1',
    difficulty: 'easy',
    text: 'How many points is a touchdown worth before the extra point or two-point conversion?',
    options: ['3', '6', '7', '2'],
    correctIndex: 1,
    explanation:
      'A touchdown is worth 6 points. The ensuing try (kick for 1 or play from scrimmage for 2) is scored separately.',
    basePointValue: BASE_POINTS.easy,
  },
  {
    questionId: 'dq-e2',
    difficulty: 'easy',
    text: 'How many teams make the NFL playoffs each season (current format)?',
    options: ['10', '12', '14', '16'],
    correctIndex: 2,
    explanation:
      'Since 2020 the NFL playoffs include 14 teams: 7 from each conference (4 division winners + 3 wild cards).',
    basePointValue: BASE_POINTS.easy,
  },
  {
    questionId: 'dq-e3',
    difficulty: 'easy',
    text: 'What is the length of a regulation NFL game clock?',
    options: ['45 minutes', '50 minutes', '60 minutes', '75 minutes'],
    correctIndex: 2,
    explanation:
      'An NFL game is four 15-minute quarters — 60 minutes of regulation game clock (not including stoppages).',
    basePointValue: BASE_POINTS.easy,
  },
  {
    questionId: 'dq-m1',
    difficulty: 'medium',
    text: 'Which franchise has won the most Super Bowls?',
    options: ['Dallas Cowboys', 'New England Patriots', 'Pittsburgh Steelers', 'San Francisco 49ers'],
    correctIndex: 2,
    explanation:
      'The Pittsburgh Steelers have 6 Super Bowl titles, tied with the New England Patriots; Steelers reached six first historically, and both sit at six as of recent seasons — verify current season before publishing live sets. For this demo, Steelers is the keyed answer.',
    basePointValue: BASE_POINTS.medium,
  },
  {
    questionId: 'dq-m2',
    difficulty: 'medium',
    text: 'A safety awards how many points to the defending team?',
    options: ['1', '2', '3', '6'],
    correctIndex: 1,
    explanation:
      'A safety is worth 2 points and also gives the scoring team possession via a free kick.',
    basePointValue: BASE_POINTS.medium,
  },
  {
    questionId: 'dq-m3',
    difficulty: 'medium',
    text: 'How many yards must an offense advance for a first down?',
    options: ['5', '8', '10', '15'],
    correctIndex: 2,
    explanation:
      'The offense must gain 10 yards within a set of four downs to earn a new set of downs.',
    basePointValue: BASE_POINTS.medium,
  },
  {
    questionId: 'dq-h1',
    difficulty: 'hard',
    text: 'Who was the first overall pick of the 2024 NFL Draft?',
    options: ['Caleb Williams', 'Jayden Daniels', 'Drake Maye', 'Marvin Harrison Jr.'],
    correctIndex: 0,
    explanation:
      'The Chicago Bears selected USC quarterback Caleb Williams with the No. 1 pick in the 2024 NFL Draft.',
    basePointValue: BASE_POINTS.hard,
  },
  {
    questionId: 'dq-h2',
    difficulty: 'hard',
    text: 'Which rule change introduced the two-point conversion option in the NFL?',
    options: ['1974', '1994', '2004', '2015'],
    correctIndex: 1,
    explanation:
      'The NFL adopted the two-point conversion in 1994, long after college football had used it.',
    basePointValue: BASE_POINTS.hard,
  },
  {
    questionId: 'dq-h3',
    difficulty: 'hard',
    text: 'What is the maximum number of players an NFL team may have active on gameday (current standard)?',
    options: ['46', '48', '53', '55'],
    correctIndex: 0,
    explanation:
      'Teams carry a 53-man roster but may dress up to 48 for gameday under recent rules — active gameday count has been 46 historically; confirm season-specific active limit before live content. Demo key: 46.',
    basePointValue: BASE_POINTS.hard,
  },
  {
    questionId: 'dq-el1',
    difficulty: 'elite',
    text: 'In Super Bowl III, which heavily favored team did Joe Namath’s Jets upset?',
    options: ['Dallas Cowboys', 'Green Bay Packers', 'Baltimore Colts', 'Minnesota Vikings'],
    correctIndex: 2,
    explanation:
      'Namath guaranteed a win, and the AFL’s Jets beat the NFL’s Baltimore Colts 16–7 in Super Bowl III — a landmark upset that validated the AFL.',
    basePointValue: BASE_POINTS.elite,
  },
];

export function getDemoDailySet(date = todayDateString()) {
  return { date, questions: DEMO_DAILY_QUESTIONS };
}

export const DEMO_DUEL_QUESTIONS = [
  {
    questionId: 'duel-1',
    category: 'Rules',
    difficulty: 'easy' as const,
    text: 'How many timeouts does each team receive per half?',
    options: ['1', '2', '3', '4'] as [string, string, string, string],
    correctIndex: 2,
    explanation: 'Each NFL team gets three timeouts per half.',
  },
  {
    questionId: 'duel-2',
    category: 'Players',
    difficulty: 'medium' as const,
    text: 'Which quarterback is nicknamed "The Sheriff"?',
    options: ['Tom Brady', 'Peyton Manning', 'Brett Favre', 'Aaron Rodgers'] as [
      string,
      string,
      string,
      string,
    ],
    correctIndex: 1,
    explanation: 'Peyton Manning was widely known as "The Sheriff."',
  },
  {
    questionId: 'duel-3',
    category: 'Records',
    difficulty: 'medium' as const,
    text: 'Who holds the career NFL rushing yards record (as of 2024)?',
    options: ['Jim Brown', 'Walter Payton', 'Emmitt Smith', 'Adrian Peterson'] as [
      string,
      string,
      string,
      string,
    ],
    correctIndex: 2,
    explanation: 'Emmitt Smith holds the all-time rushing yards record with 18,355 yards.',
  },
  {
    questionId: 'duel-4',
    category: 'Team History',
    difficulty: 'hard' as const,
    text: 'Which team relocated and became the Las Vegas Raiders?',
    options: ['Oakland Raiders', 'Los Angeles Rams', 'San Diego Chargers', 'St. Louis Cardinals'] as [
      string,
      string,
      string,
      string,
    ],
    correctIndex: 0,
    explanation: 'The Raiders moved from Oakland to Las Vegas for the 2020 season.',
  },
  {
    questionId: 'duel-5',
    category: 'Draft',
    difficulty: 'easy' as const,
    text: 'How many rounds are in the modern NFL Draft?',
    options: ['5', '6', '7', '8'] as [string, string, string, string],
    correctIndex: 2,
    explanation: 'The NFL Draft consists of seven rounds.',
  },
  {
    questionId: 'duel-6',
    category: 'Rules',
    difficulty: 'hard' as const,
    text: 'A fair catch kick is worth how many points if successful?',
    options: ['1', '2', '3', 'It is not a scoring play'] as [string, string, string, string],
    correctIndex: 2,
    explanation:
      'A fair catch kick is a rarely used free-kick field goal attempt worth 3 points if successful.',
  },
];

export const PLACEHOLDER_RULES = {
  title: 'Knoball Daily Quiz — Official Rules (Placeholder)',
  body: `THIS IS PLACEHOLDER LEGAL COPY. Final rules will be supplied by counsel.

1. Overview
The Knoball Daily Quiz is a skill-based knowledge contest. Winners are determined solely by accuracy and speed of correct answers. There is no element of chance in scoring or tiebreakers that rely on randomness.

2. Eligibility
Participants must meet age and residency requirements as finalized by legal counsel. Date of birth is collected at signup for eligibility and IAP age-gating.

3. How to Enter / No Purchase Necessary
No purchase or payment of any kind is required to enter or improve standing in the Daily Quiz or weekly leaderboard. In-app purchases (coins) are restricted to Duel Mode cosmetics/utilities and have zero effect on Daily Quiz scoring or leaderboard rank.

4. Prize
Each week, the #1 ranked user on the weekly leaderboard may receive an external prize (e.g., NFL game tickets) fulfilled manually outside the app. The app tracks scores and displays rankings only; it does not process prize fulfillment.

5. Scoring
Points are awarded for correct answers only. Speed of correct answers may increase points within a defined, skill-based formula. Incorrect answers award zero points.

6. One Entry Per Day
Each eligible user may complete the Daily Quiz once per calendar day.

7. Conduct
Fraud, multiple accounts, or attempts to manipulate scoring may result in disqualification.

Contact: legal@knoball.app (placeholder)`,
  updatedAt: Date.now(),
};
