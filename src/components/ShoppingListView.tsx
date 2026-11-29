import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChefHat,
  ListChecks,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ShoppingListItem } from '../types/chat';
import { getRegionCurrencyMeta } from '../utils/tokenEconomy';

interface ShoppingListViewProps {
  items: ShoppingListItem[];
  regionId: string;
  onChangeItems: (updater: (prev: ShoppingListItem[]) => ShoppingListItem[]) => void;
  onBackToChat: () => void;
  onAskAiForShopping: (prompt: string) => Promise<string>;
}

const QUICK_DISH_SUGGESTIONS = [
  'Паста Карбонара',
  'Домашний борщ',
  'Блины на молоке',
  'Греческий салат',
];

function createShoppingId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `shop-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatPriceAmount(amount: number, symbol: string, symbolPosition: 'before' | 'after'): string {
  const rounded = Math.round(amount * 100) / 100;
  const formatted = Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(2);
  return symbolPosition === 'before'
    ? `${symbol}${formatted}`
    : `${formatted} ${symbol}`;
}

interface ParsedAiIngredient {
  name: string;
  quantity: number;
  price: number | null;
}

function parseAiIngredients(raw: string): ParsedAiIngredient[] {
  const jsonBlockMatch = /```json\s*([\s\S]*?)```/i.exec(raw) || /\[[\s\S]*\]/.exec(raw);
  if (jsonBlockMatch) {
    const candidate = jsonBlockMatch[1] ?? jsonBlockMatch[0];
    try {
      const parsed = JSON.parse(candidate.trim());
      if (Array.isArray(parsed)) {
        const clean = parsed
          .map((item): ParsedAiIngredient | null => {
            if (!item || typeof item !== 'object') return null;
            const rec = item as Record<string, unknown>;
            const name =
              typeof rec.name === 'string'
                ? rec.name.trim()
                : typeof rec.item === 'string'
                ? rec.item.trim()
                : '';
            if (!name) return null;
            const qty = Number(rec.quantity);
            const pr = rec.price === null || rec.price === undefined ? null : Number(rec.price);
            return {
              name,
              quantity: Number.isFinite(qty) && qty >= 1 ? Math.min(99, Math.round(qty)) : 1,
              price: pr !== null && Number.isFinite(pr) && pr >= 0 ? Math.round(pr * 100) / 100 : null,
            };
          })
          .filter((x): x is ParsedAiIngredient => x !== null);
        if (clean.length > 0) return clean.slice(0, 24);
      }
    } catch {
      // Fallback to line-by-line parser below
    }
  }

  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter((l) => l.length >= 2 && l.length <= 80 && !l.startsWith('{') && !l.startsWith('```'));

  return lines.slice(0, 20).map((name) => ({
    name,
    quantity: 1,
    price: null,
  }));
}

