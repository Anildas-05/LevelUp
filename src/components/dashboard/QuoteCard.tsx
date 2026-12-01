import { useEffect, useState } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import {
  getSessionQuote,
  MOTIVATIONAL_QUOTES,
  pickRandomQuoteFromPool,
  setSessionQuote,
} from '@/data/quotes';
import { loadActiveQuotes } from '@/services/quotesService';
import { MotivationalQuote } from '@/types/levelup';

export function QuoteCard() {
  const [pool, setPool] = useState<MotivationalQuote[]>(MOTIVATIONAL_QUOTES);
  const [quote, setQuote] = useState<MotivationalQuote>(() => getSessionQuote());
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    let mounted = true;
    loadActiveQuotes().then((activeQuotes) => {
      if (!mounted || activeQuotes.length === 0) return;
      setPool(activeQuotes);

      const currentSessionQuote = getSessionQuote(activeQuotes);
      setQuote((prev) => {
        if (prev.text === currentSessionQuote.text) return prev;
        return currentSessionQuote;
      });
    });

    return () => {
      mounted = false;
    };
  }, []);

  const handleRefresh = () => {
    const next = pickRandomQuoteFromPool(pool, quote.id);
    setSessionQuote(next);
    setQuote(next);
    setAnimKey((prev) => prev + 1);
  };

  return (
    <Card className="animate-fade-up relative flex min-h-[290px] flex-col justify-between overflow-hidden p-5 sm:p-6">
      {/* Subtle Anime Companion Backdrop */}
      <div className="pointer-events-none absolute inset-0">
        <img
          src="/images/anime-companion.jpg"
          alt=""
          className="h-full w-full object-cover object-top opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-surface)] via-[var(--bg-surface)]/88 to-[var(--bg-surface)]/65" />
      </div>

      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <img
            src="/images/anime-companion.jpg"
            alt="Daily Signal Companion"
            className="h-8 w-8 rounded-lg border border-[#A78BFA]/40 object-cover shadow-sm"
          />
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[var(--accent-emerald)] uppercase">
              <Sparkles className="h-3 w-3" />
              <span>Daily Signal</span>
            </div>
            <p className="text-[10px] text-[var(--text-muted)]">{quote.category}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          className="group rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/80 p-1.5 text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          aria-label="New motivational quote"
          title="New quote"
        >
          <RefreshCw className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-90" />
        </button>
      </div>

      <div key={animKey} className="animate-quote-fade relative z-10 mt-4">
        <p className="text-sm leading-relaxed font-medium text-[var(--text-primary)]">
          “{quote.text}”
        </p>
        <p className="mt-2.5 text-xs font-medium text-[var(--text-secondary)]">
          — {quote.author}
        </p>
      </div>
    </Card>
  );
}
