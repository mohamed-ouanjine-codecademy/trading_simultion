/**
 * ES Futures Day Trading Simulation Engine
 * Pure logic — no UI dependencies.
 */

// ── Helpers ──────────────────────────────────────────────

function rand() {
  return Math.random();
}

// ── EV & Stats ───────────────────────────────────────────

/**
 * Expected value per trade in R-multiples.
 * EV = winRate × RR − (1 − winRate) × 1
 */
export function computeEV(winRate, rr) {
  return winRate * rr - (1 - winRate);
}

/**
 * Compute expected monthly stats from config.
 */
export function computeMonthlyStats(config) {
  const {
    accountSize,
    totalDays,
    pctDaysTraded,
    maxTradesPerDay,
    winRate,
    riskReward,
    riskPct,
    letItRide,
  } = config;

  const tradingDays = Math.round(totalDays * (pctDaysTraded / 100));
  const wr = winRate / 100;
  const rr = riskReward;
  const evBase = computeEV(wr, rr);

  // Average trades per day (if max is N, we model exactly that many)
  const tradesPerDay = maxTradesPerDay;
  const totalTrades = tradingDays * tradesPerDay;

  // Expected R per month
  let expectedRPerMonth = 0;
  if (letItRide) {
    let expectedRisk = 1;
    let expectedDayR = 0;
    
    for (let i = 0; i < maxTradesPerDay; i++) {
      // EV of this specific trade:
      expectedDayR += expectedRisk * evBase;
      // Next trade's expected risk (we risk `reward = currentRisk * rr` if we won, `1` if we lost)
      expectedRisk = wr * (expectedRisk * rr) + (1 - wr) * 1;
    }
    expectedRPerMonth = tradingDays * expectedDayR;
  } else {
    expectedRPerMonth = totalTrades * evBase;
  }

  const riskDollars = accountSize * (riskPct / 100);
  const expectedDollars = expectedRPerMonth * riskDollars;
  const expectedPctReturn = (expectedDollars / accountSize) * 100;
  const projectedAnnual =
    (Math.pow(1 + expectedPctReturn / 100, 12) - 1) * 100;

  return {
    evPerTrade: evBase,
    expectedRPerMonth,
    expectedPctReturn,
    projectedAnnual,
    tradingDays,
    totalTrades,
    riskDollars,
  };
}

// ── Day Simulation ───────────────────────────────────────

/**
 * Simulate a single day.
 * Returns { scenario: string, rEarned: number, trades: number }
 */
export function simulateDay(config) {
  const { maxTradesPerDay, winRate, riskReward, letItRide } = config;
  const wr = winRate / 100;
  const rr = riskReward;

  let rEarned = 0;
  let scenario = '';
  let currentRisk = 1;

  for (let i = 0; i < maxTradesPerDay; i++) {
    const isWin = rand() < wr;
    if (isWin) {
      const reward = currentRisk * rr;
      rEarned += reward;
      scenario += 'W';
      currentRisk = letItRide ? reward : 1;
    } else {
      rEarned -= currentRisk;
      scenario += 'L';
      currentRisk = 1;
    }
  }

  return { scenario, rEarned, trades: maxTradesPerDay };
}

// ── Month Simulation ─────────────────────────────────────

/**
 * Simulate an entire month.
 * Returns { days: [...], summary: {...} }
 */
export function simulateMonth(config) {
  const { totalDays, pctDaysTraded } = config;
  const tradingDays = Math.round(totalDays * (pctDaysTraded / 100));
  const riskDollars = config.accountSize * (config.riskPct / 100);

  // Build an array of all calendar days
  const days = [];
  // Randomly pick which days are trading days
  const tradingDayIndices = new Set();
  const allIndices = Array.from({ length: totalDays }, (_, i) => i);
  // Shuffle and pick first `tradingDays`
  for (let i = allIndices.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [allIndices[i], allIndices[j]] = [allIndices[j], allIndices[i]];
  }
  for (let i = 0; i < tradingDays; i++) {
    tradingDayIndices.add(allIndices[i]);
  }

  let totalR = 0;
  let totalTrades = 0;
  let greenDays = 0;
  let redDays = 0;
  let breakEvenDays = 0;
  const equityCurve = [0]; // Start at 0

  for (let d = 0; d < totalDays; d++) {
    if (tradingDayIndices.has(d)) {
      const result = simulateDay(config);
      totalR += result.rEarned;
      totalTrades += result.trades;
      if (result.rEarned > 0) greenDays++;
      else if (result.rEarned < 0) redDays++;
      else breakEvenDays++;

      days.push({
        day: d + 1,
        isTrading: true,
        scenario: result.scenario,
        rEarned: result.rEarned,
        dollarPnl: result.rEarned * riskDollars,
      });
    } else {
      days.push({
        day: d + 1,
        isTrading: false,
        scenario: '—',
        rEarned: 0,
        dollarPnl: 0,
      });
    }
    equityCurve.push(totalR);
  }

  return {
    days,
    equityCurve,
    summary: {
      totalR: Math.round(totalR * 100) / 100,
      totalDollarPnl: Math.round(totalR * riskDollars * 100) / 100,
      returnPct: Math.round((totalR * riskDollars / config.accountSize) * 10000) / 100,
      totalTrades,
      greenDays,
      redDays,
      breakEvenDays,
      tradingDays,
    },
  };
}

// ── Monte Carlo ──────────────────────────────────────────

/**
 * Simulate n months and return array of summaries.
 */
