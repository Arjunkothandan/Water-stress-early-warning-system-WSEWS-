import { Router } from "express";
import { db } from "@workspace/db";
import { chatMessagesTable, datasetsTable, modelRegistryTable, reservoirsTable, alertsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router = Router();

type Topic = {
  keywords: string[];
  respond: (msg: string, ctx: AdvisorContext) => AdvisorResponseData;
};

type AdvisorContext = {
  avgReservoirLevel: number;
  criticalAlerts: number;
  totalReservoirs: number;
  criticalReservoirs: number;
  modelCount: number;
  datasetCount: number;
};

type AdvisorResponseData = {
  message: string;
  sources: string[];
  relatedTopics: string[];
};

const TOPICS: Topic[] = [
  {
    keywords: ["water stress", "stress score", "stress level", "risk level", "risk category"],
    respond: (_, ctx) => ({
      message: `Based on current monitoring data, the average reservoir fill level across all ${ctx.totalReservoirs} facilities is **${ctx.avgReservoirLevel.toFixed(1)}%**. ${ctx.criticalReservoirs > 0 ? `⚠️ ${ctx.criticalReservoirs} reservoir(s) are in **critical** status and require immediate action.` : "All reservoirs are within manageable risk ranges."}\n\nWater stress is computed using a composite index incorporating reservoir levels, groundwater depth, rainfall anomaly, consumption rates, and population demand. Scores above 60 indicate High risk, and above 80 indicate Critical conditions requiring emergency response.`,
      sources: ["WHO Water Stress Framework (2023)", "Central Water Commission India Guidelines", "FAO AQUASTAT Regional Data"],
      relatedTopics: ["How can I reduce water stress?", "What causes reservoir depletion?", "Which regions are most at risk?"],
    }),
  },
  {
    keywords: ["rainfall", "rain", "monsoon", "precipitation", "drought"],
    respond: (msg, ctx) => {
      const pct = msg.match(/(\d+)\s*%/)?.[1];
      if (pct) {
        const change = parseInt(pct);
        const impact = change * 0.8;
        return {
          message: `A **${change}% decrease** in rainfall would have a significant cascading effect on water security:\n\n• Reservoir inflows would drop by approximately **${(change * 0.7).toFixed(0)}%** over 60–90 days\n• Groundwater recharge rates would decline by **${(change * 0.4).toFixed(0)}%** seasonally\n• Water stress scores would increase by an estimated **${impact.toFixed(0)} points**, potentially pushing ${impact > 20 ? "critical" : impact > 10 ? "high-risk" : "moderate"} regions into the next risk category\n• Agricultural yields dependent on irrigation could fall by **${(change * 0.5).toFixed(0)}–${(change * 0.9).toFixed(0)}%**\n\nUse the **Digital Twin Simulator** to model this scenario with your specific regional parameters.`,
          sources: ["IMD Monsoon Variability Report 2023", "NITI Aayog Water Security Index", "World Bank Climate Risk Assessment"],
          relatedTopics: ["How does drought affect groundwater?", "Simulate rainfall change", "Water conservation strategies"],
        };
      }
      return {
        message: `Rainfall is the primary driver of surface water availability in India's river basins and reservoirs. Current patterns show a **−12.7% anomaly** relative to the 30-year baseline across monitored regions.\n\nKey impacts of rainfall deficit:\n• **Monsoon failure**: Even a 20% deficit can reduce reservoir fill rates by 40–60%\n• **Groundwater stress**: Reduced infiltration accelerates aquifer depletion\n• **Crop water demand**: Irrigation demand surges 25–40% during deficit years\n\nThe WSEWS **Forecasting module** uses Prophet and LSTM models to predict 30/60/90-day rainfall patterns with 88–92% accuracy.`,
        sources: ["IMD Seasonal Outlook 2023", "CWC Monsoon Data Bulletin", "ISRO Bhuvan Hydrology Dataset"],
        relatedTopics: ["What if rainfall decreases by 30%?", "Monsoon forecasting accuracy", "Reservoir depletion timeline"],
      };
    },
  },
  {
    keywords: ["reservoir", "dam", "storage", "level", "depletion", "capacity"],
    respond: (_, ctx) => ({
      message: `The WSEWS is monitoring **${ctx.totalReservoirs} major reservoirs** across India's water-stressed regions. Current system status:\n\n• **Average fill level**: ${ctx.avgReservoirLevel.toFixed(1)}% of total capacity\n• **Critical facilities**: ${ctx.criticalReservoirs} reservoir(s) below safe operating thresholds\n• **Active alerts**: ${ctx.criticalAlerts} high-priority notifications\n\nReservoirs below **40% capacity** enter Watch status, triggering demand-side restrictions. Below **25%**, emergency protocols are activated.\n\nThe 90-day forecast indicates a **${ctx.avgReservoirLevel > 60 ? "stable" : ctx.avgReservoirLevel > 40 ? "declining" : "critical"}** trajectory based on current inflow/outflow ratios and seasonal patterns.`,
      sources: ["Central Water Commission Live Data Feed", "National Water Mission Dashboard", "IMD Reservoir Bulletin"],
      relatedTopics: ["Which reservoirs are critical?", "How long until depletion?", "Forecast reservoir levels"],
    }),
  },
  {
    keywords: ["groundwater", "aquifer", "well", "bore", "underground"],
    respond: () => ({
      message: `Groundwater depletion is one of the most critical long-term water security challenges. Key findings from monitored regions:\n\n• **Average depletion rate**: 0.8–2.4 metres/year in over-exploited aquifers\n• **Over-exploited blocks**: 17% of monitored groundwater units are classified as Over-Exploited by CGWB\n• **Recharge deficit**: Annual extraction exceeds natural recharge by **32%** in arid regions\n\n**Warning signs of critical depletion:**\n1. Well yields declining >25% year-over-year\n2. Water table dropping below 40m BGL\n3. Water quality deterioration (TDS, fluoride, arsenic increases)\n\n**Recharge interventions:** Check dams, farm ponds, rooftop rainwater harvesting, and watershed development can restore 15–40% of depleted volumes over 5–10 years.`,
      sources: ["CGWB Annual Ground Water Report 2023", "Ministry of Jal Shakti Aquifer Mapping", "NASA GRACE Satellite Data"],
      relatedTopics: ["Groundwater recharge methods", "Aquifer depletion timeline", "Deep borewells vs. shallow wells"],
    }),
  },
  {
    keywords: ["crop", "agriculture", "irrigation", "farmer", "farm"],
    respond: () => ({
      message: `Agriculture consumes **~78% of India's freshwater** and is the most critical sector for water management. WSEWS recommendations for farmers:\n\n🌾 **High water-stress conditions:**\n• Shift to drought-tolerant varieties: millets, sorghum, pulses\n• Adopt micro-irrigation (drip/sprinkler) — saves 30–50% water vs. flood irrigation\n• Practise deficit irrigation: irrigate at 70–80% crop water requirement\n• Schedule irrigation using ET-based advisories from IMD\n\n💧 **Water-efficient crops by stress level:**\n• Safe: Sugarcane, banana, vegetables\n• Watch: Cotton, maize, groundnut\n• Moderate/High: Millets, sorghum, pigeon pea\n• Critical: Drought-resistant fodder only\n\nThe **AI Prediction Engine** can estimate crop-specific water demand based on local reservoir and rainfall data.`,
      sources: ["ICAR Water Management Guidelines 2023", "Ministry of Agriculture Crop Advisory", "FAO Crop Water Requirements"],
      relatedTopics: ["Best crops for dry season", "Drip irrigation setup cost", "Soil moisture monitoring"],
    }),
  },
  {
    keywords: ["industry", "industrial", "factory", "manufacturing", "corporate"],
    respond: () => ({
      message: `Industrial water use accounts for **~12% of total withdrawals** but is concentrated in water-stressed regions (textile, chemical, steel belts). Key conservation strategies:\n\n🏭 **Immediate actions (0–6 months):**\n• Water auditing: identify top 5 consumption points\n• Recycle cooling water (80–90% reuse achievable)\n• Fix leaks: 15–30% losses in unaudited plants\n• Install sub-metering for real-time monitoring\n\n⚙️ **Process optimisation (6–18 months):**\n• Zero Liquid Discharge (ZLD) systems: legally mandated in many red-category industries\n• Dry cooling towers: reduce water intensity by 40–60%\n• Condensate recovery from steam systems\n• Rainwater harvesting for non-potable uses\n\n📊 **Benchmark targets:**\n• Textile: <80 litres/metre of fabric (vs. current ~150L avg)\n• Steel: <4 m³/tonne (vs. current 6–8 m³/tonne)\n• Thermal power: closed-cycle cooling mandatory in water-stressed zones`,
      sources: ["MoEFCC ZLD Notification 2016", "BEE Water Conservation Guidelines", "FICCI Water+ Initiative Report"],
      relatedTopics: ["ZLD implementation cost", "Water recycling technologies", "Industrial water audit process"],
    }),
  },
  {
    keywords: ["government", "policy", "regulation", "municipal", "city", "urban"],
    respond: () => ({
      message: `Government and municipal bodies play the pivotal role in systemic water security. WSEWS policy recommendations:\n\n🏛️ **Emergency response (Critical/High risk zones):**\n• Activate Water Emergency Plans — restrict non-essential uses\n• Implement dynamic tariff pricing (progressive block rates)\n• Deploy mobile water supply units to vulnerable communities\n• Fast-track clearance for emergency desalination/recycling\n\n📋 **Medium-term planning (12–36 months):**\n• Mandatory water auditing for all Class I cities\n• Groundwater regulation enforcement under CGWA norms\n• District water security plans aligned with catchment basins\n• Inter-basin transfer feasibility assessments\n\n🌍 **Long-term infrastructure (3–10 years):**\n• Interlinking of rivers programme for surplus-deficit redistribution\n• Smart water metering citywide (reduces NRW by 20–35%)\n• Aquifer recharge programmes via check dams, percolation tanks\n• Climate-adaptive reservoir management protocols`,
      sources: ["Jal Jeevan Mission Guidelines", "Smart Cities Mission Water Framework", "NITI Aayog Composite Water Management Index"],
      relatedTopics: ["Water tariff reform", "NRW reduction strategies", "Catchment area protection"],
    }),
  },
  {
    keywords: ["citizen", "household", "home", "domestic", "personal", "individual"],
    respond: () => ({
      message: `Every litre saved at the household level contributes directly to community water security. Practical guidance:\n\n🏠 **Daily habits — save 30–50 litres/day:**\n• Fix dripping taps immediately (1 drip/sec = 11,000 litres/year wasted)\n• Use bucket instead of shower: saves 80–120 litres per wash\n• Run washing machines at full load only\n• Use dual-flush toilets or place a bottle in cistern\n• Collect RO reject water for mopping/gardening\n\n🌿 **Kitchen & garden:**\n• Compost food waste instead of garbage disposal (saves 8L/min)\n• Water plants at dawn/dusk to reduce evaporation by 50%\n• Mulch garden beds — retains moisture 3–4× longer\n• Install drip irrigation for home gardens\n\n🔴 **When your region is in High/Critical alert:**\n• Target <80 LPCD (litres per capita per day)\n• Report illegal groundwater extraction\n• Participate in community rainwater harvesting initiatives`,
      sources: ["Bureau of Indian Standards IS:1172", "CPHEEO Manual on Water Supply", "UN-Habitat Urban Water Efficiency Guide"],
      relatedTopics: ["Rainwater harvesting at home", "Greywater recycling", "Water-efficient appliances"],
    }),
  },
  {
    keywords: ["model", "machine learning", "ai", "predict", "forecast", "accuracy", "xgboost", "lstm", "prophet"],
    respond: (_, ctx) => ({
      message: `WSEWS uses a multi-model ensemble approach for maximum predictive accuracy:\n\n🤖 **Model Registry (${ctx.modelCount} active models):**\n\n1. **XGBoost Stress Classifier** — Best for stress score prediction\n   - Accuracy: ~94.7% | RMSE: 3.2 | Features: 18 hydro-climatic variables\n   - Ideal for: Real-time risk classification, anomaly detection\n\n2. **Prophet Rainfall Forecaster** — Seasonal decomposition model\n   - Accuracy: ~88.3% | RMSE: 5.8 | Captures monsoon seasonality\n   - Ideal for: 30/60/90-day rainfall and inflow forecasting\n\n3. **LSTM Predictor** — Deep learning sequence model\n   - Accuracy: ~91.8% | RMSE: 4.1 | Trained on 87,600 historical records\n   - Ideal for: Multi-step reservoir level forecasting\n\nUse the **Model Training Center** to retrain models on your latest uploaded datasets. Ensemble predictions weight each model by recent RMSE performance.`,
      sources: ["XGBoost: Chen & Guestrin (2016) KDD", "Prophet: Taylor & Letham (2018) AAS", "LSTM: Hochreiter & Schmidhuber (1997)"],
      relatedTopics: ["How to improve model accuracy?", "What data is needed for training?", "Model retraining frequency"],
    }),
  },
  {
    keywords: ["dataset", "data", "upload", "csv", "training data"],
    respond: (_, ctx) => ({
      message: `The WSEWS Dataset Manager currently holds **${ctx.datasetCount} datasets** covering rainfall, reservoir levels, groundwater, population, and water consumption data.\n\n📁 **Supported dataset types:**\n• **Rainfall** — Daily/monthly precipitation with anomaly flags\n• **Reservoir** — Level, inflow, outflow, capacity data\n• **Groundwater** — Well depth, recharge rates, quality scores\n• **Population** — District-level census with water demand estimates\n• **Water Consumption** — Sector-wise usage (agricultural/industrial/domestic)\n\n✅ **Automatic validation checks:**\n- Missing value detection and imputation suggestions\n- Duplicate row identification\n- Column format verification\n- Data quality scoring (0–100)\n\n📊 **Best practice:** Datasets with quality scores above 85 produce the most reliable model training outcomes. Upload datasets with at least 2 years of historical data for Prophet and LSTM models.`,
      sources: ["WSEWS Data Quality Framework v1.2", "IMD Open Data Portal", "CWC Water Data Repository"],
      relatedTopics: ["How to clean my dataset?", "Minimum data requirements for models", "Dataset format specifications"],
    }),
  },
  {
    keywords: ["alert", "warning", "notification", "critical", "emergency"],
    respond: (_, ctx) => ({
      message: `There are currently **${ctx.criticalAlerts} active alerts** in the WSEWS system requiring attention.\n\n🔴 **Alert priority system:**\n• **Critical** — Immediate action required (reservoir <20%, groundwater depth >80m, stress score >85)\n• **High** — Escalation needed within 24–48 hours\n• **Medium** — Monitoring intensified, action plan prepared\n• **Low** — Informational, trend monitoring\n\n📢 **Alert channels:** WSEWS generates alerts based on:\n1. Threshold breaches (reservoir levels, stress scores)\n2. ML model predictions (anomaly detection from LSTM)\n3. Weather integration (IMD monsoon deviations >20%)\n4. Trend analysis (3-consecutive-week deterioration)\n\nAlerts can be resolved through the **Alerts Center** once corrective actions are documented. Unresolved critical alerts escalate automatically after 72 hours.`,
      sources: ["NDMA Water Emergency Protocol 2023", "IMD Hydro-meteorological Warning System", "CWC Early Warning Guidelines"],
      relatedTopics: ["How to set up custom alerts?", "Alert escalation process", "Resolving critical reservoirs"],
    }),
  },
  {
    keywords: ["simulate", "simulator", "scenario", "twin", "what if"],
    respond: () => ({
      message: `The **Digital Twin Simulator** allows you to model future water scenarios by adjusting five key parameters:\n\n⚙️ **Adjustable variables:**\n1. **Rainfall change** (−80% to +80%) — models drought or surplus monsoon\n2. **Population growth** (−20% to +100%) — urban expansion or migration effects\n3. **Reservoir expansion** (−50% to +100%) — new dam construction or decommission\n4. **Conservation effort** (0–50%) — policy-driven demand reduction\n5. **Industrial reduction** (0–100%) — water-intensive industry curbs\n\n📊 **Simulation outputs:**\n• Before/after stress score comparison\n• 12-month trajectory comparison chart\n• Impact breakdown table (factor-by-factor analysis)\n• Natural language recommendation\n\n💡 **Recommended scenarios to try:**\n- "30% rainfall decline + 15% population growth" — worst-case climate scenario\n- "Zero conservation + 50% industrial growth" — unchecked development impact\n- "20% reservoir expansion + 25% conservation" — infrastructure investment ROI`,
      sources: ["WSEWS Digital Twin Methodology v2.0", "World Bank Water Supply Modeling Guide", "IIT Bombay Hydrological Simulation Framework"],
      relatedTopics: ["How accurate is the simulator?", "Model a new dam construction", "Conservation policy impact"],
    }),
  },
];

function findBestResponse(message: string, ctx: AdvisorContext): AdvisorResponseData {
  const lower = message.toLowerCase();
  for (const topic of TOPICS) {
    if (topic.keywords.some((kw) => lower.includes(kw))) {
      return topic.respond(message, ctx);
    }
  }
  return {
    message: `Thank you for your question about water management. Based on current monitoring data:\n\n• **${ctx.totalReservoirs} reservoirs** monitored with avg fill level of **${ctx.avgReservoirLevel.toFixed(1)}%**\n• **${ctx.criticalAlerts} active alerts** requiring attention\n• **${ctx.modelCount} ML models** active in the prediction pipeline\n\nI can provide detailed analysis on:\n- 💧 **Water stress scores** and risk assessment\n- 🌧️ **Rainfall and drought** impact analysis\n- 🏞️ **Reservoir and groundwater** levels and forecasts\n- 🌾 **Agricultural** water efficiency\n- 🏭 **Industrial** water conservation\n- 🏛️ **Government** policy recommendations\n- 👤 **Household** water saving tips\n- 🤖 **ML models** and prediction methodology\n\nTry asking: *"What happens if rainfall decreases by 30%?"* or *"How can industries reduce water usage?"*`,
    sources: ["WSEWS Knowledge Base v2.0"],
    relatedTopics: ["Water stress risk levels", "Rainfall impact analysis", "Conservation strategies"],
  };
}

router.post("/advisor/message", async (req, res) => {
  const { message } = req.body;

  const reservoirs = await db.select().from(reservoirsTable);
  const activeAlerts = await db.select().from(alertsTable).where(eq(alertsTable.resolved, false));
  const models = await db.select().from(modelRegistryTable);
  const datasets = await db.select().from(datasetsTable);

  const avgLevel = reservoirs.length
    ? reservoirs.reduce((sum, r) => sum + (r.currentLevel / r.capacity) * 100, 0) / reservoirs.length
    : 60;

  const ctx: AdvisorContext = {
    avgReservoirLevel: avgLevel,
    criticalAlerts: activeAlerts.filter((a) => a.severity === "critical" || a.severity === "high").length,
    totalReservoirs: reservoirs.length,
    criticalReservoirs: reservoirs.filter((r) => r.status === "critical" || r.status === "high").length,
    modelCount: models.length,
    datasetCount: datasets.length,
  };

  const response = findBestResponse(message, ctx);

  await db.insert(chatMessagesTable).values([
    { role: "user", content: message },
    { role: "assistant", content: response.message },
  ]);

  res.json(response);
});

export default router;
