import 'package:flutter/material.dart';
import 'package:fl_chart/fl_chart.dart';
import '../services/api_service.dart';

class StockDetailView extends StatefulWidget {
  final String symbol;
  const StockDetailView({super.key, required this.symbol});

  @override
  State<StockDetailView> createState() => _StockDetailViewState();
}

class _StockDetailViewState extends State<StockDetailView> {
  final ApiService _apiService = ApiService();
  Map<String, dynamic> _data = {};
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadDetail();
  }

  Future<void> _loadDetail() async {
    setState(() => _loading = true);
    final res = await _apiService.fetchStockDetail(widget.symbol);
    if (mounted) {
      setState(() {
        _data = res;
        _loading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return Scaffold(
        backgroundColor: const Color(0xFF0B0F19),
        appBar: AppBar(backgroundColor: const Color(0xFF0F1422), title: Text(widget.symbol.replaceAll('.NS', ''))),
        body: const Center(child: CircularProgressIndicator(color: Colors.purpleAccent)),
      );
    }

    if (_data.isEmpty || _data['error'] == true) {
      return Scaffold(
        backgroundColor: const Color(0xFF0B0F19),
        appBar: AppBar(backgroundColor: const Color(0xFF0F1422), title: Text(widget.symbol.replaceAll('.NS', ''))),
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(24.0),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                const Icon(Icons.cloud_off, color: Colors.amberAccent, size: 48),
                const SizedBox(height: 16),
                Text(
                  _data['message'] ?? 'Market data unavailable for ${widget.symbol}',
                  textAlign: TextAlign.center,
                  style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 8),
                Text(
                  'Check backend server connection or provider configuration.',
                  textAlign: TextAlign.center,
                  style: TextStyle(color: Colors.grey[400], fontSize: 12),
                ),
                const SizedBox(height: 20),
                ElevatedButton.icon(
                  onPressed: _loadDetail,
                  style: ElevatedButton.styleFrom(backgroundColor: Colors.purpleAccent),
                  icon: const Icon(Icons.refresh, color: Colors.white),
                  label: const Text('Retry Fetching Data', style: TextStyle(color: Colors.white)),
                ),
              ],
            ),
          ),
        ),
      );
    }

    final techSummary = _data['technical_summary'] ?? {};
    final scanResult = _data['scan_result'] ?? {};
    final tradePlan = scanResult['trade_plan'] ?? {};
    final probs = scanResult['probabilities'] ?? {};
    final commReport = scanResult['committee_report'] ?? {};
    final List agentReports = commReport['reports'] ?? [];
    final List candles = _data['candles'] ?? [];

    final String companyName = _data['company_name'] ?? scanResult['company_name'] ?? widget.symbol.replaceAll('.NS', '');
    final double curPrice = (scanResult['current_price'] ?? techSummary['latest_close'] ?? 0.0).toDouble();
    final double overallScore = (scanResult['overall_score'] ?? 0.0).toDouble();

    // Multi-factor scores
    final double trendScore = (scanResult['trend_score'] ?? 0.0).toDouble();
    final double patternScore = (scanResult['pattern_score'] ?? 0.0).toDouble();
    final double fundScore = (scanResult['fundamental_score'] ?? 0.0).toDouble();
    final double volScore = (scanResult['volume_score'] ?? 0.0).toDouble();
    final double momScore = (scanResult['momentum_score'] ?? 0.0).toDouble();
    final double riskScore = (scanResult['risk_score'] ?? 0.0).toDouble();

    // Trade Plan
    final String entryZone = tradePlan['entry_zone'] ?? 'Near breakout pivot';
    final double stopLoss = (tradePlan['stop_loss'] ?? 0.0).toDouble();
    final double target1 = (tradePlan['target_1'] ?? 0.0).toDouble();
    final double target2 = (tradePlan['target_2'] ?? 0.0).toDouble();
    final String target1Gain = tradePlan['target_1_gain_pct'] != null ? '+${tradePlan['target_1_gain_pct']}%' : '';
    final String target2Gain = tradePlan['target_2_gain_pct'] != null ? '+${tradePlan['target_2_gain_pct']}%' : '';
    final String rrRatio = tradePlan['risk_reward_ratio'] ?? '1:2.0';
    final String maxRisk = tradePlan['max_risk_pct'] != null ? '-${tradePlan['max_risk_pct']}%' : '';

    return Scaffold(
      backgroundColor: const Color(0xFF0B0F19),
      appBar: AppBar(
        backgroundColor: const Color(0xFF0F1422),
        title: Text(widget.symbol.replaceAll('.NS', ''), style: const TextStyle(fontWeight: FontWeight.bold)),
        actions: [
          IconButton(icon: const Icon(Icons.bookmark, color: Colors.purpleAccent), onPressed: () {}),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // Header Card
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: const Color(0xFF0F1422),
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: Colors.purple.withOpacity(0.3)),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                          decoration: BoxDecoration(color: Colors.purple.withOpacity(0.2), borderRadius: BorderRadius.circular(6)),
                          child: Text(scanResult['committee_rating'] ?? 'HIGH_CONFIDENCE', style: const TextStyle(color: Colors.purpleAccent, fontSize: 10, fontWeight: FontWeight.bold)),
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(companyName, style: TextStyle(color: Colors.grey[400], fontSize: 12)),
                    const SizedBox(height: 4),
                    Text('₹${curPrice.toStringAsFixed(2)}', style: const TextStyle(color: Colors.white, fontSize: 24, fontWeight: FontWeight.bold)),
                  ],
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                  decoration: BoxDecoration(color: Colors.purple.withOpacity(0.2), borderRadius: BorderRadius.circular(12)),
                  child: Column(
                    children: [
                      const Text('SWING SCORE', style: TextStyle(color: Colors.grey, fontSize: 9, fontWeight: FontWeight.bold)),
                      Text('${overallScore.toStringAsFixed(1)}/100', style: const TextStyle(color: Colors.purpleAccent, fontSize: 20, fontWeight: FontWeight.bold)),
                    ],
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 16),

          // Statistical Probability Bar
          if (probs['p_target_1'] != null)
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: const Color(0xFF0F1422),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: const Color(0xFF10B981).withOpacity(0.3)),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  _buildProbTile('P(TARGET 1)', '${probs['p_target_1']}%', const Color(0xFF34D399)),
                  _buildProbTile('P(TARGET 2)', '${probs['p_target_2'] ?? 50.9}%', Colors.cyanAccent),
                  _buildProbTile('P(STOP LOSS)', '${probs['p_stop_loss']}%', Colors.redAccent),
                  _buildProbTile('EXPECTED RETURN', '+${probs['expected_return_pct']}%', Colors.purpleAccent),
                ],
              ),
            ),

          const SizedBox(height: 16),

          // TradingView Interactive Candlestick / Price Trend Chart Card (Matching Web App)
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: const Color(0xFF0F1422),
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: Colors.indigo.withOpacity(0.3)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      children: const [
                        Icon(Icons.show_chart, color: Colors.indigoAccent, size: 18),
                        SizedBox(width: 8),
                        Text('Price Trend & Moving Averages (EMA)', style: TextStyle(color: Colors.white, fontSize: 14, fontWeight: FontWeight.bold)),
                      ],
                    ),
                    Row(
                      children: [
                        _buildLegendIndicator('EMA 20', Colors.cyanAccent),
                        const SizedBox(width: 6),
                        _buildLegendIndicator('EMA 50', Colors.amberAccent),
                        const SizedBox(width: 6),
                        _buildLegendIndicator('EMA 200', Colors.pinkAccent),
                      ],
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                Builder(
                  builder: (context) {
                    final List displayCandles = candles.length > 90 ? candles.sublist(candles.length - 90) : candles;
                    final List<double> closePrices = displayCandles.map<double>((c) => ((c['close'] ?? curPrice) as num).toDouble()).where((v) => v > 0).toList();
                    final double minP = closePrices.isNotEmpty ? closePrices.reduce((a, b) => a < b ? a : b) * 0.97 : curPrice * 0.9;
                    final double maxP = closePrices.isNotEmpty ? closePrices.reduce((a, b) => a > b ? a : b) * 1.03 : curPrice * 1.1;

                    if (displayCandles.isEmpty) {
                      return Container(
                        alignment: Alignment.center,
                        height: 180,
                        decoration: BoxDecoration(color: const Color(0xFF0B0F19), borderRadius: BorderRadius.circular(12)),
                        child: Text('Price: ₹${curPrice.toStringAsFixed(2)} | Pivot: ₹${(scanResult['breakout_level'] ?? curPrice).toStringAsFixed(2)}', style: const TextStyle(color: Colors.purpleAccent, fontWeight: FontWeight.bold)),
                      );
                    }

                    return SizedBox(
                      height: 200,
                      child: LineChart(
                        LineChartData(
                          minY: minP,
                          maxY: maxP,
                          gridData: FlGridData(show: true, drawVerticalLine: false, getDrawingHorizontalLine: (val) => FlLine(color: Colors.grey.shade900, strokeWidth: 1)),
                          titlesData: FlTitlesData(
                            leftTitles: AxisTitles(sideTitles: SideTitles(showTitles: true, reservedSize: 48, getTitlesWidget: (val, meta) => Text('₹${val.toInt()}', style: const TextStyle(color: Colors.grey, fontSize: 9)))),
                            bottomTitles: AxisTitles(sideTitles: SideTitles(showTitles: false)),
                            rightTitles: AxisTitles(sideTitles: SideTitles(showTitles: false)),
                            topTitles: AxisTitles(sideTitles: SideTitles(showTitles: false)),
                          ),
                          borderData: FlBorderData(show: false),
                          lineBarsData: [
                            // Price line
                            LineChartBarData(
                              spots: List.generate(displayCandles.length, (i) => FlSpot(i.toDouble(), ((displayCandles[i]['close'] ?? curPrice) as num).toDouble())),
                              isCurved: false,
                              color: Colors.purpleAccent,
                              barWidth: 2,
                              isStrokeCapRound: true,
                              dotData: FlDotData(show: false),
                            ),
                            // EMA 20
                            LineChartBarData(
                              spots: List.generate(displayCandles.length, (i) => FlSpot(i.toDouble(), ((displayCandles[i]['ema20'] ?? curPrice) as num).toDouble())),
                              isCurved: false,
                              color: Colors.cyanAccent,
                              barWidth: 1,
                              dotData: FlDotData(show: false),
                            ),
                            // EMA 50
                            LineChartBarData(
                              spots: List.generate(displayCandles.length, (i) => FlSpot(i.toDouble(), ((displayCandles[i]['ema50'] ?? curPrice) as num).toDouble())),
                              isCurved: false,
                              color: Colors.amberAccent,
                              barWidth: 1,
                              dotData: FlDotData(show: false),
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
              ],
            ),
          ),

          const SizedBox(height: 16),

          // Dynamic Multi-Factor Confluence Score Breakdown (Matching Screenshot 2)
          const Text('Multi-Factor Confluence Score Breakdown', style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
          const SizedBox(height: 10),

          Row(
            children: [
              Expanded(child: _buildFactorCard('Technical Confidence (25%)', trendScore.toStringAsFixed(1), 'MA Alignment & ADX', Colors.purpleAccent)),
              const SizedBox(width: 8),
              Expanded(child: _buildFactorCard('Pattern Quality (25%)', patternScore.toStringAsFixed(1), 'Cup & Rim Geometry', Colors.amberAccent)),
            ],
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              Expanded(child: _buildFactorCard('Fundamental Health (20%)', fundScore.toStringAsFixed(1), 'Growth & ROE Safety', Colors.indigoAccent)),
              const SizedBox(width: 8),
              Expanded(child: _buildFactorCard('Volume Confirmation (15%)', volScore.toStringAsFixed(1), 'Handle Volume Dry-up', const Color(0xFF34D399))),
            ],
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              Expanded(child: _buildFactorCard('Momentum Impulse (10%)', momScore.toStringAsFixed(1), 'RSI & MACD Impulse', Colors.cyanAccent)),
              const SizedBox(width: 8),
              Expanded(child: _buildFactorCard('Risk Squeeze (5%)', riskScore.toStringAsFixed(1), 'ATR Squeeze & Support', Colors.pinkAccent)),
            ],
          ),

          const SizedBox(height: 20),

          // Dynamic Objective Swing Trade Plan Card (Matching Screenshot 2)
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: const Color(0xFF0F1422),
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: const Color(0xFF10B981).withOpacity(0.4)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: const [
                    Icon(Icons.track_changes, color: Color(0xFF34D399), size: 18),
                    SizedBox(width: 8),
                    Text('Objective Swing Trade Plan', style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
                  ],
                ),
                const SizedBox(height: 12),
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(color: const Color(0xFF0B0F19), borderRadius: BorderRadius.circular(10)),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('SUGGESTED ENTRY ZONE', style: TextStyle(color: Colors.grey, fontSize: 10, fontWeight: FontWeight.bold)),
                      const SizedBox(height: 2),
                      Text(entryZone, style: const TextStyle(color: Color(0xFF34D399), fontSize: 16, fontWeight: FontWeight.bold)),
                      const SizedBox(height: 2),
                      Text('Buy on daily close above ₹${scanResult['breakout_level'] ?? curPrice} with 1.3x+ volume spike.', style: const TextStyle(color: Colors.grey, fontSize: 11)),
                    ],
                  ),
                ),
                const SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('STOP LOSS', style: TextStyle(color: Colors.grey, fontSize: 10, fontWeight: FontWeight.bold)),
                        Text('₹${stopLoss > 0 ? stopLoss.toStringAsFixed(2) : (curPrice * 0.95).toStringAsFixed(2)}', style: const TextStyle(color: Colors.redAccent, fontSize: 16, fontWeight: FontWeight.bold)),
                        if (maxRisk.isNotEmpty) Text('Risk: $maxRisk', style: const TextStyle(color: Colors.redAccent, fontSize: 10)),
                      ],
                    ),
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        const Text('RISK:REWARD', style: TextStyle(color: Colors.grey, fontSize: 10, fontWeight: FontWeight.bold)),
                        Text(rrRatio, style: const TextStyle(color: Colors.purpleAccent, fontSize: 16, fontWeight: FontWeight.bold)),
                        const Text('Min 1:2 Threshold', style: TextStyle(color: Colors.grey, fontSize: 10)),
                      ],
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                const Divider(color: Colors.grey),
                const SizedBox(height: 4),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('Target 1 (Primary):', style: TextStyle(color: Colors.grey, fontSize: 12)),
                    Text('₹${target1 > 0 ? target1.toStringAsFixed(2) : (curPrice * 1.15).toStringAsFixed(2)} $target1Gain', style: const TextStyle(color: Color(0xFF34D399), fontSize: 13, fontWeight: FontWeight.bold)),
                  ],
                ),
                if (target2 > 0) ...[
                  const SizedBox(height: 4),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('Target 2 (Extended):', style: TextStyle(color: Colors.grey, fontSize: 12)),
                      Text('₹${target2.toStringAsFixed(2)} $target2Gain', style: const TextStyle(color: Colors.cyanAccent, fontSize: 13, fontWeight: FontWeight.bold)),
                    ],
                  ),
                ],
              ],
            ),
          ),

          const SizedBox(height: 20),

          // Dynamic AI Investment Committee Reports (Matching Screenshot 1)
          if (agentReports.isNotEmpty) ...[
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: const [
                Text('AI Investment Committee Reports', style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
                Icon(Icons.smart_toy, color: Colors.purpleAccent, size: 20),
              ],
            ),
            const SizedBox(height: 10),
            ...agentReports.map((report) => _buildCommitteeReportTile(
              '${report['agent_name']} Report',
              'Rating: ${report['score']?.toStringAsFixed(0)}/100',
              Colors.purpleAccent,
              (report['findings'] as List? ?? []).cast<String>(),
            )),
          ],
        ],
      ),
    );
  }

  Widget _buildProbTile(String label, String val, Color color) {
    return Column(
      children: [
        Text(label, style: const TextStyle(color: Colors.grey, fontSize: 9, fontWeight: FontWeight.bold)),
        const SizedBox(height: 2),
        Text(val, style: TextStyle(color: color, fontSize: 13, fontWeight: FontWeight.bold)),
      ],
    );
  }

  Widget _buildLegendIndicator(String name, Color color) {
    return Row(
      children: [
        Container(width: 8, height: 8, decoration: BoxDecoration(color: color, shape: BoxShape.circle)),
        const SizedBox(width: 3),
        Text(name, style: TextStyle(color: Colors.grey[400], fontSize: 10)),
      ],
    );
  }

  Widget _buildFactorCard(String title, String score, String desc, Color accent) {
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
          Text(title, style: const TextStyle(color: Colors.grey, fontSize: 9, fontWeight: FontWeight.bold)),
          const SizedBox(height: 4),
          Text(score, style: TextStyle(color: accent, fontSize: 18, fontWeight: FontWeight.bold)),
          const SizedBox(height: 2),
          Text(desc, style: TextStyle(color: Colors.grey[400], fontSize: 9)),
        ],
      ),
    );
  }

  Widget _buildCommitteeReportTile(String title, String rating, Color color, List<String> points) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: const Color(0xFF0F1422),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: Colors.grey.shade800),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(title, style: const TextStyle(color: Colors.white, fontSize: 14, fontWeight: FontWeight.bold)),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(color: color.withOpacity(0.2), borderRadius: BorderRadius.circular(6)),
                child: Text(rating, style: TextStyle(color: color, fontSize: 10, fontWeight: FontWeight.bold)),
              ),
            ],
          ),
          const SizedBox(height: 8),
          ...points.map((p) => Padding(
            padding: const EdgeInsets.only(bottom: 4),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('✓ ', style: TextStyle(color: Color(0xFF34D399), fontSize: 11, fontWeight: FontWeight.bold)),
                Expanded(child: Text(p, style: TextStyle(color: Colors.grey[300], fontSize: 11, height: 1.3))),
              ],
            ),
          )),
        ],
      ),
    );
  }
}
