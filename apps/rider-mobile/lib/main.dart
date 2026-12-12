import 'package:flutter/material.dart';
import 'features/route_offers/route_offers_screen.dart';

void main() {
  runApp(const NomNomRiderApp());
}

class NomNomRiderApp extends StatelessWidget {
  const NomNomRiderApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Nom Nom Rider',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        brightness: Brightness.dark,
        scaffoldBackgroundColor: const Color(0xFF070B12),
        colorScheme: const ColorScheme.dark(
          primary: Color(0xFF10B981),
          secondary: Color(0xFFFFB020),
          surface: Color(0xFF111827),
        ),
      ),
      home: const RouteOffersScreen(),
    );
  }
}
