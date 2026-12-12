import 'package:flutter/material.dart';

class NomNomTheme {
  static const Color saffronCoral = Color(0xFFFF4D00);
  static const Color warmGold = Color(0xFFFFB020);
  static const Color espressoBg = Color(0xFF0D0907);
  static const Color velvetCard = Color(0xFF1A120E);
  static const Color warmCream = Color(0xFFFFFBF7);
  static const Color emerald = Color(0xFF10B981);

  static ThemeData darkTheme() {
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      scaffoldBackgroundColor: espressoBg,
      colorScheme: const ColorScheme.dark(
        primary: saffronCoral,
        secondary: warmGold,
        tertiary: emerald,
        surface: velvetCard,
      ),
      cardTheme: CardThemeData(
        color: velvetCard,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(18),
          side: BorderSide(color: Colors.white.withOpacity(0.08)),
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: saffronCoral,
          foregroundColor: Colors.white,
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
          textStyle: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15),
        ),
      ),
    );
  }
}
