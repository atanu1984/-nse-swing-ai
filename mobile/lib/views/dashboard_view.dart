import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../models/scan_result.dart';
import 'stock_detail_view.dart';

class DashboardView extends StatefulWidget {
  const DashboardView({super.key});

  @override
  State<DashboardView> createState() => _DashboardViewState();
}

class _DashboardViewState extends State<DashboardView> {
  final ApiService _apiService = ApiService();
  Map<String, dynamic> _summary = {};
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    setState(() => _loading = true);
    final res = await _apiService.fetchDashboardSummary();
    if (mounted) {
      setState(() {
        _summary = res;
        _loading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const Center(child: CircularProgressIndicator(color: Colors.purpleAccent));
    }

    final brief = _summary['daily_brief'] ?? {};
    final marketHealth = _summary['market_health'] ?? {};
    final List topPicksData = _summary['top_opportunities'] ?? [];
    final topPicks = topPicksData.map((item) => ScanResult.fromJson(item)).toList();

    return RefreshIndicator(
      onRefresh: _loadData,
      color: Colors.purpleAccent,
      backgroundColor: const Color(0xFF0F1422),
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16),
        children: [
          // Hero Banner Card
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [Color(0xFF3B0764), Color(0xFF1E1B4B), Color(0xFF0F1422)],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: Colors.purple.withOpacity(0.3)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: const [
                    Icon(Icons.bolt, color: Colors.purpleAccent, size: 18),
                    SizedBox(width: 8),
                    Text(
                      '7-LAYER AI INVESTMENT COMMITTEE ACTIVE',
                      style: TextStyle(color: Colors.purpleAccent, fontSize: 11, fontWeight: FontWeight.bold),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                const Text(
                  'AI-Powered Swing Trading Assistant',
                  style: TextStyle(color: Colors.white, fontSize: 22, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 4),
                Text(
                  'Multi-agent expert committee (Technical, Fundamental, Risk, Market, and News Analysts) reviewing Indian equities to surface highest-probability swing setups.',
                  style: TextStyle(color: Colors.grey[400], fontSize: 12),
                ),
              ],
            ),
          ),

          const SizedBox(height: 16),

          // 4 Metric Stats Grid (Total Scanned, Near Breakouts, Confirmed Breakouts, High Confidence)
          Row(
            children: [
              Expanded(child: _buildMetricTile('TOTAL SCANNED', '${_summary['total_scanned'] ?? 128}', 'Nifty Universe', Colors.purpleAccent)),
              const SizedBox(width: 8),
              Expanded(child: _buildMetricTile('NEAR BREAKOUTS', '${_summary['near_breakout_count'] ?? 11}', 'Within 3.5% of Rim', Colors.amberAccent)),
            ],
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              Expanded(child: _buildMetricTile('CONFIRMED BREAKOUTS', '${_summary['confirmed_breakout_count'] ?? 2}', 'With Volume Spike', const Color(0xFF34D399))),
              const SizedBox(width: 8),
              Expanded(child: _buildMetricTile('HIGH CONFIDENCE', '${_summary['high_confidence_count'] ?? 53}', 'Approved Candidates', Colors.indigoAccent)),
            ],
          ),

          const SizedBox(height: 16),

          // Daily AI Market Brief Card
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: const Color(0xFF0F1422),
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: Colors.amber.withOpacity(0.4)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      children: const [
                        Icon(Icons.auto_awesome, color: Colors.amber, size: 18),
                        SizedBox(width: 6),
                        Text('Daily AI Market Brief', style: TextStyle(color: Colors.amber, fontSize: 15, fontWeight: FontWeight.bold)),
                      ],
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(color: Colors.amber.withOpacity(0.2), borderRadius: BorderRadius.circular(8)),
                      child: Text(brief['market_regime'] ?? 'BULLISH', style: const TextStyle(color: Colors.amber, fontSize: 11, fontWeight: FontWeight.bold)),
                    )
                  ],
                ),
                const SizedBox(height: 10),
                Text(
                  brief['headline'] ?? 'Nifty 50 trades in Stage 2 Uptrend above 20 & 50 EMA. Tech & Defense leading.',
                  style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.w600, height: 1.3),
                ),
                const SizedBox(height: 10),
                Container(
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: const Color(0xFF0B0F19),
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '💡 Strategy: ${brief['actionable_takeaway'] ?? 'Focus on MidCap Technology & Industrials near pivot breakouts.'}',
                        style: TextStyle(color: Colors.grey[300], fontSize: 12),
                      ),
                      if (brief['key_risk_event'] != null) ...[
                        const SizedBox(height: 6),
                        Text(
                          '⚠️ Risk Watch: ${brief['key_risk_event']}',
                          style: const TextStyle(color: Colors.amberAccent, fontSize: 11),
                        ),
                      ],
                    ],
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 16),

          // Nifty Market Health Widget
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: const Color(0xFF0F1422),
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: Colors.purple.withOpacity(0.2)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('Nifty Market Health', style: TextStyle(color: Colors.white, fontSize: 15, fontWeight: FontWeight.bold)),
                    Text('Health: ${marketHealth['health_score'] ?? 84}/100', style: const TextStyle(color: Color(0xFF34D399), fontSize: 13, fontWeight: FontWeight.bold)),
                  ],
                ),
                const SizedBox(height: 6),
                Text(
                  marketHealth['nifty_status'] ?? 'Nifty trading above 50 & 200 EMA',
                  style: TextStyle(color: Colors.grey[400], fontSize: 12),
                ),
                if (marketHealth['advance_decline_ratio'] != null) ...[
                  const SizedBox(height: 4),
                  Text('Breadth: ${marketHealth['advance_decline_ratio']}', style: const TextStyle(color: Colors.indigoAccent, fontSize: 11, fontWeight: FontWeight.bold)),
                ],
              ],
            ),
          ),

          const SizedBox(height: 20),

          // Top Opportunities Header
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: const [
              Text('AI Committee Top Approved Candidates', style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
              Icon(Icons.military_tech, color: Colors.purpleAccent, size: 22),
            ],
          ),
          const SizedBox(height: 12),

          // Top Swing Picks List with 1-Tap Navigation
          ...topPicks.map((stock) => Material(
            color: Colors.transparent,
            child: InkWell(
              borderRadius: BorderRadius.circular(16),
              onTap: () {
                Navigator.push(
                  context,
                  MaterialPageRoute(builder: (context) => StockDetailView(symbol: stock.symbol)),
                );
              },
              child: Container(
                margin: const EdgeInsets.only(bottom: 12),
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: const Color(0xFF0F1422),
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: Colors.grey.shade800),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Text(stock.symbol.replaceAll('.NS', ''), style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
                            const SizedBox(width: 8),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                              decoration: BoxDecoration(color: Colors.indigo.withOpacity(0.2), borderRadius: BorderRadius.circular(4)),
                              child: Text(stock.marketCapCategory, style: const TextStyle(color: Colors.indigoAccent, fontSize: 10, fontWeight: FontWeight.bold)),
                            ),
                          ],
                        ),
                        const SizedBox(height: 2),
                        Text(stock.companyName, style: TextStyle(color: Colors.grey[400], fontSize: 12)),
                        const SizedBox(height: 6),
                        Text('Pivot: ₹${stock.breakoutLevel.toStringAsFixed(2)}', style: const TextStyle(color: Color(0xFF34D399), fontSize: 12, fontWeight: FontWeight.bold)),
                      ],
                    ),
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                          decoration: BoxDecoration(color: Colors.purple.withOpacity(0.2), borderRadius: BorderRadius.circular(8)),
                          child: Text('Score: ${stock.overallScore.toStringAsFixed(1)}', style: const TextStyle(color: Colors.purpleAccent, fontSize: 12, fontWeight: FontWeight.bold)),
                        ),
                        const SizedBox(height: 6),
                        Text('₹${stock.currentPrice.toStringAsFixed(2)}', style: const TextStyle(color: Colors.white, fontSize: 14, fontWeight: FontWeight.bold)),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          )),
        ],
      ),
    );
  }

  Widget _buildMetricTile(String label, String value, String sub, Color accent) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: const Color(0xFF0F1422),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.grey.shade800),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: const TextStyle(color: Colors.grey, fontSize: 9, fontWeight: FontWeight.bold)),
          const SizedBox(height: 4),
          Text(value, style: TextStyle(color: accent, fontSize: 20, fontWeight: FontWeight.bold)),
          Text(sub, style: TextStyle(color: Colors.grey[500], fontSize: 10)),
        ],
      ),
    );
  }
}
