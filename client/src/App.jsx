import { useState } from "react";

const GRADES = Array.from({ length: 12 }, (_, i) => `${i + 1} კლასი`);
const SUBJECTS = [
  "მათემატიკა",
  "ქართული ენა და ლიტერატურა",
  "ინგლისური ენა",
  "რუსული ენა",
  "მუსიკა",
  "მოქალაქეობა",
  "გეოგრაფია",
  "ქიმია",
  "ფიზიკა",
  "ბიოლოგია",
  "ისტორია",
];
const TYPES = [
  ["multiple choice", "ტესტი არჩევითი პასუხებით"],
  ["true/false", "სწორია / მცდარია"],
  ["short answer", "მოკლე პასუხი"],
  ["fill in the blank", "გამოტოვებული სიტყვა"],
  ["math problem", "გამოსათვლელი ამოცანა / განტოლება"],
  ["open-ended discussion", "თავისუფალი პასუხი (განმარტება, განხილვა)"],
];
const LETTERS = ["ა", "ბ", "გ", "დ", "ე"];

const inputCls =
  "w-full rounded-lg border border-stone-300 bg-stone-50 px-3 py-2.5 text-stone-900 " +
  "focus:outline-none focus:ring-2 focus:ring-emerald-600 " +
  "dark:border-neutral-700 dark:bg-neutral-900 dark:text-stone-100";

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-semibold text-stone-500 dark:text-stone-400">
        {label}
      </label>
      {children}
    </div>
  );
}

function Select({ value, onChange, items }) {
  return (
    <select className={inputCls} value={value} onChange={(e) => onChange(e.target.value)}>
      {items.map((i) => (
        <option key={i} value={i}>
          {i}
        </option>
      ))}
    </select>
  );
}

function Lines({ n }) {
  return Array.from({ length: n }, (_, i) => (
    <div key={i} className="h-7 border-b border-stone-400" />
  ));
}

