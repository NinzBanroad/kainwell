"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Printer, Shuffle, Leaf, CheckCircle2, CalendarDays, Heart, ChevronLeft, ChevronRight, X, Clock, Users, Wallet, RotateCcw, Share2, Link2, Check, ShoppingBasket, Copy, MessageCircle } from "lucide-react";
import { monthOne, monthTwo, lunches } from "../data/meals";
import { getRecipe, plateRules } from "../data/recipes";

// v4: the menu changed, so lineups shuffled under v3 (without the new dishes) are ignored.
const STORAGE_PREFIX = "kainwell-plan-v4-";
const ALL_DISHES = new Set([...monthOne, ...monthTwo, ...lunches]);
const MEALS = [["lunch", "Lunch"], ["dinner", "Dinner"]];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const monthKey = (y, m) => `${y}-${String(m + 1).padStart(2, "0")}`;
const monthName = (y, m) => new Date(y, m, 1).toLocaleString("en-US", { month: "long" });
const dateKey = (y, m, d) => `${monthKey(y, m)}-${String(d).padStart(2, "0")}`;
function parseKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return { year: y, month: m - 1, day: d };
}
const shortDate = key => {
  const { year, month, day } = parseKey(key);
  return new Date(year, month, day).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
};

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Alternate the dinner lists and rotate the lunch list month to month so consecutive months differ.
function defaultLineup(year, month) {
  const even = (year * 12 + month) % 2 === 0;
  const offset = even ? 0 : 15;
  return {
    dinner: even ? monthOne : monthTwo,
    lunch: [...lunches.slice(offset), ...lunches.slice(0, offset)],
  };
}

function loadLineup(year, month) {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_PREFIX + monthKey(year, month)));
    if (saved?.lunch?.length && saved?.dinner?.length) return { lineup: saved, shuffled: true };
  } catch {}
  return { lineup: defaultLineup(year, month), shuffled: false };
}

// Collect the dishes for the picked days and group them by base recipe, so a recipe that
// appears twice is listed once with a note to buy enough for both meals.
function buildGroceryList(keys, include, view, viewLineup) {
  const lineups = {};
  const groups = new Map();
  let mealCount = 0;
  for (const key of keys) {
    const { year, month, day } = parseKey(key);
    const mk = monthKey(year, month);
    const lineup = view && mk === monthKey(view.year, view.month)
      ? viewLineup
      : (lineups[mk] ??= loadLineup(year, month).lineup);
    for (const [type] of MEALS) {
      if (!include[type]) continue;
      const dish = lineup[type][(day - 1) % lineup[type].length];
      const recipe = getRecipe(dish);
      if (!groups.has(recipe.title)) groups.set(recipe.title, { recipe, uses: [] });
      groups.get(recipe.title).uses.push({ key, type, dish });
      mealCount++;
    }
  }
  return { groups: [...groups.values()], mealCount };
}

// Recipe lines sometimes pack several items together ("1 onion · 3 cloves garlic"); split them for shopping.
const shoppingItems = recipe => recipe.ingredients.flatMap(i => i.split(" · "));

function groceryRange(keys) {
  if (keys.length === 1) return shortDate(keys[0]);
  return `${keys.length} days, ${shortDate(keys[0])} – ${shortDate(keys[keys.length - 1])}`;
}

function groceryText(list, keys) {
  const lines = ["KainWell grocery list", `${groceryRange(keys)} · ${list.mealCount} meals`, ""];
  for (const { recipe, uses } of list.groups) {
    lines.push(`${recipe.title.toUpperCase()}${uses.length > 1 ? ` (x${uses.length}, buy enough for ${uses.length} meals)` : ""}`);
    lines.push(`For: ${uses.map(u => `${shortDate(u.key)} ${u.type} (${u.dish})`).join("; ")}`);
    for (const item of shoppingItems(recipe)) lines.push(`[ ] ${item}`);
    lines.push("");
  }
  return lines.join("\n").trim();
}