export function ShoppingListView({
  items,
  regionId,
  onChangeItems,
  onBackToChat,
  onAskAiForShopping,
}: ShoppingListViewProps) {
  const region = getRegionCurrencyMeta(regionId);

  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newQty, setNewQty] = useState(1);

  const [recipeQuery, setRecipeQuery] = useState('');
  const [aiBusy, setAiBusy] = useState<'ingredients' | 'cook' | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiRecipeText, setAiRecipeText] = useState<string | null>(null);
  const [aiAddedCount, setAiAddedCount] = useState<number | null>(null);

  const summary = useMemo(() => {
    let totalSum = 0;
    let boughtSum = 0;
    let boughtCount = 0;
    for (const item of items) {
      const lineTotal = (item.price ?? 0) * item.quantity;
      totalSum += lineTotal;
      if (item.checked) {
        boughtSum += lineTotal;
        boughtCount += 1;
      }
    }
    return {
      totalSum,
      boughtSum,
      remainingSum: Math.max(0, totalSum - boughtSum),
      totalCount: items.length,
      boughtCount,
      remainingCount: items.length - boughtCount,
    };
  }, [items]);

  const handleAddItem = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const normalizedPriceStr = newPrice.trim().replace(',', '.');
    const parsedPrice =
      normalizedPriceStr.length > 0 ? Number(normalizedPriceStr) : null;
    const validPrice =
      parsedPrice !== null && Number.isFinite(parsedPrice) && parsedPrice >= 0
        ? Math.round(parsedPrice * 100) / 100
        : null;

    onChangeItems((prev) => [
      {
        id: createShoppingId(),
        name: trimmed,
        price: validPrice,
        quantity: Math.max(1, Math.min(99, newQty)),
        checked: false,
        createdAt: Date.now(),
      },
      ...prev,
    ]);
    setNewName('');
    setNewPrice('');
    setNewQty(1);
  };

  const handleToggleItem = (id: string) => {
    onChangeItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const handleStepQty = (id: string, delta: number) => {
    onChangeItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, Math.min(99, item.quantity + delta)) }
          : item
      )
    );
  };

  const handleUpdatePrice = (id: string, value: string) => {
    const clean = value.trim().replace(',', '.');
    const num = clean ? Number(clean) : null;
    const valid =
      num !== null && Number.isFinite(num) && num >= 0
        ? Math.round(num * 100) / 100
        : null;
    onChangeItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, price: valid } : item))
    );
  };

  const handleDeleteItem = (id: string) => {
    onChangeItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearChecked = () => {
    onChangeItems((prev) => prev.filter((item) => !item.checked));
  };

  const handleGenerateRecipeIngredients = async (dishOverride?: string) => {
    const dish = (dishOverride ?? recipeQuery).trim();
    if (!dish || aiBusy) return;
    setAiError(null);
    setAiAddedCount(null);
    setAiBusy('ingredients');
    try {
      const prompt = `Составь список продуктов для блюда «${dish}».
Верни ТОЛЬКО JSON-массив объектов вида:
[{"name":"Название продукта (с граммовкой/объёмом)","quantity":1,"price":2.5}]
Где price — ориентировочная цена в валюте ${region.currencyCode} (${region.symbol}) за единицу (число или null). Максимум 12 позиций, без лишнего текста.`;
      const reply = await onAskAiForShopping(prompt);
      const parsed = parseAiIngredients(reply);
      if (parsed.length === 0) {
        setAiError('Не удалось распознать продукты из ответа ИИ. Попробуйте другое блюдо.');
      } else {
        const now = Date.now();
        const newEntries: ShoppingListItem[] = parsed.map((ing, idx) => ({
          id: `${createShoppingId()}-${idx}`,
          name: ing.name,
          quantity: ing.quantity ?? 1,
          price: ing.price ?? null,
          checked: false,
          createdAt: now + idx,
        }));
        onChangeItems((prev) => [...newEntries, ...prev]);
        setAiAddedCount(newEntries.length);
        setRecipeQuery('');
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Ошибка ИИ-помощника.');
    } finally {
      setAiBusy(null);
    }
  };

  const handleSuggestRecipeFromList = async () => {
    if (items.length === 0 || aiBusy) return;
    setAiError(null);
    setAiBusy('cook');
    try {
      const listSummary = items
        .slice(0, 25)
        .map((i) => `- ${i.name} (${i.quantity} шт.)`)
        .join('\n');
      const prompt = `Вот мой список продуктов:\n${listSummary}\n\nПредложи 1–2 вкусных рецепта из этих продуктов с краткими шагами приготовления и отметь, что можно докупить при необходимости.`;
      const reply = await onAskAiForShopping(prompt);
      setAiRecipeText(reply);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Ошибка ИИ-помощника.');
    } finally {
      setAiBusy(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-5 space-y-5 pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBackToChat}
            aria-label="Назад к чату"
            className="w-10 h-10 rounded-full bg-white dark:bg-[#1E2028] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center text-[#1A1C22] dark:text-[#E6E1E5] active:scale-[0.94] transition-all shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-lg font-semibold text-[#111318] dark:text-[#F0F2F8]">
                Список покупок
              </h1>
              <span
                style={{
                  backgroundColor: 'var(--m3-accent-container)',
                  color: 'var(--m3-on-accent-container)',
                }}
                className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold tabular-nums"
              >
                {summary.totalCount} поз.
              </span>
            </div>
            <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
              Чек-лист покупок, автоподсчёт суммы ({region.currencyCode}) и ИИ-помощник по рецептам
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {summary.boughtCount > 0 && (
            <button
              type="button"
              onClick={handleClearChecked}
              className="min-h-[40px] px-3.5 rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#232734] dark:hover:bg-[#2C3142] text-xs font-semibold text-[#1A1C22] dark:text-[#E6E1E5] inline-flex items-center gap-1.5 active:scale-[0.96] m3-transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Убрать купленные ({summary.boughtCount})</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Totals Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="m3-shell-card rounded-[24px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.08] p-4">
          <div className="text-[11px] font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
            Итоговая сумма списка
          </div>
          <div className="font-display text-xl font-bold text-[#111318] dark:text-[#F0F2F8] mt-1 tabular-nums">
            {formatPriceAmount(summary.totalSum, region.symbol, region.symbolPosition)}
          </div>
          <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5 tabular-nums">
            Всего товаров: {summary.totalCount}
          </div>
        </div>

        <div className="m3-shell-card rounded-[24px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.08] p-4">
          <div className="text-[11px] font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
            Осталось купить
          </div>
          <div
            className="font-display text-xl font-bold mt-1 tabular-nums"
            style={{ color: 'var(--m3-accent-ink)' }}
          >
            {formatPriceAmount(summary.remainingSum, region.symbol, region.symbolPosition)}
          </div>
          <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5 tabular-nums">
            Осталось позиций: {summary.remainingCount}
          </div>
        </div>

        <div className="m3-shell-card rounded-[24px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.08] p-4">
          <div className="text-[11px] font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
            Уже в корзине
          </div>
          <div className="font-display text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
            {formatPriceAmount(summary.boughtSum, region.symbol, region.symbolPosition)}
          </div>
          <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5 tabular-nums">
            Отмечено: {summary.boughtCount} из {summary.totalCount}
          </div>
        </div>
      </div>

      {/* Add New Item Form */}
      <form
        onSubmit={handleAddItem}
        className="m3-shell-card rounded-[26px] bg-white dark:bg-[#1A1C24] border border-black/[0.07] dark:border-white/[0.08] p-4 space-y-3 shadow-[0_6px_22px_rgba(15,23,42,0.04)] dark:shadow-none"
      >
        <div className="flex items-center gap-2 text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5]">
          <ShoppingBag className="w-3.5 h-3.5" style={{ color: 'var(--m3-accent-ink)' }} />
          <span>Добавить товар в список</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_110px_130px_auto] gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Например: Молоко 2.5%, яблоки..."
            className="h-11 px-4 rounded-2xl bg-[#F3F6FC] dark:bg-[#232632] border border-black/[0.06] dark:border-white/[0.08] text-sm text-[#111318] dark:text-[#F0F2F8] placeholder:text-[#7B8194] focus:outline-none focus:border-[var(--m3-accent)]"
          />

          <div className="h-11 px-2 rounded-2xl bg-[#F3F6FC] dark:bg-[#232632] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
            <button
              type="button"
              onClick={() => setNewQty((q) => Math.max(1, q - 1))}
              aria-label="Уменьшить количество"
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-semibold tabular-nums">{newQty} шт.</span>
            <button
              type="button"
              onClick={() => setNewQty((q) => Math.min(99, q + 1))}
              aria-label="Увеличить количество"
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <input
            type="number"
            min="0"
            step="0.01"
            value={newPrice}
            onChange={(e) => setNewPrice(e.target.value)}
            placeholder={`Цена (${region.symbol})`}
            className="h-11 px-3.5 rounded-2xl bg-[#F3F6FC] dark:bg-[#232632] border border-black/[0.06] dark:border-white/[0.08] text-sm text-[#111318] dark:text-[#F0F2F8] placeholder:text-[#7B8194] focus:outline-none focus:border-[var(--m3-accent)] tabular-nums"
          />

          <button
            type="submit"
            disabled={!newName.trim()}
            style={{
              backgroundColor: 'var(--m3-accent)',
              color: 'var(--m3-on-accent)',
            }}
            className="h-11 px-5 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-[0.97] m3-transition disabled:opacity-45 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Добавить</span>
          </button>
        </div>
      </form>

      {/* AI Recipe Helper Card */}
      <div className="m3-shell-card rounded-[26px] bg-white dark:bg-[#1A1C24] border border-black/[0.07] dark:border-white/[0.08] p-4 space-y-3 shadow-[0_6px_22px_rgba(15,23,42,0.04)] dark:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              style={{
                backgroundColor: 'var(--m3-accent-container)',
                color: 'var(--m3-on-accent-container)',
              }}
              className="w-9 h-9 rounded-2xl flex items-center justify-center shrink-0"
            >
              <ChefHat className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                Помощь ИИ по рецепту
              </h2>
              <p className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5]">
                Введите блюдо — ORETM AI добавит ингредиенты и ориентировочные цены (0 ж.)
              </p>
            </div>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              disabled={aiBusy !== null}
              onClick={handleSuggestRecipeFromList}
              className="min-h-[38px] px-3.5 rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#232734] dark:hover:bg-[#2C3142] text-xs font-semibold text-[#1A1C22] dark:text-[#E6E1E5] inline-flex items-center gap-1.5 active:scale-[0.96] m3-transition disabled:opacity-50"
            >
              <UtensilsCrossed className="w-3.5 h-3.5" style={{ color: 'var(--m3-accent-ink)' }} />
              <span>
                {aiBusy === 'cook' ? 'Придумываю рецепт...' : 'Что приготовить из списка?'}
              </span>
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={recipeQuery}
            onChange={(e) => setRecipeQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleGenerateRecipeIngredients();
              }
            }}
            placeholder="Например: Паста Карбонара, Чизкейк, Окрошка..."
            className="flex-1 h-11 px-4 rounded-2xl bg-[#F3F6FC] dark:bg-[#232632] border border-black/[0.06] dark:border-white/[0.08] text-sm text-[#111318] dark:text-[#F0F2F8] placeholder:text-[#7B8194] focus:outline-none focus:border-[var(--m3-accent)]"
          />
          <button
            type="button"
            disabled={!recipeQuery.trim() || aiBusy !== null}
            onClick={() => handleGenerateRecipeIngredients()}
            style={{
              backgroundColor: 'var(--m3-accent-container)',
              color: 'var(--m3-on-accent-container)',
            }}
            className="h-11 px-4 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-[0.97] m3-transition disabled:opacity-45 shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {aiBusy === 'ingredients' ? 'Собираю продукты...' : 'Собрать продукты'}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {QUICK_DISH_SUGGESTIONS.map((dish) => (
            <button
              key={dish}
              type="button"
              disabled={aiBusy !== null}
              onClick={() => handleGenerateRecipeIngredients(dish)}
              className="min-h-[34px] px-3 rounded-full bg-[#F3F6FC] hover:bg-[#E7EEF9] dark:bg-[#232632] dark:hover:bg-[#2B2F3D] border border-black/[0.05] dark:border-white/[0.07] text-[11.5px] font-medium text-[#323746] dark:text-[#D5D9E6] active:scale-[0.96] m3-transition disabled:opacity-50"
            >
              + {dish}
            </button>
          ))}
        </div>

        {aiAddedCount !== null && (
          <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300 flex items-center justify-between gap-2">
            <span>Добавлено ингредиентов в список: {aiAddedCount}</span>
            <button
              type="button"
              onClick={() => setAiAddedCount(null)}
              className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10"
              aria-label="Скрыть"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {aiError && (
          <div className="rounded-2xl bg-[#FDECEA] dark:bg-[#49181C]/90 border border-[#D93025]/25 px-3.5 py-2 text-xs font-medium text-[#8C1D18] dark:text-[#FFDAD6] flex items-center justify-between gap-2">
            <span>{aiError}</span>
            <button
              type="button"
              onClick={() => setAiError(null)}
              className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10"
              aria-label="Закрыть"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <AnimatePresence>
          {aiRecipeText && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              className="rounded-2xl bg-[#F3F6FC] dark:bg-[#222531] border border-black/[0.06] dark:border-white/[0.08] p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#111318] dark:text-[#F0F2F8] flex items-center gap-1.5">
                  <ChefHat className="w-3.5 h-3.5" style={{ color: 'var(--m3-accent-ink)' }} />
                  <span>Рекомендация шефа ORETM AI</span>
                </span>
                <button
                  type="button"
                  onClick={() => setAiRecipeText(null)}
                  aria-label="Закрыть рецепт"
                  className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="text-xs leading-relaxed text-[#323746] dark:text-[#D5D9E6] whitespace-pre-wrap">
                {aiRecipeText}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Checklist Items */}
      {items.length === 0 ? (
        <div className="rounded-[26px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.08] p-8 text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl m3-icon-badge mx-auto flex items-center justify-center">
            <ListChecks className="w-6 h-6" />
          </div>
          <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
            Список покупок пуст
          </div>
          <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] max-w-sm mx-auto">
            Добавьте товары вручную сверху или попросите ИИ собрать ингредиенты для любимого блюда.
          </p>
        </div>
      ) : (
        <div className="rounded-[26px] bg-white dark:bg-[#1A1C24] border border-black/[0.07] dark:border-white/[0.08] divide-y divide-black/[0.05] dark:divide-white/[0.06] overflow-hidden shadow-[0_6px_22px_rgba(15,23,42,0.04)] dark:shadow-none">
          {items.map((item) => {
            const lineSubtotal =
              item.price !== null ? item.price * item.quantity : null;
            return (
              <div
                key={item.id}
                className={`px-3.5 sm:px-4 py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 transition-colors ${
                  item.checked ? 'bg-[#F6F8FC]/70 dark:bg-[#161820]' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => handleToggleItem(item.id)}
                    aria-label={item.checked ? `Снять отметку: ${item.name}` : `Отметить купленным: ${item.name}`}
                    className="w-11 h-11 -ms-1.5 rounded-full flex items-center justify-center shrink-0 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                  >
                    <span
                      style={
                        item.checked
                          ? {
                              backgroundColor: 'var(--m3-accent)',
                              color: 'var(--m3-on-accent)',
                              borderColor: 'var(--m3-accent)',
                            }
                          : undefined
                      }
                      className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                        item.checked
                          ? ''
                          : 'border-[#8E94A6] dark:border-[#6A7085]'
                      }`}
                    >
                      {item.checked && <Check className="w-3.5 h-3.5 stroke-[2.6]" />}
                    </span>
                  </button>

                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-sm font-medium break-words ${
                        item.checked
                          ? 'line-through text-[#7B8194] dark:text-[#6E748A]'
                          : 'text-[#111318] dark:text-[#F0F2F8]'
                      }`}
                    >
                      {item.name}
                    </div>
                    {lineSubtotal !== null && (
                      <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] tabular-nums mt-0.5">
                        Сумма: {formatPriceAmount(lineSubtotal, region.symbol, region.symbolPosition)}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 ms-auto shrink-0">
                  <div className="h-9 px-1.5 rounded-full bg-[#F3F6FC] dark:bg-[#232632] border border-black/[0.05] dark:border-white/[0.08] flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleStepQty(item.id, -1)}
                      aria-label="Меньше"
                      className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-semibold px-1 tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleStepQty(item.id, 1)}
                      aria-label="Больше"
                      className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.price ?? ''}
                    onChange={(e) => handleUpdatePrice(item.id, e.target.value)}
                    placeholder={region.symbol}
                    aria-label={`Цена для ${item.name}`}
                    className="w-20 h-9 px-2.5 rounded-xl bg-[#F3F6FC] dark:bg-[#232632] border border-black/[0.06] dark:border-white/[0.08] text-xs text-end text-[#111318] dark:text-[#F0F2F8] placeholder:text-[#7B8194] focus:outline-none focus:border-[var(--m3-accent)] tabular-nums"
                  />

                  <button
                    type="button"
                    onClick={() => handleDeleteItem(item.id)}
                    aria-label={`Удалить ${item.name}`}
                    className="w-10 h-10 rounded-full flex items-center justify-center text-[#5A5F72] hover:text-[#D93025] hover:bg-[#D93025]/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
