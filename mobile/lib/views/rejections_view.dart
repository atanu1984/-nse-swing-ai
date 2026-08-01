import 'package:flutter/material.dart';

class RejectionsView extends StatefulWidget {
  const RejectionsView({super.key});

  @override
  State<RejectionsView> createState() => _RejectionsViewState();
}

class _RejectionsViewState extends State<RejectionsView> {
  final List<Map<String, dynamic>> _rejections = [
    {
      "symbol": "KEC",
      "company": "KEC INTL. LIMITED",
      "score": 47.0,
      "primary_reason": "Right peak failed to recover close to rim (78.3%).",
      "notes": "Subdued growth rates (Rev +7.0%, Profit +-29.1%). Acceptable ROE of 10.5%."
    },
    {
      "symbol": "VOLTAS",
      "company": "VOLTAS LTD",
      "score": 50.8,
      "primary_reason": "Handle retraced too deeply (85.7% of cup).",
      "notes": "Subdued growth rates (Rev +-2.5%, Profit +-51.8%). Conservative balance sheet with low Debt/Equity ratio of 0.16."
    },
    {
      "symbol": "DRREDDY",
      "company": "DR. REDDY'S LABORATORIES",
      "score": 51.5,
      "primary_reason": "Right peak failed to recover close to rim (91.6%).",
      "notes": "Subdued growth rates (Rev +-5.6%, Profit +-68.7%). Conservative balance sheet with low Debt/Equity ratio of 0.19."
    },
    {
      "symbol": "ONGC",
      "company": "OIL AND NATURAL GAS CORP.",
      "score": 52.5,
      "primary_reason": "Right peak failed to recover close to rim (82.7%).",
      "notes": "Moderate growth profile: Revenue +1.9% YoY, Profit +47.6% YoY. Acceptable ROE of 12.7%."
    },
    {
      "symbol": "ROUTE",
      "company": "ROUTE MOBILE LIMITED",
      "score": 52.8,
      "primary_reason": "Cup depth 40.3% outside ideal range (8%-38%).",
      "notes": "Moderate growth profile: Revenue +9.8% YoY, Profit +17.6% YoY. High Return on Equity (ROE 15.0%), indicating strong capital efficiency."
    },
    {
      "symbol": "HAPPSTMNDS",
      "company": "HAPPIEST MINDS TECHNO LTD",
      "score": 53.2,
      "primary_reason": "Handle retraced too deeply (52.5% of cup).",
      "notes": "Strong top & bottom-line growth: Revenue +14.3% YoY, Net Profit +18.2% YoY. Acceptable ROE of 13.3%."
    },
    {
      "symbol": "GRASIM",
      "company": "GRASIM INDUSTRIES LTD",
      "score": 54.0,
      "primary_reason": "Cup depth 4.0% outside ideal range (8%-38%).",
      "notes": "Moderate growth profile: Revenue +10.5% YoY, Profit +93.8% YoY. Elevated Debt/Equity ratio of 1.35; leverage requires monitoring."
    }
  ];

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        // Header
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: const Color(0xFF0F1422),
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: Colors.red.withOpacity(0.3)),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: const [
                  Icon(Icons.gpp_bad, color: Colors.redAccent, size: 18),
                  SizedBox(width: 8),
                  Text('TRANSPARENCY IN ACTION', style: TextStyle(color: Colors.redAccent, fontSize: 10, fontWeight: FontWeight.bold)),
                ],
              ),
              const SizedBox(height: 6),
              const Text('Explain Rejections & Disqualifications', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
              const SizedBox(height: 4),
              Text(
                'Review why specific non-qualifying stocks failed the 7-layer validation engine to avoid weak swing setups.',
                style: TextStyle(color: Colors.grey[400], fontSize: 12),
              ),
            ],
          ),
        ),

        const SizedBox(height: 16),

        ..._rejections.map((item) => Container(
          margin: const EdgeInsets.only(bottom: 12),
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: const Color(0xFF0F1422),
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: Colors.grey.shade800),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(item['symbol'], style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
                      Text(item['company'], style: TextStyle(color: Colors.grey[400], fontSize: 11)),
                    ],
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(color: Colors.red.withOpacity(0.2), borderRadius: BorderRadius.circular(8)),
                    child: Text('Score: ${item['score']}', style: const TextStyle(color: Colors.redAccent, fontSize: 11, fontWeight: FontWeight.bold)),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: const Color(0xFF1E1114),
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: Colors.red.withOpacity(0.2)),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('🚫 Primary Disqualification Reason:', style: TextStyle(color: Colors.redAccent, fontSize: 11, fontWeight: FontWeight.bold)),
                    const SizedBox(height: 2),
                    Text(item['primary_reason'], style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w600)),
                  ],
                ),
              ),
              const SizedBox(height: 8),
              Text(item['notes'], style: TextStyle(color: Colors.grey[400], fontSize: 11)),
            ],
          ),
        )),
      ],
    );
  }
}
