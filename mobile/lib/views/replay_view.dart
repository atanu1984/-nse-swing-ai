import 'package:flutter/material.dart';

class ReplayView extends StatefulWidget {
  const ReplayView({super.key});

  @override
  State<ReplayView> createState() => _ReplayViewState();
}

class _ReplayViewState extends State<ReplayView> {
  final List<Map<String, dynamic>> _replays = [
    {
      "symbol": "PERSISTENT",
      "company": "Persistent Systems Ltd",
      "status": "TARGET_HIT",
      "entry_price": 4120.0,
      "exit_price": 4865.0,
      "trade_return": "+18.08%",
      "holding_period": "36 Days",
      "target": 4850.0,
      "stop_loss": 3820.0,
      "lesson": "Perfect volume dry-up ratio (0.55) during handle formation led to an explosive 18% breakout expansion within 5 weeks."
    },
    {
      "symbol": "HAL",
      "company": "Hindustan Aeronautics Ltd",
      "status": "TARGET_HIT",
      "entry_price": 3850.0,
      "exit_price": 4480.0,
      "trade_return": "+16.84%",
      "holding_period": "40 Days",
      "target": 4450.0,
      "stop_loss": 3600.0,
      "lesson": "Backed by strong Q4 earnings growth (+24% YoY profit) and Stage 2 EMA alignment. Clean breakout above ₹3,850 rim."
    },
    {
      "symbol": "TRENT",
      "company": "Trent Ltd",
      "status": "STOP_LOSS_HIT",
      "entry_price": 5400.0,
      "exit_price": 5140.0,
      "trade_return": "-4.81%",
      "holding_period": "34 Days",
      "target": 6200.0,
      "stop_loss": 5150.0,
      "lesson": "Broad sector pullback triggered stop loss. Honoring the SL at ₹5,150 limited loss to -4.8%, protecting capital."
    }
  ];

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        // Header Banner
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: const Color(0xFF0F1422),
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: Colors.purple.withOpacity(0.3)),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: const [
                  Icon(Icons.history, color: Colors.purpleAccent, size: 18),
                  SizedBox(width: 8),
                  Text('EDUCATIONAL POST-TRADE LEARNING LIBRARY', style: TextStyle(color: Colors.purpleAccent, fontSize: 10, fontWeight: FontWeight.bold)),
                ],
              ),
              const SizedBox(height: 6),
              const Text('Market Replay & Pattern Performance', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
              const SizedBox(height: 4),
              Text(
                'Examine real historical swing trade setups after trade closure. Study what signals drove target achievement and how stop losses protected capital.',
                style: TextStyle(color: Colors.grey[400], fontSize: 12),
              ),
            ],
          ),
        ),

        const SizedBox(height: 16),

        ..._replays.map((trade) {
          final isTargetHit = trade['status'] == 'TARGET_HIT';
          return Container(
            margin: const EdgeInsets.only(bottom: 16),
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: const Color(0xFF0F1422),
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: isTargetHit ? const Color(0xFF10B981).withOpacity(0.4) : Colors.red.withOpacity(0.4)),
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
                        Text(trade['symbol'], style: const TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
                        Text(trade['company'], style: TextStyle(color: Colors.grey[400], fontSize: 11)),
                      ],
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: isTargetHit ? const Color(0xFF10B981).withOpacity(0.2) : Colors.red.withOpacity(0.2),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text(
                        isTargetHit ? '✓ TARGET HIT' : '✗ STOP LOSS HIT',
                        style: TextStyle(
                          color: isTargetHit ? const Color(0xFF34D399) : Colors.redAccent,
                          fontSize: 11,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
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
                        const Text('ENTRY PRICE', style: TextStyle(color: Colors.grey, fontSize: 9)),
                        Text('₹${trade['entry_price']}', style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold)),
                      ],
                    ),
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('EXIT PRICE', style: TextStyle(color: Colors.grey, fontSize: 9)),
                        Text('₹${trade['exit_price']}', style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold)),
                      ],
                    ),
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('RETURN', style: TextStyle(color: Colors.grey, fontSize: 9)),
                        Text(
                          trade['trade_return'],
                          style: TextStyle(
                            color: isTargetHit ? const Color(0xFF34D399) : Colors.redAccent,
                            fontSize: 13,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('HOLDING', style: TextStyle(color: Colors.grey, fontSize: 9)),
                        Text(trade['holding_period'], style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold)),
                      ],
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: const Color(0xFF0B0F19),
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('💡 Key Trade Lesson:', style: TextStyle(color: Colors.purpleAccent, fontSize: 11, fontWeight: FontWeight.bold)),
                      const SizedBox(height: 4),
                      Text(trade['lesson'], style: TextStyle(color: Colors.grey[300], fontSize: 11, height: 1.3)),
                    ],
                  ),
                ),
              ],
            ),
          );
        }),
      ],
    );
  }
}
