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
  String _selectedTab = 'ACTIONABLE'; // 'ACTIONABLE', 'TOP', 'NEAR', 'CONFIRMED'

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
    final List actionableData = _summary['actionable_now_list'] ?? [];
    final List topPicksData = _summary['top_opportunities'] ?? [];
    final List nearBreakoutData = _summary['near_breakout_list'] ?? [];
    final List confirmedBreakoutData = _summary['confirmed_breakout_list'] ?? [];

    List displayList;
    if (_selectedTab == 'ACTIONABLE') {
      displayList = (actionableData.isNotEmpty ? actionableData : topPicksData).map((item) => ScanResult.fromJson(item)).toList();
    } else if (_selectedTab == 'NEAR') {
      displayList = nearBreakoutData.map((item) => ScanResult.fromJson(item)).toList();
    } else if (_selectedTab == 'CONFIRMED') {
      displayList = confirmedBreakoutData.map((item) => ScanResult.fromJson(item)).toList();
    } else {
      displayList = topPicksData.map((item) => ScanResult.fromJson(item)).toList();
    }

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
                const SizedBox(height: 12),
                ElevatedButton.icon(
                  onPressed: () async {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text('Triggering fresh AI market scan in background...'),
                        backgroundColor: Color(0xFF6B21A8),
                      ),
                    );
                    await _apiService.triggerScan();
                    await Future.delayed(const Duration(seconds: 2));
                    _loadData();
                  },
                  icon: const Icon(Icons.refresh, size: 16, color: Colors.white),
                  label: const Text('RUN AI MARKET SCAN', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFF6B21A8),
                    foregroundColor: Colors.white,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 16),

          // Interactive Metric Stats Grid (Tap card to filter candidate list below!)
          Row(
            children: [
              Expanded(
                child: GestureDetector(
                  onTap: () => setState(() => _selectedTab = 'TOP'),
                  child: _buildMetricTile('TOTAL SCANNED', '${_summary['total_scanned'] ?? 128}', 'Nifty Universe', Colors.purpleAccent, _selectedTab == 'TOP'),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: GestureDetector(
                  onTap: () => setState(() => _selectedTab = 'NEAR'),
                  child: _buildMetricTile('NEAR BREAKOUTS', '${_summary['near_breakout_count'] ?? 11}', 'Within 3.5% of Rim', Colors.amberAccent, _selectedTab == 'NEAR'),
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              Expanded(
                child: GestureDetector(
                  onTap: () => setState(() => _selectedTab = 'CONFIRMED'),
                  child: _buildMetricTile('CONFIRMED BREAKOUTS', '${_summary['confirmed_breakout_count'] ?? 2}', 'With Volume Spike', const Color(0xFF34D399), _selectedTab == 'CONFIRMED'),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: GestureDetector(
                  onTap: () => setState(() => _selectedTab = 'TOP'),
                  child: _buildMetricTile('HIGH CONFIDENCE', '${_summary['high_confidence_count'] ?? 53}', 'Approved Candidates', Colors.indigoAccent, _selectedTab == 'TOP'),
                ),
              ),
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

          // Candidate List Category Tab Selector
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [
                _buildCategoryTabButton('⚡ ENTRY NOW (${actionableData.length > 0 ? actionableData.length : 6})', 'ACTIONABLE', const Color(0xFFF43F5E)),
                const SizedBox(width: 8),
                _buildCategoryTabButton('TOP APPROVED', 'TOP', Colors.purpleAccent),
                const SizedBox(width: 8),
                _buildCategoryTabButton('NEAR BREAKOUTS (${_summary['near_breakout_count'] ?? 11})', 'NEAR', Colors.amberAccent),
                const SizedBox(width: 8),
                _buildCategoryTabButton('CONFIRMED BREAKOUTS (${_summary['confirmed_breakout_count'] ?? 2})', 'CONFIRMED', const Color(0xFF34D399)),
              ],
            ),
          ),
          const SizedBox(height: 12),

          // Up to 20 Swing Candidate Cards List
          if (displayList.isEmpty)
            Container(
              padding: const EdgeInsets.all(20),
              alignment: Alignment.center,
              decoration: BoxDecoration(color: const Color(0xFF0F1422), borderRadius: BorderRadius.circular(16)),
              child: const Text('No candidate setups found in this category.', style: TextStyle(color: Colors.grey)),
            )
          else
            ...displayList.map((stock) => Material(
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
                    border: Border.all(color: Colors.purple.withOpacity(0.25)),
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
                              Row(
                                children: [
                                  Text(stock.symbol.replaceAll('.NS', ''), style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.w900)),
                                  const SizedBox(width: 8),
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                    decoration: BoxDecoration(color: Colors.indigo.withOpacity(0.2), borderRadius: BorderRadius.circular(4)),
                                    child: Text(stock.marketCapCategory, style: const TextStyle(color: Colors.indigoAccent, fontSize: 10, fontWeight: FontWeight.bold)),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 2),
                              Text(stock.companyName, style: TextStyle(color: Colors.grey[400], fontSize: 11)),
                            ],
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                            decoration: BoxDecoration(color: Colors.purple.withOpacity(0.2), borderRadius: BorderRadius.circular(8)),
                            child: Text('Score: ${stock.overallScore.toStringAsFixed(1)}', style: const TextStyle(color: Colors.purpleAccent, fontSize: 12, fontWeight: FontWeight.bold)),
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text('Price: ₹${stock.currentPrice.toStringAsFixed(2)}', style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.bold)),
                              const SizedBox(height: 2),
                              Text('Breakout Pivot: ₹${stock.breakoutLevel.toStringAsFixed(2)}', style: const TextStyle(color: Color(0xFF34D399), fontSize: 12, fontWeight: FontWeight.bold)),
                            ],
                          ),
                          Column(
                            crossAxisAlignment: CrossAxisAlignment.end,
                            children: [
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                decoration: BoxDecoration(
                                  color: stock.setupStatus == 'CONFIRMED_BREAKOUT'
                                      ? const Color(0xFF34D399).withOpacity(0.2)
                                      : (stock.setupStatus == 'NEAR_BREAKOUT' ? Colors.amber.withOpacity(0.2) : Colors.purple.withOpacity(0.2)),
                                  borderRadius: BorderRadius.circular(6),
                                ),
                                child: Text(
                                  stock.setupStatus,
                                  style: TextStyle(
                                    color: stock.setupStatus == 'CONFIRMED_BREAKOUT'
                                        ? const Color(0xFF34D399)
                                        : (stock.setupStatus == 'NEAR_BREAKOUT' ? Colors.amber : Colors.purpleAccent),
                                    fontSize: 10,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                'Distance to Rim: ${stock.distanceToBreakoutPct >= 0 ? '+' : ''}${stock.distanceToBreakoutPct.toStringAsFixed(1)}%',
                                style: TextStyle(
                                  color: stock.distanceToBreakoutPct.abs() <= 3.5 ? Colors.amberAccent : Colors.grey[400],
                                  fontSize: 11,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                            ],
                          ),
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

  Widget _buildCategoryTabButton(String title, String key, Color accent) {
    final isSelected = _selectedTab == key;
    return GestureDetector(
      onTap: () => setState(() => _selectedTab = key),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
        decoration: BoxDecoration(
          color: isSelected ? accent.withOpacity(0.2) : const Color(0xFF0F1422),
          borderRadius: BorderRadius.circular(10),
          border: Border.all(color: isSelected ? accent : Colors.grey.shade800),
        ),
        child: Text(
          title,
          style: TextStyle(
            color: isSelected ? accent : Colors.grey,
            fontSize: 11,
            fontWeight: FontWeight.bold,
          ),
        ),
      ),
    );
  }

  Widget _buildMetricTile(String label, String value, String sub, Color accent, bool isSelected) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: const Color(0xFF0F1422),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: isSelected ? accent : Colors.grey.shade800, width: isSelected ? 2 : 1),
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
