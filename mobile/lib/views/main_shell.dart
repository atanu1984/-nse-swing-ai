import 'package:flutter/material.dart';
import 'dashboard_view.dart';
import 'scanner_view.dart';
import 'replay_view.dart';
import 'rejections_view.dart';
import 'portfolio_view.dart';
import '../services/api_service.dart';

class MainShell extends StatefulWidget {
  const MainShell({super.key});

  @override
  State<MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<MainShell> {
  int _currentIndex = 0;
  final ApiService _apiService = ApiService();

  final List<Widget> _views = const [
    DashboardView(),
    ScannerView(),
    ReplayView(),
    RejectionsView(),
    PortfolioView(),
  ];

  void _openServerSettingsDialog() {
    final TextEditingController ipController = TextEditingController(text: ApiService.serverIp);
    showDialog(
      context: context,
      builder: (context) {
        return AlertDialog(
          backgroundColor: const Color(0xFF0F1422),
          title: Row(
            children: const [
              Icon(Icons.dns, color: Colors.purpleAccent),
              SizedBox(width: 8),
              Text('Backend Server IP', style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
            ],
          ),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                'Enter your computer\'s Wi-Fi IP address so the mobile app connects directly to your live FastAPI backend:',
                style: TextStyle(color: Colors.grey[400], fontSize: 12),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: ipController,
                style: const TextStyle(color: Colors.white),
                decoration: InputDecoration(
                  labelText: 'Server IP / Hostname',
                  labelStyle: const TextStyle(color: Colors.purpleAccent),
                  filled: true,
                  fillColor: const Color(0xFF0B0F19),
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                ),
              ),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Cancel', style: TextStyle(color: Colors.grey)),
            ),
            ElevatedButton(
              style: ElevatedButton.styleFrom(backgroundColor: Colors.purple),
              onPressed: () {
                final newIp = ipController.text.trim();
                if (newIp.isNotEmpty) {
                  setState(() {
                    ApiService.serverIp = newIp;
                  });
                }
                Navigator.pop(context);
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(content: Text('Connected API Server IP set to: ${ApiService.serverIp}')),
                );
              },
              child: const Text('Save & Connect', style: TextStyle(color: Colors.white)),
            ),
          ],
        );
      },
    );
  }

  void _openAIChatBottomSheet() {
    final TextEditingController controller = TextEditingController();
    List<Map<String, String>> messages = [
      {'sender': 'ai', 'text': 'Hello! Ask me any questions about NSE swing setups, stock comparisons, or risk parameters!'}
    ];

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: const Color(0xFF0F1422),
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (context) {
        return StatefulBuilder(
          builder: (context, setModalState) {
            return Padding(
              padding: EdgeInsets.only(
                bottom: MediaQuery.of(context).viewInsets.bottom,
                left: 16,
                right: 16,
                top: 16,
              ),
              child: SizedBox(
                height: 450,
                child: Column(
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: const [
                        Text('AI Knowledge Assistant', style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
                        Icon(Icons.smart_toy, color: Colors.purpleAccent),
                      ],
                    ),
                    const Divider(color: Colors.grey),
                    Expanded(
                      child: ListView.builder(
                        itemCount: messages.length,
                        itemBuilder: (context, idx) {
                          final msg = messages[idx];
                          final isUser = msg['sender'] == 'user';
                          return Align(
                            alignment: isUser ? Alignment.centerRight : Alignment.centerLeft,
                            child: Container(
                              margin: const EdgeInsets.symmetric(vertical: 4),
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                color: isUser ? Colors.purple : const Color(0xFF0B0F19),
                                borderRadius: BorderRadius.circular(12),
                              ),
                              child: Text(msg['text'] ?? '', style: const TextStyle(color: Colors.white, fontSize: 12)),
                            ),
                          );
                        },
                      ),
                    ),
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 8),
                      child: Row(
                        children: [
                          Expanded(
                            child: TextField(
                              controller: controller,
                              style: const TextStyle(color: Colors.white, fontSize: 12),
                              decoration: InputDecoration(
                                hintText: 'Ask AI assistant...',
                                hintStyle: TextStyle(color: Colors.grey[500], fontSize: 12),
                                filled: true,
                                fillColor: const Color(0xFF0B0F19),
                                border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),
                              ),
                            ),
                          ),
                          const SizedBox(width: 8),
                          IconButton(
                            icon: const Icon(Icons.send, color: Colors.purpleAccent),
                            onPressed: () async {
                              final text = controller.text.trim();
                              if (text.isEmpty) return;
                              controller.clear();
                              setModalState(() {
                                messages.add({'sender': 'user', 'text': text});
                              });
                              final reply = await _apiService.sendAIChatMessage(text);
                              setModalState(() {
                                messages.add({'sender': 'ai', 'text': reply});
                              });
                            },
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0B0F19),
      appBar: AppBar(
        backgroundColor: const Color(0xFF0F1422),
        elevation: 0,
        title: Row(
          children: const [
            Icon(Icons.bolt, color: Colors.purpleAccent, size: 20),
            SizedBox(width: 8),
            Text('NSE Swing AI', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.settings_remote, color: Colors.indigoAccent),
            onPressed: _openServerSettingsDialog,
          ),
          IconButton(
            icon: const Icon(Icons.auto_awesome, color: Colors.amber),
            onPressed: _openAIChatBottomSheet,
          ),
        ],
      ),
      body: IndexedStack(
        index: _currentIndex,
        children: _views,
      ),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        onTap: (idx) => setState(() => _currentIndex = idx),
        backgroundColor: const Color(0xFF0F1422),
        selectedItemColor: Colors.purpleAccent,
        unselectedItemColor: Colors.grey,
        type: BottomNavigationBarType.fixed,
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.dashboard), label: 'Dashboard'),
          BottomNavigationBarItem(icon: Icon(Icons.tune), label: 'Scanner'),
          BottomNavigationBarItem(icon: Icon(Icons.history), label: 'Replay'),
          BottomNavigationBarItem(icon: Icon(Icons.gpp_bad), label: 'Rejections'),
          BottomNavigationBarItem(icon: Icon(Icons.work), label: 'Portfolio'),
        ],
      ),
    );
  }
}
