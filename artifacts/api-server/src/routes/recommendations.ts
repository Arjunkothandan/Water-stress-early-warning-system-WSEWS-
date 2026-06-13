import { Router } from "express";

const router = Router();

const RECOMMENDATIONS = [
  {
    id: 1,
    stakeholder: "government",
    riskLevel: "safe",
    title: "Baseline Water Monitoring Protocol",
    description: "Maintain systematic monitoring of all water resources to detect early stress indicators before they escalate.",
    priority: "low",
    actions: ["Conduct monthly reservoir audits", "Publish quarterly water stress reports", "Maintain early warning sensor networks"],
  },
  {
    id: 2,
    stakeholder: "government",
    riskLevel: "watch",
    title: "Voluntary Water Restriction Order",
    description: "Issue public advisory for voluntary water conservation to reduce strain on diminishing reserves.",
    priority: "medium",
    actions: ["Issue public conservation advisory", "Restrict decorative water use in public spaces", "Audit large commercial water consumers", "Coordinate with utilities on demand management"],
  },
  {
    id: 3,
    stakeholder: "government",
    riskLevel: "moderate",
    title: "Mandatory Water Use Restrictions",
    description: "Enforce water rationing protocols and activate drought contingency plans across affected regions.",
    priority: "high",
    actions: ["Enact water rationing ordinances", "Suspend irrigation permits for non-essential crops", "Activate drought contingency funds", "Deploy mobile water distribution units to vulnerable areas"],
  },
  {
    id: 4,
    stakeholder: "government",
    riskLevel: "high",
    title: "Water Emergency Declaration",
    description: "Declare official water emergency and mobilize inter-agency response teams.",
    priority: "urgent",
    actions: ["Declare official water emergency", "Activate national emergency water reserves", "Negotiate emergency water sharing agreements with neighboring regions", "Deploy military logistics for water supply chain"],
  },
  {
    id: 5,
    stakeholder: "government",
    riskLevel: "critical",
    title: "Critical Water Crisis Response",
    description: "Full crisis response activation. Implement all emergency protocols immediately.",
    priority: "urgent",
    actions: ["Invoke emergency powers for water seizure and redistribution", "Coordinate international humanitarian water assistance", "Establish priority water access zones for hospitals and critical infrastructure", "Immediately suspend all non-essential industrial water use"],
  },
  {
    id: 6,
    stakeholder: "farmers",
    riskLevel: "safe",
    title: "Optimize Irrigation Efficiency",
    description: "Transition to precision irrigation technologies to maximize crop yield per unit of water used.",
    priority: "low",
    actions: ["Install drip irrigation systems", "Use soil moisture sensors to schedule irrigation", "Adopt drought-resistant crop varieties for the next planting cycle"],
  },
  {
    id: 7,
    stakeholder: "farmers",
    riskLevel: "watch",
    title: "Reduce Irrigation Consumption",
    description: "Reduce farm water use by 20% through improved scheduling and soil management.",
    priority: "medium",
    actions: ["Implement deficit irrigation scheduling", "Apply mulch to reduce soil moisture evaporation", "Avoid overhead sprinkler irrigation during peak hours", "Harvest rainwater for supplemental irrigation"],
  },
  {
    id: 8,
    stakeholder: "farmers",
    riskLevel: "moderate",
    title: "Crop Substitution and Fallow Strategy",
    description: "Replace high water-demand crops with drought-tolerant alternatives and allow portions of land to fallow.",
    priority: "high",
    actions: ["Replace rice and sugarcane with sorghum or millet", "Allow 30% of farmland to fallow this season", "Apply soil conservation techniques to retain moisture", "Join government water credit scheme for compensation"],
  },
  {
    id: 9,
    stakeholder: "farmers",
    riskLevel: "high",
    title: "Emergency Crop Protection",
    description: "Protect critical crops and livestock with remaining water allocation.",
    priority: "urgent",
    actions: ["Prioritize water for livestock survival over crops", "Harvest crops early to minimize water demand", "Apply emergency anti-transpirant sprays on remaining crops", "Seek government emergency agricultural relief"],
  },
  {
    id: 10,
    stakeholder: "farmers",
    riskLevel: "critical",
    title: "Livestock and Livelihood Preservation",
    description: "Minimum water survival strategy for farms under critical shortage.",
    priority: "urgent",
    actions: ["Move livestock to emergency water stations immediately", "Accept government emergency destocking compensation", "Store all available rainwater in every available container", "Coordinate with neighboring farms for water sharing"],
  },
  {
    id: 11,
    stakeholder: "industry",
    riskLevel: "safe",
    title: "Industrial Water Efficiency Audit",
    description: "Conduct baseline audit of industrial water processes and identify efficiency improvements.",
    priority: "low",
    actions: ["Map all industrial water flows and losses", "Identify top water-consuming processes", "Implement closed-loop cooling systems where feasible"],
  },
  {
    id: 12,
    stakeholder: "industry",
    riskLevel: "watch",
    title: "Voluntary Industrial Water Reduction",
    description: "Reduce industrial water consumption by 15% through process optimization.",
    priority: "medium",
    actions: ["Optimize cooling tower efficiency", "Recycle and reuse process wastewater", "Shift high-water operations to off-peak hours", "Report monthly water consumption to authorities"],
  },
  {
    id: 13,
    stakeholder: "industry",
    riskLevel: "moderate",
    title: "Mandatory Industrial Water Cut",
    description: "Comply with mandatory 30% water reduction order for all industrial operations.",
    priority: "high",
    actions: ["Implement mandatory 30% water reduction protocols", "Transition to dry cooling systems for manufacturing", "Delay non-critical high-water production runs", "Install real-time water metering on all major systems"],
  },
  {
    id: 14,
    stakeholder: "industry",
    riskLevel: "high",
    title: "Industrial Water Emergency Protocol",
    description: "Reduce water use to minimum operational levels and prepare for potential shutdowns.",
    priority: "urgent",
    actions: ["Reduce operations to minimum water-use configuration", "Prepare shutdown procedures for highest water-intensive lines", "Submit water emergency plans to regulators", "Source emergency alternative water supplies"],
  },
  {
    id: 15,
    stakeholder: "industry",
    riskLevel: "critical",
    title: "Industrial Operations Suspension",
    description: "Suspend non-essential industrial operations to release water for public consumption.",
    priority: "urgent",
    actions: ["Suspend all non-critical manufacturing immediately", "Release all industrial water allocation to public supply", "Coordinate with government on phased restart conditions", "Activate emergency workforce contingency plans"],
  },
  {
    id: 16,
    stakeholder: "citizens",
    riskLevel: "safe",
    title: "Everyday Water Conservation",
    description: "Adopt simple household water saving habits to reduce daily consumption.",
    priority: "low",
    actions: ["Fix all household leaks", "Use water-efficient appliances and fixtures", "Collect greywater for garden irrigation", "Reduce shower time to under 5 minutes"],
  },
  {
    id: 17,
    stakeholder: "citizens",
    riskLevel: "watch",
    title: "Household Water Reduction Plan",
    description: "Reduce household water use by 20% through targeted behavioral changes.",
    priority: "medium",
    actions: ["Water gardens only in the early morning or evening", "Wash full loads of laundry only", "Stop washing vehicles with running water", "Report leaks and illegal water use to authorities"],
  },
  {
    id: 18,
    stakeholder: "citizens",
    riskLevel: "moderate",
    title: "Community Water Rationing",
    description: "Comply with rationing schedules and support community water conservation efforts.",
    priority: "high",
    actions: ["Follow official water rationing schedule strictly", "Store water in approved containers during supply windows", "Minimize all non-essential water use", "Participate in community water efficiency programs"],
  },
  {
    id: 19,
    stakeholder: "citizens",
    riskLevel: "high",
    title: "Emergency Household Water Plan",
    description: "Prepare for extended water shortage with household emergency reserves.",
    priority: "urgent",
    actions: ["Store minimum 3-day water emergency supply", "Know your nearest emergency water distribution point", "Use water purification tablets for all drinking water", "Limit bathing to sponge baths to preserve reserves"],
  },
  {
    id: 20,
    stakeholder: "citizens",
    riskLevel: "critical",
    title: "Water Survival Protocol",
    description: "Minimum water survival measures for critical shortage emergency.",
    priority: "urgent",
    actions: ["Collect water only from official distribution points", "Use absolute minimum water for survival only", "Share water with elderly and vulnerable neighbors", "Follow all government emergency water directives immediately"],
  },
];

router.get("/recommendations", async (req, res) => {
  try {
    const { stakeholder, riskLevel } = req.query;
    let results = RECOMMENDATIONS;
    if (stakeholder) results = results.filter((r) => r.stakeholder === stakeholder);
    if (riskLevel) results = results.filter((r) => r.riskLevel === riskLevel);
    res.json(results);
  } catch (err) {
    req.log.error({ err }, "recommendations error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
