# PRD: Tally MVP

## Problem Statement
Salaried users budget by pay cycle, but most budgeting apps track a plain calendar month and ignore
that this month's spending is funded by last month's salary. People also want to set money aside
before they spend it.

## Goals
- A user can go from install to a working, salary-funded monthly budget in under 2 minutes.
- Logging an expense takes 3 taps or fewer (amount → optional category → save).
- Savings are protected: the spendable budget already excludes the monthly savings contribution.

## Non-Goals
- Bank account linking or moving real money.
- Shared/family budgets, multi-currency conversion.

## User Stories
- As a salaried user, I want my salary to fund the following month so my budget matches my real cash flow.
- As a user, I want to see what's left this month and where my money went.
- As a saver, I want to name a goal and set aside an amount each month before I spend.
- As a user with spotty network, I want to log expenses offline and have them sync later.

## Requirements
### Must Have
- Email/password and Google sign in; password reset.
- Onboarding: personal details (optional avatar), salary setup (amount, credit date rule, allocation,
  currency), optional savings goal, confirmation.
- Home: available balance, budget progress, next salary, add expense/income, recent transactions.
- Insights: monthly spending, category breakdown (donut + bars), budget summary.
- Settings: profile, salary & budget, savings goal, currency, notifications, logout.
- Offline-first storage with sync. Salary reminders (local notifications).

### Should Have
- Edit/delete a transaction; "View all" transactions list.

### Won't Have (this iteration)
- Dark theme (no design yet), month rollover, recurring bills, export, biometric lock (all pending decisions).

## Success Metrics
Onboarding completion rate; weekly active loggers; % of expenses with a category.

## Open Questions
- Month rollover: carry over, reset, or sweep leftovers into savings?
- Savings: single goal (current UI) or multiple goals?
- Dark theme: design one, or stay light-only?
- Which suggested extras are in scope next (pace indicator, safe-to-spend/day, recurring bills, biometric lock, export)?
