import 'package:flutter/material.dart';
import '../services/api_service.dart';

class PortfolioView extends StatefulWidget {
  const PortfolioView({super.key});

  @override
  State<PortfolioView> createState() => _PortfolioViewState();
}

class _PortfolioViewState extends State<PortfolioView> with SingleTickerProviderStateMixin {
  final ApiService _apiService = ApiService();
  Map<String, dynamic> _data = {};
  bool _loading = true;
  bool _processing = false;
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    _loadData();
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  Future<void> _loadData() async {
    setState(() => _loading = true);
    final res = await _apiService.fetchPaperTraderSummary();
    if (mounted) {
      setState(() {
        _data = res;
        _loading = false;
      });
    }
  }

  Future<void> _triggerExecute() async {
    setState(() => _processing = true);
    final res = await _apiService.triggerPaperTraderExecution();
    if (mounted) {
      setState(() {
        _data = res;
        _processing = false;
      });
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('⚡ Paper Trade evaluation executed successfully.')),
      );
    }
  }

  Future<void> _triggerReset() async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: const Color(0xFF0F1422),
        title: const Text('Reset Paper Account?', style: TextStyle(color: Colors.white)),
        content: const Text(
          'Reset paper trading account back to ₹5,00,000 initial capital? All active positions will be cleared.',
          style: TextStyle(color: Colors.grey),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Cancel')),
          TextButton(onPressed: () => Navigator.pop(ctx, true), child: const Text('Reset Account', style: TextStyle(color: Colors.redAccent))),
        ],
      ),
    );

    if (confirm == true) {
      setState(() => _processing = true);
      final res = await _apiService.resetPaperTraderAccount();
      if (mounted) {
        setState(() {
          _data = res;
          _processing = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const Center(child: CircularProgressIndicator(color: Colors.purpleAccent));
    }

    final double totalEquity = (_data['total_equity'] ?? 500000.0).toDouble();
    final double totalPnl = (_data['total_pnl'] ?? 0.0).toDouble();
    final double returnPct = (_data['total_return_pct'] ?? 0.0).toDouble();
    final double availableCash = (_data['available_cash'] ?? 500000.0).toDouble();
    final double winRate = (_data['win_rate_pct'] ?? 75.0).toDouble();

    final List activePositions = _data['active_positions'] ?? [];
    final List closedJournal = _data['closed_journal'] ?? [];
    final List notifications = _data['notifications'] ?? [];

    return RefreshIndicator(
      onRefresh: _loadData,
      color: Colors.purpleAccent,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // Header Card
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [Color(0xFF2E1065), Color(0xFF0F1422)],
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
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      children: const [
                        Icon(Icons.work_history, color: Colors.purpleAccent, size: 18),
                        SizedBox(width: 8),
                        Text('AI TRADE TRACKER', style: TextStyle(color: Colors.purpleAccent, fontSize: 11, fontWeight: FontWeight.bold, letterSpacing: 1.2)),
                      ],
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(
                        color: const Color(0xFF10B981).withOpacity(0.2),
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(color: const Color(0xFF10B981).withOpacity(0.4)),
                      ),
                      child: const Text('LIVE PAPER ENGINE', style: TextStyle(color: Color(0xFF34D399), fontSize: 9, fontWeight: FontWeight.bold)),
                    ),
                  ],
                ),
                const SizedBox(height: 14),
                Text(
                  '₹${totalEquity.toStringAsFixed(2)}',
                  style: const TextStyle(color: Colors.white, fontSize: 26, fontWeight: FontWeight.w900),
                ),
                const SizedBox(height: 4),
                Row(
                  children: [
                    Text(
                      '${totalPnl >= 0 ? '+' : ''}₹${totalPnl.toStringAsFixed(2)} (${returnPct >= 0 ? '+' : ''}${returnPct.toStringAsFixed(1)}%)',
                      style: TextStyle(
                        color: totalPnl >= 0 ? const Color(0xFF34D399) : Colors.redAccent,
                        fontSize: 14,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const Text(' Total Return', style: TextStyle(color: Colors.grey, fontSize: 12)),
                  ],
                ),
                const SizedBox(height: 16),

                // Metrics Row
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    _metricSub('Available Cash', '₹${(availableCash / 1000).toStringAsFixed(1)}k'),
                    _metricSub('Win Rate %', '${winRate.toStringAsFixed(1)}%'),
                    _metricSub('Active Trades', '${activePositions.length}'),
                    _metricSub('Closed Trades', '${closedJournal.length}'),
                  ],
                ),

                const SizedBox(height: 16),
                // Action Buttons Row
                Row(
                  children: [
                    Expanded(
                      child: ElevatedButton.icon(
                        onPressed: _processing ? null : _triggerExecute,
                        icon: _processing
                            ? const SizedBox(width: 14, height: 14, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                            : const Icon(Icons.play_arrow, size: 16),
                        label: const Text('Auto-Execute Check', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(0xFF10B981),
                          foregroundColor: Colors.white,
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                          padding: const EdgeInsets.symmetric(vertical: 10),
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    OutlinedButton.icon(
                      onPressed: _processing ? null : _triggerReset,
                      icon: const Icon(Icons.restart_alt, size: 16, color: Colors.redAccent),
                      label: const Text('Reset', style: TextStyle(fontSize: 12, color: Colors.redAccent, fontWeight: FontWeight.bold)),
                      style: OutlinedButton.styleFrom(
                        side: const BorderSide(color: Colors.redAccent),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),

          const SizedBox(height: 16),

          // Tabs
          TabBar(
            controller: _tabController,
            indicatorColor: Colors.purpleAccent,
            labelColor: Colors.purpleAccent,
            unselectedLabelColor: Colors.grey,
            labelStyle: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12),
            tabs: [
              Tab(text: 'Active (${activePositions.length})'),
              Tab(text: 'Closed (${closedJournal.length})'),
              Tab(text: 'Alerts (${notifications.length})'),
            ],
          ),

          const SizedBox(height: 12),

          SizedBox(
            height: 480,
            child: TabBarView(
              controller: _tabController,
              children: [
                // Active Positions Tab
                activePositions.isEmpty
                    ? const Center(child: Text('No active open paper trades.', style: TextStyle(color: Colors.grey)))
                    : ListView.builder(
                        itemCount: activePositions.length,
                        itemBuilder: (ctx, i) {
                          final pos = activePositions[i];
                          final double unrealized = (pos['unrealized_pnl'] ?? 0.0).toDouble();
                          final double unrealizedPct = (pos['unrealized_pnl_pct'] ?? 0.0).toDouble();

                          return Container(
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
                                    Text(
                                      pos['symbol']?.replaceAll('.NS', '') ?? '',
                                      style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
                                    ),
                                    Text(
                                      '${unrealized >= 0 ? '+' : ''}₹${unrealized.toStringAsFixed(2)} (${unrealizedPct >= 0 ? '+' : ''}${unrealizedPct.toStringAsFixed(1)}%)',
                                      style: TextStyle(
                                        color: unrealized >= 0 ? const Color(0xFF34D399) : Colors.redAccent,
                                        fontWeight: FontWeight.w900,
                                        fontSize: 13,
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 10),
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: [
                                    _subVal('Buy Price', '₹${pos['entry_price']}'),
                                    _subVal('Current Price', '₹${pos['current_price']}'),
                                    _subVal('Target 1', '₹${pos['target_1']}'),
                                    _subVal('Stop Loss', '₹${pos['stop_loss']}'),
                                  ],
                                ),
                                const SizedBox(height: 8),
                                Text(
                                  '💡 AI Thesis: ${pos['ai_reason'] ?? ''}',
                                  style: const TextStyle(color: Colors.purpleAccent, fontSize: 10),
                                ),
                              ],
                            ),
                          );
                        },
                      ),

                // Closed Journal Tab
                closedJournal.isEmpty
                    ? const Center(child: Text('No closed paper trade journal entries.', style: TextStyle(color: Colors.grey)))
                    : ListView.builder(
                        itemCount: closedJournal.length,
                        itemBuilder: (ctx, i) {
                          final trade = closedJournal[i];
                          final double realized = (trade['realized_pnl'] ?? 0.0).toDouble();
                          final double retPct = (trade['return_pct'] ?? 0.0).toDouble();

                          return Container(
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
                                    Text(
                                      trade['symbol']?.replaceAll('.NS', '') ?? '',
                                      style: const TextStyle(color: Colors.white, fontSize: 15, fontWeight: FontWeight.bold),
                                    ),
                                    const SizedBox(height: 2),
                                    Text(
                                      'Exit: ${trade['exit_date']} @ ₹${trade['exit_price']}',
                                      style: const TextStyle(color: Colors.grey, fontSize: 11),
                                    ),
                                  ],
                                ),
                                Column(
                                  crossAxisAlignment: CrossAxisAlignment.end,
                                  children: [
                                    Text(
                                      '${realized >= 0 ? '+' : ''}₹${realized.toStringAsFixed(2)}',
                                      style: TextStyle(
                                        color: realized >= 0 ? const Color(0xFF34D399) : Colors.redAccent,
                                        fontWeight: FontWeight.bold,
                                        fontSize: 14,
                                      ),
                                    ),
                                    Text(
                                      '${retPct >= 0 ? '+' : ''}${retPct.toStringAsFixed(1)}%',
                                      style: TextStyle(
                                        color: retPct >= 0 ? const Color(0xFF34D399) : Colors.redAccent,
                                        fontSize: 11,
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          );
                        },
                      ),

                // Notifications Feed Tab
                notifications.isEmpty
                    ? const Center(child: Text('No trade notifications yet.', style: TextStyle(color: Colors.grey)))
                    : ListView.builder(
                        itemCount: notifications.length,
                        itemBuilder: (ctx, i) {
                          final notif = notifications[i];
                          return Container(
                            margin: const EdgeInsets.only(bottom: 10),
                            padding: const EdgeInsets.all(12),
                            decoration: BoxDecoration(
                              color: const Color(0xFF0F1422),
                              borderRadius: BorderRadius.circular(12),
                              border: Border.all(color: Colors.grey.shade800),
                            ),
                            child: Row(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Icon(Icons.notifications_active, color: Colors.purpleAccent, size: 18),
                                const SizedBox(width: 10),
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text(notif['title'] ?? '', style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold)),
                                      const SizedBox(height: 2),
                                      Text(notif['message'] ?? '', style: const TextStyle(color: Colors.grey, fontSize: 11)),
                                    ],
                                  ),
                                ),
                              ],
                            ),
                          );
                        },
                      ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _metricSub(String label, String value) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: const TextStyle(color: Colors.grey, fontSize: 9, fontWeight: FontWeight.bold)),
        const SizedBox(height: 2),
        Text(value, style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.bold)),
      ],
    );
  }

  Widget _subVal(String label, String value) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: const TextStyle(color: Colors.grey, fontSize: 9)),
        Text(value, style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold)),
      ],
    );
  }
}