export function runMonteCarlo(config, n = 1000) {
  const results = [];
  for (let i = 0; i < n; i++) {
    const month = simulateMonth(config);
    results.push({
      index: i,
      totalR: month.summary.totalR,
      returnPct: month.summary.returnPct,
      totalDollarPnl: month.summary.totalDollarPnl,
      profitable: month.summary.totalR > 0,
    });
  }
  return results;
}

export function getScenarioTable(config) {
  const { maxTradesPerDay, winRate, riskReward, letItRide, accountSize, riskPct } = config;
  const wr = winRate / 100;
  const lr = 1 - wr;
  const rr = riskReward;
  const riskDollars = accountSize * (riskPct / 100);

  let rows = [];

  if (!letItRide) {
    // Order doesn't matter. Just calculate for exactly k wins out of N trades.
    // Binomial coefficient helper
    const memo = {};
    function choose(n, k) {
      if (k === 0 || k === n) return 1;
      const key = `${n},${k}`;
      if (memo[key]) return memo[key];
      memo[key] = choose(n - 1, k - 1) + choose(n - 1, k);
      return memo[key];
    }

    for (let k = maxTradesPerDay; k >= 0; k--) {
      const losses = maxTradesPerDay - k;
      const prob = choose(maxTradesPerDay, k) * Math.pow(wr, k) * Math.pow(lr, losses);
      const r = k * rr - losses;
      
      let label = 'Loss';
      if (r > 0) label = 'Profit';
      else if (r === 0) label = 'Breakeven';

      let scenarioStr = '';
      if (maxTradesPerDay <= 10) {
        scenarioStr = `${k}W ${losses}L`;
      } else {
        scenarioStr = `${k} Wins`;
      }

      rows.push({
        scenario: scenarioStr,
        probability: Math.round(prob * 10000) / 100,
        rEarned: Math.round(r * 100) / 100,
        dollarPnl: Math.round(r * riskDollars * 100) / 100,
        label,
      });
    }
  } else {
    // When Let It Ride is TRUE, order matters.
    if (maxTradesPerDay <= 12) {
      // Generate all 2^N permutations and aggregate by `rEarned`
      const aggregated = new Map();

      function generate(tradeIdx, currentProb, currentRisk, currentR, currentScenario) {
        if (tradeIdx === maxTradesPerDay) {
          // Round R to avoid floating point key mismatch (e.g. 1.00000001)
          const roundedR = Math.round(currentR * 1000) / 1000;
          if (!aggregated.has(roundedR)) {
            aggregated.set(roundedR, { 
              prob: 0, 
              r: currentR, 
              scenarios: [] 
            });
          }
          const agg = aggregated.get(roundedR);
          agg.prob += currentProb;
          // Only keep up to 3 example scenarios to avoid massive arrays
          if (agg.scenarios.length < 3) {
            agg.scenarios.push(currentScenario);
          }
          return;
        }

        // Branch 1: Win
        const winReward = currentRisk * rr;
        generate(
          tradeIdx + 1,
          currentProb * wr,
          winReward, // Let it ride risks the reward!
          currentR + winReward,
          currentScenario + 'W'
        );

        // Branch 2: Loss
        generate(
          tradeIdx + 1,
          currentProb * lr,
          1, // Reset risk to 1
          currentR - currentRisk,
          currentScenario + 'L'
        );
      }

      generate(0, 1, 1, 0, '');

      // Convert aggregated map to rows
      const sorted = Array.from(aggregated.values()).sort((a, b) => b.r - a.r);

      for (const s of sorted) {
        if (s.prob < 0.00001) continue; // Skip practically impossible outcomes
        
        let label = 'Loss';
        const roundedR = Math.round(s.r * 100) / 100;
        if (roundedR > 0) label = 'Profit';
        else if (roundedR === 0) label = 'Breakeven';

        let scenarioLabel = s.scenarios[0];
        if (s.scenarios.length > 1 || aggregated.get(s.r).prob > Math.pow(Math.max(wr, lr), maxTradesPerDay) + 0.0001) {
          // It's a combination of multiple paths
          if (maxTradesPerDay > 5) {
             scenarioLabel = `Mixed (${s.r > 0 ? 'Net Win' : 'Net Loss'})`;
          } else {
             scenarioLabel = s.scenarios.join(' or ');
             if (scenarioLabel.length > 15) scenarioLabel = scenarioLabel.substring(0, 15) + '...';
          }
        }

        rows.push({
          scenario: scenarioLabel,
          probability: Math.round(s.prob * 10000) / 100,
          rEarned: roundedR,
          dollarPnl: Math.round(s.r * riskDollars * 100) / 100,
          label,
        });
      }
    } else {
      // For > 12 trades, LetItRide permutation generation is too heavy. 
      // We fallback to a single row warning / summary using Monte Carlo
      let totalR = 0;
      let wins = 0;
      const SIMS = 10000;
      for(let i=0; i<SIMS; i++) {
        const res = simulateDay(config);
        totalR += res.rEarned;
        if (res.rEarned > 0) wins++;
      }
      
      const avgR = totalR / SIMS;
      const winProb = wins / SIMS;
      
      rows.push({
        scenario: `Est. Avg Outcome (${maxTradesPerDay} trades)`,
        probability: 100,
        rEarned: Math.round(avgR * 100) / 100,
        dollarPnl: Math.round(avgR * riskDollars * 100) / 100,
        label: avgR > 0 ? 'Profit' : (avgR < 0 ? 'Loss' : 'Breakeven')
      });
    }
  }

  return rows;
}
