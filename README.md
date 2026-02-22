# Nudge Lab

**Nudge Lab** is an interactive web app that lets you participate in classic behavioral economics experiments and discover how invisible forces shape your decisions.

## What are Behavioral Nudges?

A **nudge** is any aspect of the choice environment that predictably alters behavior without restricting options or changing economic incentives. Popularized by Richard Thaler and Cass Sunstein in *Nudge* (2008), nudge theory shows that the *way* choices are presented matters as much as the choices themselves.

Behavioral economics — pioneered by Daniel Kahneman and Amos Tversky — revealed that humans don't behave like the "rational agents" of classical economics. We rely on heuristics (mental shortcuts) that are efficient but systematically biased.

## The Three Experiments

### 1. Anchoring
**What it is:** The tendency to rely too heavily on the first piece of information encountered (the "anchor") when making estimates.

**The experiment:** You're shown a random high or low number before estimating the average price of a new car. The anchor pulls your estimate, even when you know it's arbitrary.

**Research foundation:**
> Tversky, A. & Kahneman, D. (1974). Judgment under uncertainty: Heuristics and biases. *Science*, 185, 1124–1131.

Studies show anchoring affects judges' sentencing decisions, doctors' diagnoses, and negotiators' final prices — even when all parties are explicitly told the anchor is random.

---

### 2. Loss Aversion
**What it is:** Losses feel approximately 2× more painful than equivalent gains feel pleasurable (Kahneman & Tversky, 1979). This leads to systematically different choices depending on how options are framed.

**The experiment:** You're randomly assigned the "gain frame" ("lives saved") or "loss frame" ("deaths") of the classic Asian Disease Problem. The options are mathematically identical, but framing produces opposite preferences.

**Research foundation:**
> Kahneman, D. & Tversky, A. (1979). Prospect theory: An analysis of decision under risk. *Econometrica*, 47(2), 263–291.
>
> Tversky, A. & Kahneman, D. (1981). The framing of decisions and the psychology of choice. *Science*, 211, 453–458.

In Kahneman's original study: 72% chose the safe option in the gain frame; only 22% did in the loss frame.

---

### 3. Default Effect
**What it is:** People tend to accept the default option in any choice, whether from inertia, taking defaults as implicit recommendations, or avoiding the effort of changing.

**The experiment:** You're randomly shown either an opt-in form (unchecked) or opt-out form (checked) for organ donation. Then you see how dramatically the default changes registration rates — both in this experiment and across countries.

**Research foundation:**
> Johnson, E. & Goldstein, D. (2003). Do defaults save lives? *Science*, 302, 1338–1339.
>
> Thaler, R. & Sunstein, C. (2008). *Nudge: Improving Decisions About Health, Wealth, and Happiness.* Yale University Press.
>
> Madrian, B. & Shea, D. (2001). The power of suggestion: Inertia in 401(k) participation and savings behavior. *Quarterly Journal of Economics*, 116(4), 1149–1187.

Austria (opt-out) has a 99.98% organ donor rate. Germany (opt-in) has ~12%. Same people, different defaults.

---

## Nudges in AI & UX Design

These patterns are deeply embedded in modern technology:

| Nudge | Where it appears in AI/UX |
|-------|--------------------------|
| **Anchoring** | The first search result, price comparison order, AI-suggested starting points, salary benchmark displays |
| **Loss Aversion** | "You have X messages unread", freemium "what you'll lose if you cancel", security warnings, FOMO-based notifications |
| **Default Effect** | Privacy settings (opt-in vs opt-out), data sharing, auto-renewal, AI model behavior defaults, cookie consent banners |
| **Social Proof** | "10,000 people bought this", trending labels, AI confidence percentages, recommendation counts |

As AI systems become more powerful recommendation engines and conversational interfaces, the choice architecture they impose will increasingly shape human behavior at scale. Understanding these mechanisms is essential for building ethical, transparent AI products.

---

## Tech Stack

- **React** with hooks (functional components throughout)
- **Vite** for fast development
- **Tailwind CSS v3** for styling with a custom design system
- **Recharts** for data visualizations
- **localStorage** for persisting aggregate response data across sessions (no backend)
- **Fraunces** + **DM Sans** + **IBM Plex Mono** typography via Google Fonts

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Design

The app uses a deep navy + warm cream + gold/teal palette inspired by academic publications and museum exhibits. Typography pairs a variable optical-size serif (Fraunces) with a geometric sans (DM Sans) and monospaced font for data.

Aggregate response data is seeded with realistic baseline values matching published research findings, so the charts are meaningful from the first visit. Your responses are added to the local pool and visible on subsequent runs.

---

*Built as an educational tool. All experiments use published, peer-reviewed research designs.*
