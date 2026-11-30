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

      // Re-resolve current session quote against database pool if needed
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
    <Card className="flex flex-col justify-between p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
          <Sparkles className="h-3.5 w-3.5 text-[var(--accent-emerald)]" />
          <span>Daily Signal</span>
          <span className="text-[var(--border-strong)]">·</span>
          <span className="text-[var(--text-muted)]">{quote.category}</span>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          className="rounded-md p-1 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          aria-label="New motivational quote"
          title="New quote"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      </div>

      <div key={animKey} className="animate-quote-fade mt-3">
        <p className="text-[13px] leading-relaxed font-medium text-[var(--text-primary)]">
          “{quote.text}”
        </p>
        <p className="mt-2 text-xs text-[var(--text-muted)]">— {quote.author}</p>
      </div>
    </Card>
  );
}
