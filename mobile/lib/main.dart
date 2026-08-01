import 'package:flutter/material.dart';
import 'views/main_shell.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const NSESwingAIApp());
}

class NSESwingAIApp extends StatelessWidget {
  const NSESwingAIApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'NSE Swing AI',
      debugShowCheckedModeBanner: false,
      theme: ThemeData.dark().copyWith(
        scaffoldBackgroundColor: const Color(0xFF0B0F19),
        colorScheme: const ColorScheme.dark(
          primary: Colors.purpleAccent,
          secondary: Colors.indigoAccent,
          surface: Color(0xFF0F1422),
        ),
      ),
      home: const MainShell(),
    );
  }
}