function Paper({ test, showKey }) {
  return (
    <div>
      <h2 className="mb-3 text-center text-2xl font-bold leading-snug">{test.title}</h2>
      <div className="mb-4 flex flex-wrap justify-between gap-4 border-b-2 border-stone-800 pb-2 text-sm dark:border-stone-200 print:border-black">
        <span>სახელი, გვარი: ____________________</span>
        <span>თარიღი: ____________</span>
        <span>ქულა: ______ / {test.questions.length}</span>
      </div>

      {test.questions.map((q, i) => {
        const type = q.type || "";
        const hasOptions = Array.isArray(q.options) && q.options.length > 0;
        return (
          <div key={i} className="mb-5 break-inside-avoid">
            <p className="mb-1.5 font-semibold">
              {i + 1}. {q.question}
            </p>
            {hasOptions ? (
              <ul className="space-y-0.5 pl-1">
                {q.options.map((o, j) => (
                  <li key={j}>
                    {LETTERS[j]}) {o}
                  </li>
                ))}
              </ul>
            ) : /true/i.test(type) ? (
              <div>სწორია &nbsp;/&nbsp; მცდარია</div>
            ) : /blank/i.test(type) ? null : (
              <Lines n={/open/i.test(type) ? 6 : /math/i.test(type) ? 4 : 2} />
            )}
          </div>
        );
      })}

      {showKey && (
        <div className="mt-7 border-t-2 border-dashed border-stone-300 pt-3 dark:border-neutral-700">
          <h3 className="mb-2 text-lg font-bold">პასუხების გასაღები</h3>
          {test.questions.map((q, i) => (
            <div key={i} className="mb-1">
              {i + 1}. {q.answer}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [grade, setGrade] = useState(GRADES[5]);
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [count, setCount] = useState("10");
  const [diff, setDiff] = useState("საშუალო");
  const [theme, setTheme] = useState("");
  const [types, setTypes] = useState(["multiple choice"]);
  const [test, setTest] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [showKey, setShowKey] = useState(true);

  const toggleType = (t) =>
    setTypes((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]));

  async function generate() {
    if (busy) return;
    if (!types.length) {
      setMsg("აირჩიეთ შეკითხვის სულ მცირე ერთი ტიპი.");
      return;
    }
    setBusy(true);
    setMsg("იქმნება…");

    const prompt = `შენ ხარ გამოცდილი მასწავლებელი, რომელიც ქართულ სკოლაში ამზადებს ტესტს. დაწერე ზუსტად ${count} შეკითხვა.
კლასი: ${grade}. საგანი: ${subject}. თემა: ${theme || "ამ კლასისთვის შესაფერისი ზოგადი თემები"}. სირთულე: ${diff}.
გამოიყენე მხოლოდ ეს ტიპები, თანაბრად შერეული: ${types.join(", ")}.
საქართველოს სასწავლო გეგმა: შეკითხვები უნდა შეესაბამებოდეს საქართველოს ზოგადსაგანმანათლებლო სკოლების ეროვნულ სასწავლო გეგმას და სახელმძღვანელოებს ${grade}-ისთვის. გამოიყენე მხოლოდ ის თემები და ცნებები, რომლებიც ამ კლასის მოსწავლეებმა უკვე უნდა იცოდნენ ან გაიარეს. არ გასცდე ამ კლასის დონეს და არ გამოიყენო უფრო მაღალი კლასის მასალა. თუ არ ხარ დარწმუნებული, რომ თემა ამ კლასის პროგრამაშია, აირჩიე უფრო ძირითადი, ცნობილი თემა. ქართული ენისა და ლიტერატურის, ისტორიისა და გეოგრაფიის შეკითხვებში გამოიყენე ქართული მასალა და ტერმინოლოგია, რაც სკოლაში ისწავლება.
თუ "math problem" ტიპია: მიეცი გამოსათვლელი ამოცანა ან განტოლება, ხოლო answer ველში ჩაწერე საბოლოო პასუხი მოკლე ამოხსნით. თუ "open-ended discussion" ტიპია: დასვი ისეთი კითხვა, რომელიც მოითხოვს განმარტებას ან მსჯელობას, ხოლო answer ველში ჩაწერე სანიმუშო პასუხი და ძირითადი პუნქტები, რომლებიც შეფასებისას უნდა გაითვალისწინოს მასწავლებელმა.
ყველაფერი დაწერე ქართულ ენაზე (title, question, options, answer), ასაკის შესაბამისად, ზუსტად და ცალსახად. ენების საგნებზე (ინგლისური, რუსული) დავალებები იყოს შესაბამის ენაზე, ინსტრუქცია კი ქართულად. "type" ველში დატოვე ზემოთ მოცემული ინგლისური ტიპის სახელი.
დააბრუნე მხოლოდ JSON: {"title":string,"questions":[{"type":string,"question":string,"options":[4 ვარიანტი ასოების გარეშე, მხოლოდ არჩევითი პასუხებისთვის],"answer":string}]}`;

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL ?? ""}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      if (!res.ok) throw new Error("request failed");
      const { text } = await res.json();
      const clean = text.replace(/```json|```/g, "").trim();
      const data = JSON.parse(clean);
      if (!Array.isArray(data.questions)) throw new Error("bad format");
      setTest(data);
      setMsg("");
    } catch (e) {
      setMsg("რაღაც შეცდა. სცადეთ ხელახლა.");
    }
    setBusy(false);
  }

  function download() {
    let t = `${test.title}\n\nსახელი, გვარი: ________  თარიღი: ________\n\n`;
    test.questions.forEach((q, i) => {
      t += `${i + 1}. ${q.question}\n`;
      (q.options || []).forEach((o, j) => (t += `   ${LETTERS[j]}) ${o}\n`));
      t += "\n";
    });
    t += "\n--- პასუხების გასაღები ---\n";
    test.questions.forEach((q, i) => (t += `${i + 1}. ${q.answer}\n`));

    const url = URL.createObjectURL(new Blob([t], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "test.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  const btnPrimary =
    "rounded-lg bg-emerald-700 px-5 py-2.5 font-semibold text-white hover:bg-emerald-800 cursor-pointer " +
    "disabled:cursor-wait disabled:opacity-60 dark:bg-emerald-500 dark:text-neutral-900 dark:hover:bg-emerald-400";
  const btnGhost =
    "rounded-lg border border-emerald-700 px-5 py-2.5 font-semibold text-emerald-700 " +
    "hover:bg-emerald-50 disabled:cursor-wait disabled:opacity-60 " +
    "dark:border-emerald-400 dark:text-emerald-400 dark:hover:bg-neutral-800";
  const card =
    "mb-5 rounded-2xl border border-stone-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-800 " +
    "print:border-0 print:p-0";

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 dark:bg-neutral-900 dark:text-stone-100 print:bg-white print:text-black">
      <main className="mx-auto max-w-3xl px-4 py-6 pb-12">
        <div className="print:hidden">
          <h1 className="text-3xl font-bold leading-tight">ტესტმეიკერი</h1>
          <p className="mb-5 mt-1 text-stone-500 dark:text-stone-400">
            აირჩიეთ პარამეტრები და მიიღეთ მზა ტესტი პასუხების გასაღებით.
          </p>
        </div>

        <section className={`${card} print:hidden`}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="კლასი">
              <Select value={grade} onChange={setGrade} items={GRADES} />
            </Field>
            <Field label="საგანი">
              <Select value={subject} onChange={setSubject} items={SUBJECTS} />
            </Field>
            <Field label="შეკითხვების რაოდენობა">
              <Select
                value={count}
                onChange={setCount}
                items={Array.from({ length: 10 }, (_, i) => String(i + 1))}
              />
            </Field>
            <Field label="სირთულე">
              <Select value={diff} onChange={setDiff} items={["მარტივი", "საშუალო", "რთული"]} />
            </Field>
          </div>

          <div className="mt-4">
            <Field label="თემა">
              <input
                type="text"
                className={inputCls}
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                placeholder="მაგ. წილადები, საქართველოს ისტორია, ფოტოსინთეზი"
              />
            </Field>
          </div>

          <div className="mt-4">
            <span className="mb-1 block text-sm font-semibold text-stone-500 dark:text-stone-400">
              შეკითხვის ტიპები
            </span>
            <div className="flex flex-wrap gap-2">
              {TYPES.map(([value, label]) => {
                const on = types.includes(value);
                return (
                  <label
                    key={value}
                    className={
                      "flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm " +
                      (on
                        ? "border-emerald-700 bg-emerald-50 font-semibold dark:border-emerald-400 dark:bg-emerald-950"
                        : "border-stone-300 bg-stone-50 dark:border-neutral-700 dark:bg-neutral-900")
                    }
                  >
                    <input type="checkbox" checked={on} onChange={() => toggleType(value)} />
                    {label}
                  </label>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button className={btnPrimary} onClick={generate} disabled={busy}>
              ტესტის შექმნა
            </button>
            <span className="text-sm text-stone-500 dark:text-stone-400">{msg}</span>
          </div>
        </section>

        {test && (
          <section className={card}>
            <Paper test={test} showKey={showKey} />
            <div className="mt-4 flex flex-wrap items-center gap-3 print:hidden">
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={showKey}
                  onChange={(e) => setShowKey(e.target.checked)}
                />
                პასუხების გასაღები
              </label>
              <button className={btnGhost} onClick={generate} disabled={busy}>
                თავიდან შექმნა
              </button>
              <button className={btnGhost} onClick={() => window.print()}>
                ბეჭდვა / PDF
              </button>
              <button className={btnGhost} onClick={download}>
                ტექსტად ჩამოტვირთვა
              </button>
            </div>
          </section>
        )}
      </main>

      <div className="flex justify-center items-center text-[12px] text-gray-600 p-2">
        <p>Made by Demetre Khosroshvili</p>
      </div>
    </div>
  );
}