function GroceryPanel({ keys, include, setInclude, list, onClear }) {
  const [canShare, setCanShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hint, flashHint] = useFlash();
  useEffect(() => { setCanShare(typeof navigator.share === "function"); }, []);
  const text = groceryText(list, keys);

  async function copy() {
    if (await copyText(text)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <section className="grocery-list" aria-labelledby="grocery-title">
      <div className="grocery-head">
        <div>
          <span className="month-label">GROCERY LIST</span>
          <h3 id="grocery-title">{groceryRange(keys)}</h3>
          <p>{list.mealCount} meals from {list.groups.length} recipes</p>
        </div>
        <div className="meal-switch" role="group" aria-label="Meals to include">
          {MEALS.map(([type, label]) => (
            <button
              key={type}
              type="button"
              aria-pressed={include[type]}
              className={include[type] ? "active" : ""}
              onClick={() => setInclude(inc => ({ ...inc, [type]: !inc[type] }))}
              disabled={include[type] && !MEALS.some(([t]) => t !== type && include[t])}
            >{label}</button>
          ))}
        </div>
      </div>
      <div className="share-actions">
        <button type="button" className="share-button primary" onClick={copy}>
          {copied ? <><Check size={15} /> List copied</> : <><Copy size={15} /> Copy list</>}
        </button>
        {canShare && <button type="button" className="share-button" onClick={() => navigator.share({ title: "KainWell grocery list", text }).catch(() => {})}><Share2 size={15} /> Share</button>}
        <MessengerButton text={text} what="List" onResult={flashHint} />
        <button type="button" className="share-button" onClick={onClear}><X size={15} /> Clear days</button>
        <span className="sr-only" role="status">{copied ? "Grocery list copied to clipboard" : ""}</span>
        {hint && <p className="share-hint" role="status">{hint}</p>}
      </div>
      <div className="grocery-groups">
        {list.groups.map(({ recipe, uses }) => (
          <div key={recipe.title} className="grocery-group">
            <h4><span aria-hidden="true">{recipe.emoji}</span> {recipe.title}{uses.length > 1 && <span className="grocery-times">×{uses.length}</span>}</h4>
            <p className="grocery-for">{uses.map(u => `${shortDate(u.key)} ${u.type}`).join(" · ")}</p>
            <ul>{shoppingItems(recipe).map(i => <li key={i}>{i}</li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  );
}

// A shared link names the date, the meal and the dish itself, so the person who opens it
// sees the same dish even if the sender had shuffled their month.
function shareLink(year, month, day, type, dish) {
  const date = `${monthKey(year, month)}-${String(day).padStart(2, "0")}`;
  const params = new URLSearchParams({ date, meal: type, dish });
  return `${window.location.origin}${window.location.pathname}?${params}`;
}

function readSharedLink() {
  const params = new URLSearchParams(window.location.search);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(params.get("date") || "");
  const type = params.get("meal");
  if (!match || !MEALS.some(([t]) => t === type)) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]) - 1, Number(match[3])];
  if (month < 0 || month > 11 || day < 1 || day > new Date(year, month + 1, 0).getDate()) return null;
  const dish = params.get("dish");
  return { year, month, day, type, dish: ALL_DISHES.has(dish) ? dish : null };
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

const isMobileDevice = () =>
  /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

// Messenger has no web "send" link without a Facebook app ID, so: on phones a link opens straight in
// the Messenger app's share screen; anything else (the grocery list, or desktop) is copied first and
// Messenger is opened so it can be pasted into a chat. The copy starts before Messenger opens,
// while this page still has focus.
function sendToMessenger({ link, text }) {
  const copying = copyText(text ?? link);
  const mobile = isMobileDevice();
  if (mobile) window.location.href = link ? `fb-messenger://share/?link=${encodeURIComponent(link)}` : "fb-messenger://";
  else window.open("https://www.messenger.com/", "_blank", "noopener");
  return copying.then(ok => ({ ok, pasteNeeded: !(mobile && link) }));
}

function MessengerButton({ link, text, what, onResult }) {
  async function send() {
    const { ok, pasteNeeded } = await sendToMessenger({ link, text });
    onResult(ok
      ? pasteNeeded
        ? `${what} copied. Paste it into a Messenger chat.`
        : `If Messenger didn't open, the ${what.toLowerCase()} is copied. Paste it into a chat.`
      : "Couldn't copy automatically. Use Copy instead.");
  }
  return <button type="button" className="share-button messenger" onClick={send}><MessageCircle size={15} /> Messenger</button>;
}

function useFlash() {
  const [message, setMessage] = useState("");
  const timer = useRef();
  const flash = useCallback(msg => {
    setMessage(msg);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(""), 6000);
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return [message, flash];
}

function ShareActions({ url, title, text }) {
  const [canShare, setCanShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hint, flashHint] = useFlash();
  useEffect(() => { setCanShare(typeof navigator.share === "function"); }, []);
  useEffect(() => { setCopied(false); }, [url]);

  async function share() {
    try { await navigator.share({ title, text, url }); } catch {}
  }

  async function copy() {
    if (await copyText(url)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="share-actions">
      {canShare && <button type="button" className="share-button primary" onClick={share}><Share2 size={15} /> Share</button>}
      <button type="button" className="share-button" onClick={copy}>
        {copied ? <><Check size={15} /> Link copied</> : <><Link2 size={15} /> Copy link</>}
      </button>
      <MessengerButton link={url} what="Link" onResult={flashHint} />
      <span className="sr-only" role="status">{copied ? "Link copied to clipboard" : ""}</span>
      {hint && <p className="share-hint" role="status">{hint}</p>}
    </div>
  );
}

function DayCell({ day, lunch, dinner, isToday, isPast, picking, selected, onOpen, onToggle }) {
  const meals = { lunch, dinner };
  return (
    <div className={`day-cell${isToday ? " is-today" : ""}${isPast ? " is-past" : ""}${picking ? " is-picking" : ""}${selected ? " is-selected" : ""}`}>
      <span className="cell-top">
        <span className="cell-day">{day}</span>
        {isToday && <span className="today-tag">Today</span>}
        {(picking || selected) && <span className="pick-mark" aria-hidden="true">{selected && <Check size={12} strokeWidth={3} />}</span>}
      </span>
      {MEALS.map(([type, label]) => {
        const recipe = getRecipe(meals[type]);
        return (
          <button
            key={type}
            type="button"
            className={`meal-row art-${recipe.kind}`}
            onClick={() => (picking ? onToggle(day) : onOpen(day, type))}
            aria-pressed={picking ? selected : undefined}
            aria-label={picking
              ? `Day ${day} ${label}: ${meals[type]}. ${selected ? "Remove day from" : "Add day to"} grocery list`
              : `Day ${day} ${label}: ${meals[type]}. View recipe`}
          >
            <span className="meal-row-label">{label}</span>
            <span className="meal-row-main">
              <span className="cell-emoji" aria-hidden="true">{recipe.emoji}</span>
              <span className="cell-meal">{meals[type]}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function RecipeModal({ entry, dateLabel, shareUrl, onSwitch, onClose }) {
  useEffect(() => {
    const onKey = e => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);

  const meal = entry[entry.type];
  const recipe = getRecipe(meal);
  const pairing = meal.includes(" with ") ? meal.split(" with ").slice(1).join(" with ") : null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="recipe-modal" role="dialog" aria-modal="true" aria-labelledby="recipe-title" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close recipe"><X size={18} /></button>
        <div className={`modal-hero art-${recipe.kind}`}>
          <span className="modal-emoji" aria-hidden="true">{recipe.emoji}</span>
        </div>
        <div className="modal-body">
          <div className="modal-heading-row">
            <span className="month-label">{dateLabel.toUpperCase()}</span>
            <div className="meal-switch" role="tablist" aria-label="Choose meal">
              {MEALS.map(([type, label]) => (
                <button key={type} role="tab" aria-selected={entry.type === type} className={entry.type === type ? "active" : ""} onClick={() => onSwitch(type)}>{label}</button>
              ))}
            </div>
          </div>
          <h3 id="recipe-title">{meal}</h3>
          {pairing && recipe.title !== meal && <p className="pairing">Based on <b>{recipe.title}</b>, made with <b>{pairing.toLowerCase()}</b> {entry.type === "lunch" ? "today" : "tonight"}.</p>}
          <div className="recipe-meta">
            <span><Clock size={14} /> {recipe.time}</span>
            <span><Users size={14} /> Serves {recipe.servings}</span>
            <span><Wallet size={14} /> about {recipe.cost}</span>
            <span className="rice-chip">🍚 Rice: {recipe.riceCup || "½–¾ cup"}</span>
          </div>
          <ShareActions
            url={shareUrl}
            title={`${meal} · KainWell`}
            text={`${entry.type === "lunch" ? "Lunch" : "Dinner"} on ${dateLabel}: ${meal}. Here's the recipe:`}
          />
          <div className="recipe-cols">
            <section>
              <h4>Ingredients</h4>
              <ul>{recipe.ingredients.map(i => <li key={i}>{i}</li>)}</ul>
            </section>
            <section>
              <h4>Steps</h4>
              <ol>{recipe.steps.map(s => <li key={s}>{s}</li>)}</ol>
            </section>
          </div>
          {recipe.tip && <p className="recipe-tip">🌿 <b>Healthy tip:</b> {recipe.tip}</p>}
          <div className="plate-rules">
            <h4>Pre-diabetes friendly plate</h4>
            <ul>{plateRules.map(r => <li key={r}>{r}</li>)}</ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MealPlanner() {
  const [today, setToday] = useState(null);
  const [view, setView] = useState(null); // { year, month }
  const [lineup, setLineup] = useState(() => defaultLineup(2026, 0));
  const [isShuffled, setIsShuffled] = useState(false);
  const [openEntry, setOpenEntry] = useState(null);
  const [notice, setNotice] = useState("");
  const [picking, setPicking] = useState(false);
  const [picked, setPicked] = useState(() => new Set());
  const [include, setInclude] = useState({ lunch: true, dinner: true });
  const closeRecipe = useCallback(() => {
    setOpenEntry(null);
    // Drop a shared link's query so a refresh doesn't reopen the recipe.
    if (window.location.search) window.history.replaceState(null, "", window.location.pathname);
  }, []);

  // Dates are read on the client so the calendar always reflects the visitor's current month.
  // A shared link (?date=…&meal=…&dish=…) opens that month with the recipe showing.
  useEffect(() => {
    const now = new Date();
    setToday({ year: now.getFullYear(), month: now.getMonth(), day: now.getDate() });
    const shared = readSharedLink();
    if (shared) {
      setView({ year: shared.year, month: shared.month });
      setOpenEntry({ day: shared.day, type: shared.type, shared: shared.dish && { type: shared.type, dish: shared.dish } });
    } else {
      setView({ year: now.getFullYear(), month: now.getMonth() });
    }
  }, []);

  useEffect(() => {
    if (!view) return;
    const { lineup: loaded, shuffled } = loadLineup(view.year, view.month);
    setLineup(loaded);
    setIsShuffled(shuffled);
  }, [view]);

  const cells = useMemo(() => {
    if (!view) return [];
    const firstWeekday = new Date(view.year, view.month, 1).getDay();
    const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
    const blanks = Array.from({ length: firstWeekday }, (_, i) => ({ blank: true, key: `b${i}` }));
    const days = Array.from({ length: daysInMonth }, (_, i) => ({ day: i + 1, lunch: lineup.lunch[i % lineup.lunch.length], dinner: lineup.dinner[i % lineup.dinner.length], key: `d${i + 1}` }));
    const trailing = (7 - ((blanks.length + days.length) % 7)) % 7;
    return [...blanks, ...days, ...Array.from({ length: trailing }, (_, i) => ({ blank: true, key: `t${i}` }))];
  }, [view, lineup]);

  // Weeks (Sun–Sat) of the month on screen, cut at the month's edges.
  const weeks = useMemo(() => {
    if (!view) return [];
    const firstWeekday = new Date(view.year, view.month, 1).getDay();
    const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
    const short = new Date(view.year, view.month, 1).toLocaleString("en-US", { month: "short" });
    const out = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const w = Math.floor((firstWeekday + d - 1) / 7);
      (out[w] ??= []).push(dateKey(view.year, view.month, d));
    }
    return out.map(keys => ({ keys, label: `${short} ${parseKey(keys[0]).day}–${parseKey(keys[keys.length - 1]).day}` }));
  }, [view]);

  const pickedKeys = useMemo(() => [...picked].sort(), [picked]);
  const groceryList = useMemo(
    () => (pickedKeys.length ? buildGroceryList(pickedKeys, include, view, lineup) : null),
    [pickedKeys, include, view, lineup]
  );

  function toggleDay(day) {
    const key = dateKey(view.year, view.month, day);
    setPicked(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  }

  // Add a group of days; if they're all picked already, take them off instead.
  function toggleDays(keys) {
    setPicked(prev => {
      const next = new Set(prev);
      const all = keys.every(k => next.has(k));
      keys.forEach(k => (all ? next.delete(k) : next.add(k)));
      return next;
    });
  }

  function nextSevenDays() {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today.year, today.month, today.day + i);
      return dateKey(d.getFullYear(), d.getMonth(), d.getDate());
    });
  }

  function changeMonth(delta) {
    setView(v => {
      const d = new Date(v.year, v.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  }

  function flash(msg) {
    setNotice(msg);
    window.setTimeout(() => setNotice(""), 3500);
  }

  function shuffleMonth() {
    const base = defaultLineup(view.year, view.month);
    const shuffled = { lunch: shuffleArray(base.lunch), dinner: shuffleArray(base.dinner) };
    setLineup(shuffled);
    setIsShuffled(true);
    try { localStorage.setItem(STORAGE_PREFIX + monthKey(view.year, view.month), JSON.stringify(shuffled)); } catch {}
    flash(`${monthName(view.year, view.month)} has been shuffled and saved on this device.`);
  }

  function resetMonth() {
    try { localStorage.removeItem(STORAGE_PREFIX + monthKey(view.year, view.month)); } catch {}
    setLineup(defaultLineup(view.year, view.month));
    setIsShuffled(false);
    flash(`${monthName(view.year, view.month)} is back to the original order.`);
  }

  const isCurrentMonth = view && today && view.year === today.year && view.month === today.month;
  const isPastMonth = view && today && (view.year * 12 + view.month) < (today.year * 12 + today.month);
  const daysInView = view ? new Date(view.year, view.month + 1, 0).getDate() : 30;

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="KainWell home">
          <span className="brand-mark"><Leaf size={31} strokeWidth={2.3} /></span>
          <span><strong>KainWell</strong><small>Eat Better. Live Healthier.</small></span>
        </a>
        <button className="print-button" onClick={() => window.print()}><Printer size={17} /> Print planner</button>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><Heart size={14} fill="currentColor" /> SIMPLE, BALANCED MEALS</span>
          <h1>Filipino Lunch &amp; Dinner<br /><em>Meal Planner</em></h1>
          <p>Easy home-cooked lunch and dinner ideas for every day of the month, made with familiar Filipino ingredients. Every recipe skips added sugar, keeps starches low and fills the plate with vegetables and lean protein. Tap any meal to see the recipe.</p>
          <div className="hero-pills">
            <span><CheckCircle2 size={16} /> About ₱80–₱200 per meal</span>
            <span><CheckCircle2 size={16} /> Pre-diabetes friendly</span>
            <span><CheckCircle2 size={16} /> Lunch and dinner every day</span>
          </div>
        </div>
        <div className="hero-plate" aria-hidden="true">
          <div className="plate-ring"><span>🥬</span><span>🐟</span><span>🍚</span><span>🥕</span></div>
          <div className="plate-center">🥗</div>
          <span className="plate-caption">A little balance<br />goes a long way</span>
        </div>
      </section>

      <section className="planner-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker"><CalendarDays size={15} /> YOUR MEAL PLAN</span>
            <h2>{view ? `${monthName(view.year, view.month)} ${view.year}` : "Loading your month…"}</h2>
          </div>
          <div className="month-nav" aria-label="Change month">
            <button onClick={() => changeMonth(-1)} disabled={!view} aria-label="Previous month"><ChevronLeft size={17} /></button>
            <button className="today-button" onClick={() => setView({ year: today.year, month: today.month })} disabled={!view || isCurrentMonth}>This month</button>
            <button onClick={() => changeMonth(1)} disabled={!view} aria-label="Next month"><ChevronRight size={17} /></button>
          </div>
        </div>

        <div className="month-title-row">
          <div><span className="month-label">{isCurrentMonth ? "THIS MONTH" : isPastMonth ? "PAST MONTH" : "UPCOMING"}</span><h3>{isShuffled ? "Shuffled Lunch & Dinner Menu" : "Healthy Lunch & Dinner Choices"}</h3></div>
          <span className="meal-count">{daysInView * 2} meals</span>
        </div>

        <div className="calendar">
          <div className="weekday-row" aria-hidden="true">
            {WEEKDAYS.map(d => <span key={d}>{d}</span>)}
          </div>
          <div className="calendar-grid">
            {cells.map(c => c.blank
              ? <div key={c.key} className="day-cell is-blank" aria-hidden="true" />
              : <DayCell
                  key={c.key}
                  day={c.day}
                  lunch={c.lunch}
                  dinner={c.dinner}
                  isToday={isCurrentMonth && c.day === today.day}
                  isPast={isPastMonth || (isCurrentMonth && c.day < today.day)}
                  picking={picking}
                  selected={picked.has(dateKey(view.year, view.month, c.day))}
                  onOpen={(day, type) => setOpenEntry({ day, type })}
                  onToggle={toggleDay}
                />
            )}
          </div>
        </div>

        <div className={`grocery-panel${picking ? " is-picking" : ""}`}>
          <div className="grocery-intro">
            <strong><ShoppingBasket size={16} /> Make a grocery list</strong>
            <p>{picking
              ? "Tap days on the calendar or pick a whole week. Tap a day again to remove it."
              : "Pick the days you're shopping for and get all their ingredients in one list you can copy."}</p>
          </div>
          <div className="grocery-picks">
            <button type="button" className={`pick-chip main${picking ? " active" : ""}`} onClick={() => setPicking(p => !p)} disabled={!view}>
              {picking ? <><Check size={14} /> Done picking</> : "Pick days"}
            </button>
            <button type="button" className="pick-chip" onClick={() => toggleDays(nextSevenDays())} disabled={!today}>Next 7 days</button>
            {weeks.map(w => {
              const on = w.keys.every(k => picked.has(k));
              return <button key={w.keys[0]} type="button" className={`pick-chip${on ? " active" : ""}`} onClick={() => toggleDays(w.keys)} aria-pressed={on}>{w.label}</button>;
            })}
          </div>
        </div>
        {groceryList && (
          <GroceryPanel
            keys={pickedKeys}
            include={include}
            setInclude={setInclude}
            list={groceryList}
            onClear={() => setPicked(new Set())}
          />
        )}

        <div className="shuffle-panel">
          <div><strong>Want a different lineup?</strong><p>Shuffle this month's lunches and dinners into a fresh order. It's saved on this device, and other months stay unchanged.</p></div>
          <div className="shuffle-actions">
            {isShuffled && <button className="reset-button" onClick={resetMonth}><RotateCcw size={15} /> Reset</button>}
            <button className="shuffle-button" onClick={shuffleMonth} disabled={!view}><Shuffle size={17} /> Shuffle {view ? monthName(view.year, view.month) : "month"}</button>
          </div>
        </div>
        {notice && <p className="notice" role="status">{notice}</p>}
      </section>

      <section className="guides">
        <div className="guide-card portion-card">
          <div className="guide-icon">🍽️</div>
          <div><span className="guide-kicker">PORTION GUIDE</span><h3>Build a balanced plate</h3>
            <ul><li><b>½ plate</b> non-starchy vegetables</li><li><b>¼ plate</b> fish, chicken, lean pork or egg</li><li><b>¼ plate</b> rice (½–¾ cup), brown or mixed if possible</li></ul>
          </div>
        </div>
        <div className="guide-card reminder-card">
          <div className="guide-icon">🌿</div>
          <div><span className="guide-kicker">GENTLE REMINDERS</span><h3>Small choices matter</h3>
            <ul><li>Choose water over sugary drinks.</li><li>Skip added sugar, sweet sauces and dessert after meals.</li><li>Take a 10–15 minute walk after eating.</li><li>Prefer boiled, steamed or stewed dishes.</li></ul>
          </div>
        </div>
      </section>

      <footer className="footer">
        <p><strong>KainWell</strong> · Eat better. Live healthier.</p>
        <p className="disclaimer">Meal ideas are general information, not a personalized medical diet. Portion and carbohydrate needs vary; follow advice from your healthcare professional or dietitian. Costs are rough estimates.</p>
      </footer>

      {openEntry && view && (() => {
        const entry = { ...openEntry, lunch: lineup.lunch[(openEntry.day - 1) % lineup.lunch.length], dinner: lineup.dinner[(openEntry.day - 1) % lineup.dinner.length] };
        if (openEntry.shared) entry[openEntry.shared.type] = openEntry.shared.dish;
        return (
          <RecipeModal
            entry={entry}
            onSwitch={type => setOpenEntry(e => ({ ...e, type }))}
            dateLabel={new Date(view.year, view.month, openEntry.day).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            shareUrl={shareLink(view.year, view.month, openEntry.day, entry.type, entry[entry.type])}
            onClose={closeRecipe}
          />
        );
      })()}
    </main>
  );
}
