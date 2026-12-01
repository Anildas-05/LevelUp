import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { MOTIVATIONAL_QUOTES } from '@/data/quotes';
import { MotivationalQuote, QuoteCategory } from '@/types/levelup';

let cachedQuotes: MotivationalQuote[] | null = null;
let inflightRequest: Promise<MotivationalQuote[]> | null = null;

/**
 * Efficiently loads active quotes from Supabase `quotes` table,
 * caching in memory for the session and falling back to the internal
 * curated dataset if Supabase is not configured or unavailable.
 */
export async function loadActiveQuotes(): Promise<MotivationalQuote[]> {
  if (cachedQuotes && cachedQuotes.length > 0) {
    return cachedQuotes;
  }

  if (!isSupabaseConfigured || !supabase) {
    cachedQuotes = MOTIVATIONAL_QUOTES;
    return cachedQuotes;
  }

  if (inflightRequest) {
    return inflightRequest;
  }

  inflightRequest = (async () => {
    try {
      const { data, error } = await supabase
        .from('quotes')
        .select('id, quote_text, author, category, is_active')
        .eq('is_active', true);

      if (error || !data || data.length === 0) {
        return MOTIVATIONAL_QUOTES;
      }

      cachedQuotes = data.map((row) => ({
        id: String(row.id),
        text: String(row.quote_text),
        author: String(row.author || 'LevelUp Bro reminder'),
        category: row.category as QuoteCategory,
        isActive: Boolean(row.is_active),
      }));

      return cachedQuotes;
    } catch {
      return MOTIVATIONAL_QUOTES;
    } finally {
      inflightRequest = null;
    }
  })();

  return inflightRequest;
}

export function clearQuotesCache(): void {
  cachedQuotes = null;
}
