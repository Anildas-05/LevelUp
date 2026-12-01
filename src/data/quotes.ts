import { MotivationalQuote } from '@/types/levelup';

/**
 * Curated internal library of 105 motivational quotes with verified attributions
 * or "LevelUp reminder" / "Anonymous", categorized across the 8 LevelUp quote categories.
 * Used directly when offline/unconfigured and as a seamless fallback for the Supabase quotes table.
 */
export const MOTIVATIONAL_QUOTES: MotivationalQuote[] = [
  { id: 'q001', text: 'Great things are done by a series of small things brought together.', author: 'Vincent van Gogh', category: 'Growth' },
  { id: 'q002', text: 'Discipline is choosing what you want most over what you want now.', author: 'LevelUp Bro reminder', category: 'Discipline' },
  { id: 'q003', text: 'The secret of getting ahead is getting started.', author: 'Mark Twain', category: 'Discipline' },
  { id: 'q004', text: 'Success is the sum of small efforts, repeated day in and day out.', author: 'Robert Collier', category: 'Discipline' },
  { id: 'q005', text: 'Your future is created by what you do today, not tomorrow.', author: 'Anonymous', category: 'Growth' },
  { id: 'q006', text: "Don't wish it were easier. Wish you were better.", author: 'Jim Rohn', category: 'Resilience' },
  { id: 'q007', text: "Consistency beats intensity when intensity isn't consistent.", author: 'LevelUp Bro reminder', category: 'Discipline' },
  { id: 'q008', text: "You don't have to be extreme, just consistent.", author: 'LevelUp Bro reminder', category: 'Discipline' },
  { id: 'q009', text: 'Work quietly. Let your progress speak.', author: 'LevelUp Bro reminder', category: 'Discipline' },
  { id: 'q010', text: 'Every expert was once a beginner.', author: 'Helen Hayes', category: 'Learning' },
  { id: 'q011', text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', author: 'Will Durant', category: 'Discipline' },
  { id: 'q012', text: 'It does not matter how slowly you go as long as you do not stop.', author: 'Confucius', category: 'Resilience' },
  { id: 'q013', text: 'Well begun is half done.', author: 'Aristotle', category: 'General' },
  { id: 'q014', text: 'Action is the foundational key to all success.', author: 'Pablo Picasso', category: 'Career' },
  { id: 'q015', text: 'Do what you can, with what you have, where you are.', author: 'Theodore Roosevelt', category: 'Resilience' },
  { id: 'q016', text: 'Nothing will work unless you do.', author: 'Maya Angelou', category: 'Discipline' },
  { id: 'q017', text: 'Hard work beats talent when talent does not work hard.', author: 'Tim Notke', category: 'Fitness' },
  { id: 'q018', text: 'The only way to do great work is to love what you do.', author: 'Steve Jobs', category: 'Career' },
  { id: 'q019', text: 'Whether you think you can, or you think you can’t—you’re right.', author: 'Henry Ford', category: 'Growth' },
  { id: 'q020', text: 'First, solve the problem. Then, write the code.', author: 'John Johnson', category: 'Coding' },
  { id: 'q021', text: 'Simplicity is the soul of efficiency.', author: 'Austin Freeman', category: 'Coding' },
  { id: 'q022', text: 'Make it work, make it right, make it fast.', author: 'Kent Beck', category: 'Coding' },
  { id: 'q023', text: 'Simplicity is prerequisite for reliability.', author: 'Edsger W. Dijkstra', category: 'Coding' },
  { id: 'q024', text: 'The best way to predict the future is to invent it.', author: 'Alan Kay', category: 'Career' },
  { id: 'q025', text: 'Quality is not an act, it is a habit.', author: 'Aristotle', category: 'Discipline' },
  { id: 'q026', text: 'Strength does not come from winning. Your struggles develop your strengths.', author: 'Arnold Schwarzenegger', category: 'Fitness' },
  { id: 'q027', text: 'Take care of your body. It is the only place you have to live.', author: 'Jim Rohn', category: 'Fitness' },
  { id: 'q028', text: 'He who has a why to live can bear almost any how.', author: 'Friedrich Nietzsche', category: 'Resilience' },
  { id: 'q029', text: 'You miss 100% of the shots you don’t take.', author: 'Wayne Gretzky', category: 'Career' },
  { id: 'q030', text: 'It always seems impossible until it’s done.', author: 'Nelson Mandela', category: 'Resilience' },
  { id: 'q031', text: 'Fall seven times, stand up eight.', author: 'Japanese Proverb', category: 'Resilience' },
  { id: 'q032', text: 'An investment in knowledge pays the best interest.', author: 'Benjamin Franklin', category: 'Learning' },
  { id: 'q033', text: 'Live as if you were to die tomorrow. Learn as if you were to live forever.', author: 'Mahatma Gandhi', category: 'Learning' },
  { id: 'q034', text: 'The beautiful thing about learning is that nobody can take it away from you.', author: 'B.B. King', category: 'Learning' },
  { id: 'q035', text: 'Patience is bitter, but its fruit is sweet.', author: 'Jean-Jacques Rousseau', category: 'Growth' },
  { id: 'q036', text: 'Genius is one percent inspiration and ninety-nine percent perspiration.', author: 'Thomas Edison', category: 'Discipline' },
  { id: 'q037', text: 'Opportunity is missed by most people because it is dressed in overalls and looks like work.', author: 'Thomas Edison', category: 'Career' },
  { id: 'q038', text: 'I am always doing that which I cannot do, in order that I may learn how to do it.', author: 'Pablo Picasso', category: 'Learning' },
  { id: 'q039', text: 'Energy and persistence conquer all things.', author: 'Benjamin Franklin', category: 'Resilience' },
  { id: 'q040', text: 'He who conquers himself is the mightiest warrior.', author: 'Confucius', category: 'Discipline' },
  { id: 'q041', text: 'Knowing is not enough; we must apply. Willing is not enough; we must do.', author: 'Johann Wolfgang von Goethe', category: 'Growth' },
  { id: 'q042', text: 'Fortune favors the bold.', author: 'Virgil', category: 'Career' },
  { id: 'q043', text: 'No man is free who is not master of himself.', author: 'Epictetus', category: 'Discipline' },
  { id: 'q044', text: 'How long are you going to wait before you demand the best for yourself?', author: 'Epictetus', category: 'Growth' },
  { id: 'q045', text: 'Luck is what happens when preparation meets opportunity.', author: 'Seneca', category: 'Career' },
  { id: 'q046', text: 'Difficulties strengthen the mind, as labor does the body.', author: 'Seneca', category: 'Fitness' },
  { id: 'q047', text: 'Waste no more time arguing about what a good person should be. Be one.', author: 'Marcus Aurelius', category: 'Discipline' },
  { id: 'q048', text: 'The impediment to action advances action. What stands in the way becomes the way.', author: 'Marcus Aurelius', category: 'Resilience' },
  { id: 'q049', text: 'You have power over your mind—not outside events. Realize this, and you will find strength.', author: 'Marcus Aurelius', category: 'Resilience' },
  { id: 'q050', text: 'Begin at once to live, and count each separate day as a separate life.', author: 'Seneca', category: 'General' },
  { id: 'q051', text: 'Small daily improvements over time lead to stunning results.', author: 'LevelUp Bro reminder', category: 'Growth' },
  { id: 'q052', text: 'One problem solved today is one less barrier tomorrow.', author: 'LevelUp Bro reminder', category: 'Coding' },
  { id: 'q053', text: 'Show up on the days you least feel like it; those reps count double.', author: 'LevelUp Bro reminder', category: 'Fitness' },
  { id: 'q054', text: 'Protect your focus like your most valuable asset.', author: 'LevelUp Bro reminder', category: 'Discipline' },
  { id: 'q055', text: 'Momentum is built in quiet hours when nobody is watching.', author: 'LevelUp Bro reminder', category: 'Discipline' },
  { id: 'q056', text: 'Mastery is a byproduct of deliberate repetition.', author: 'LevelUp Bro reminder', category: 'Learning' },
  { id: 'q057', text: 'Do not confuse motion with progress. Ship something meaningful today.', author: 'LevelUp Bro reminder', category: 'Career' },
  { id: 'q058', text: 'Every line of clean code is a vote for your future self.', author: 'LevelUp Bro reminder', category: 'Coding' },
  { id: 'q059', text: 'Rest when you need to, never quit when it gets hard.', author: 'LevelUp Bro reminder', category: 'Fitness' },
  { id: 'q060', text: 'Clarity comes from action, not from overthinking.', author: 'LevelUp Bro reminder', category: 'Growth' },
  { id: 'q061', text: 'Build systems that make winning your default behavior.', author: 'LevelUp Bro reminder', category: 'Discipline' },
  { id: 'q062', text: 'A single focused hour beats four distracted ones.', author: 'LevelUp Bro reminder', category: 'Learning' },
  { id: 'q063', text: 'Your standards determine your trajectory.', author: 'LevelUp Bro reminder', category: 'Growth' },
  { id: 'q064', text: 'Read the error carefully, isolate the cause, and keep moving forward.', author: 'LevelUp Bro reminder', category: 'Coding' },
  { id: 'q065', text: 'Train your body to support the ambition of your mind.', author: 'LevelUp Bro reminder', category: 'Fitness' },
  { id: 'q066', text: 'Confidence is earned through preparation and kept promises.', author: 'LevelUp Bro reminder', category: 'Career' },
  { id: 'q067', text: 'Keep the promise you made to yourself this morning.', author: 'LevelUp Bro reminder', category: 'Discipline' },
  { id: 'q068', text: 'Compound growth looks slow until it suddenly looks unstoppable.', author: 'LevelUp Bro reminder', category: 'Growth' },
  { id: 'q069', text: 'Today’s discomfort is tomorrow’s baseline.', author: 'LevelUp Bro reminder', category: 'Fitness' },
  { id: 'q070', text: 'Learn the fundamentals deeply; frameworks change, principles endure.', author: 'LevelUp Bro reminder', category: 'Coding' },
  { id: 'q071', text: 'Measure yourself against who you were last month.', author: 'LevelUp Bro reminder', category: 'Growth' },
  { id: 'q072', text: 'When motivation fades, rely on your routine.', author: 'LevelUp Bro reminder', category: 'Discipline' },
  { id: 'q073', text: 'Finish what you start before chasing the next shiny thing.', author: 'LevelUp Bro reminder', category: 'Career' },
  { id: 'q074', text: 'Progress is rarely linear; zoom out and trust the trend.', author: 'LevelUp Bro reminder', category: 'Resilience' },
  { id: 'q075', text: 'A clear plan removes half the friction of starting.', author: 'LevelUp Bro reminder', category: 'General' },
  { id: 'q076', text: 'Stay humble enough to learn, bold enough to build.', author: 'LevelUp Bro reminder', category: 'Career' },
  { id: 'q077', text: 'The gap between where you are and where you want to be is daily execution.', author: 'LevelUp Bro reminder', category: 'Discipline' },
  { id: 'q078', text: 'Turn dead time into deep practice.', author: 'LevelUp Bro reminder', category: 'Learning' },
  { id: 'q079', text: 'Great careers are built one finished project at a time.', author: 'LevelUp Bro reminder', category: 'Career' },
  { id: 'q080', text: 'Never miss twice. If you slip today, reset tomorrow.', author: 'LevelUp Bro reminder', category: 'Discipline' },
  { id: 'q081', text: 'The best time to plant a tree was 20 years ago. The second best time is now.', author: 'Chinese Proverb', category: 'Growth' },
  { id: 'q082', text: 'Vision without execution is hallucination.', author: 'Thomas Edison', category: 'Career' },
  { id: 'q083', text: 'What gets measured gets managed.', author: 'Peter Drucker', category: 'General' },
  { id: 'q084', text: 'Plans are nothing; planning is everything.', author: 'Dwight D. Eisenhower', category: 'General' },
  { id: 'q085', text: 'Efficiency is doing things right; effectiveness is doing the right things.', author: 'Peter Drucker', category: 'Career' },
  { id: 'q086', text: 'A journey of a thousand miles begins with a single step.', author: 'Lao Tzu', category: 'General' },
  { id: 'q087', text: 'He who has a thousand friends has not a friend to spare, and he who has one enemy will meet him everywhere.', author: 'Ali ibn Abi Talib', category: 'General' },
  { id: 'q088', text: 'I skate to where the puck is going to be, not where it has been.', author: 'Wayne Gretzky', category: 'Career' },
  { id: 'q089', text: 'The only limit to our realization of tomorrow will be our doubts of today.', author: 'Franklin D. Roosevelt', category: 'Resilience' },
  { id: 'q090', text: 'Courage is not having the strength to go on; it is going on when you don’t have the strength.', author: 'Theodore Roosevelt', category: 'Resilience' },
  { id: 'q091', text: 'Start where you are. Use what you have. Do what you can.', author: 'Arthur Ashe', category: 'Resilience' },
  { id: 'q092', text: 'Perseverance is failing 19 times and succeeding the 20th.', author: 'Julie Andrews', category: 'Resilience' },
  { id: 'q093', text: 'In the middle of difficulty lies opportunity.', author: 'Albert Einstein', category: 'Resilience' },
  { id: 'q094', text: 'A person who never made a mistake never tried anything new.', author: 'Albert Einstein', category: 'Learning' },
  { id: 'q095', text: 'Strive not to be a success, but rather to be of value.', author: 'Albert Einstein', category: 'Career' },
  { id: 'q096', text: 'Excellence is an art won by training and habituation.', author: 'Aristotle', category: 'Discipline' },
  { id: 'q097', text: 'The harder the conflict, the more glorious the triumph.', author: 'Thomas Paine', category: 'Resilience' },
  { id: 'q098', text: 'Do not wait to strike till the iron is hot; but make it hot by striking.', author: 'William Butler Yeats', category: 'Discipline' },
  { id: 'q099', text: 'Success usually comes to those who are too busy to be looking for it.', author: 'Henry David Thoreau', category: 'Career' },
  { id: 'q100', text: 'What you get by achieving your goals is not as important as what you become by achieving your goals.', author: 'Zig Ziglar', category: 'Growth' },
  { id: 'q101', text: 'You are never too old to set another goal or to dream a new dream.', author: 'C.S. Lewis', category: 'Growth' },
  { id: 'q102', text: 'If you want something you have never had, you must be willing to do something you have never done.', author: 'Anonymous', category: 'Growth' },
  { id: 'q103', text: 'Sweat saves blood, blood saves lives, but brains save both.', author: 'Erwin Rommel', category: 'General' },
  { id: 'q104', text: 'Stay curious, stay disciplined, stay hungry.', author: 'LevelUp Bro reminder', category: 'Learning' },
  { id: 'q105', text: 'Become better. Every single day.', author: 'LevelUp Bro reminder', category: 'General' },
];

const SESSION_QUOTE_KEY = 'levelup-session-quote-id';
const LAST_QUOTE_KEY = 'levelup-last-quote-id';

export function pickRandomQuoteFromPool(
  pool: MotivationalQuote[],
  excludeId?: string | null
): MotivationalQuote {
  const source = pool.length > 0 ? pool : MOTIVATIONAL_QUOTES;
  const filtered = excludeId && source.length > 1
    ? source.filter((q) => q.id !== excludeId)
    : source;
  const index = Math.floor(Math.random() * filtered.length);
  return filtered[index] ?? source[0];
}

export function getRandomQuoteExcluding(excludeId?: string | null): MotivationalQuote {
  return pickRandomQuoteFromPool(MOTIVATIONAL_QUOTES, excludeId);
}

/**
 * Selects a quote once per fresh browser/app session (stored in sessionStorage),
 * ensuring it does not repeat the quote shown in the previous session (stored in localStorage).
 */
export function getSessionQuote(pool: MotivationalQuote[] = MOTIVATIONAL_QUOTES): MotivationalQuote {
  if (typeof window === 'undefined') {
    return pool[0] ?? MOTIVATIONAL_QUOTES[0];
  }

  const existingSessionId = window.sessionStorage.getItem(SESSION_QUOTE_KEY);
  if (existingSessionId) {
    const found = pool.find((q) => q.id === existingSessionId);
    if (found) return found;
  }

  const lastQuoteId = window.localStorage.getItem(LAST_QUOTE_KEY);
  const picked = pickRandomQuoteFromPool(pool, lastQuoteId);

  window.sessionStorage.setItem(SESSION_QUOTE_KEY, picked.id);
  window.localStorage.setItem(LAST_QUOTE_KEY, picked.id);

  return picked;
}

export function setSessionQuote(quote: MotivationalQuote): void {
  if (typeof window === 'undefined') return;
  window.sessionStorage.setItem(SESSION_QUOTE_KEY, quote.id);
  window.localStorage.setItem(LAST_QUOTE_KEY, quote.id);
}
