# LensAI

What would you check first if a team went over its AI budget?

I built a small React prototype to explore that question. In the example, Support makes the most API calls, but Data spends the most money. Sorting the same table two ways changes which team you would speak to first.

**Discovery prototype.** All figures, scores and alerts are fictional. The app runs in the browser with no billing connections, database or live monitoring.

![Overview showing sample API spend and usage](overview.png)

## Try the example

1. Open **Teams** and sort by **Calls**. Support made 12,400 calls and spent $890.
2. Sort by **Cost**. Data spent $1,580 on 6,100 calls. I would check the model mix and the size of each request before suggesting a change.
3. Open **Alerts**. Data is $80 over its $1,500 monthly budget. Dismiss the example alert and reopen the tab to reset it.

![Team costs sorted by spend](teams.png)

![Examples of budget and usage alerts](alerts.png)

## What I wanted to find out

I started with a broader question about how people put together a monthly report when they pay for AI through both subscriptions and API usage. I had an operations lead at a growing software company in mind. I still need to find out who actually prepares that report and how much work it takes.

In one conversation, an operations leader described tracking connectors and agents through a CRM and an internal tool. Other conversations raised questions about how staff use AI and write prompts. I learnt very little about how people reconcile invoices or explain an increase in spend.

I stopped at this stage. The prototype covers API usage only. The Models tab uses placeholder quality and latency values. It cannot tell you which model would work best for a particular task.

## What I would test next

I would ask the person who prepared the last report to walk me through a real cost increase. Which records did they need? Where did they lose time? Did anyone act on the result?

If that turned out to be a recurring problem, I would measure the time to explain a change in spend, the share of costs they could trace to a team, and how often a budget alert led to a useful action.

## Run locally

With Node.js and npm installed, run these commands in the project folder.

```sh
npm ci
npm start
```

Open [localhost on port 8000](http://127.0.0.1:8000). No API keys are needed. To build the browser bundle separately, run `npm run build`.

The sample data and components are in [main.jsx](main.jsx). The totals cover 1 to 30 May 2026. The two trend charts show the last 14 days of that period.
