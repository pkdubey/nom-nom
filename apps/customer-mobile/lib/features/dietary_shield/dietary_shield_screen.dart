import 'package:flutter/material.dart';
import '../../core/theme/nomnom_theme.dart';

enum FoodMode { veg, nonVeg, both }

class DietaryShieldScreen extends StatefulWidget {
  final void Function(FoodMode mode, bool pureVegOnly, bool jainOnly) onSaved;
  const DietaryShieldScreen({super.key, required this.onSaved});

  @override
  State<DietaryShieldScreen> createState() => _DietaryShieldScreenState();
}

class _DietaryShieldScreenState extends State<DietaryShieldScreen> {
  FoodMode _selected = FoodMode.both;
  bool _pureVegOnly = false;
  bool _jainOnly = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(
          gradient: RadialGradient(
            center: Alignment(-0.8, -0.8),
            radius: 1.4,
            colors: [Color(0x33FF4D00), NomNomTheme.espressoBg],
          ),
        ),
        child: SafeArea(
          child: Padding(
            padding: const EdgeInsets.all(22),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('NOM NOM', style: TextStyle(color: NomNomTheme.saffronCoral, fontWeight: FontWeight.w900, fontSize: 16, letterSpacing: 1.5)),
                const SizedBox(height: 12),
                const Text('What kind of food\nwould you like to see?', style: TextStyle(fontSize: 28, fontWeight: FontWeight.w800, height: 1.15)),
                const SizedBox(height: 8),
                const Text('Your Dietary Shield filters every dish & Meal Wave automatically.', style: TextStyle(color: Colors.white60)),
                const SizedBox(height: 24),
                _modeTile(FoodMode.veg, 'Vegetarian', 'Curated veg dishes & pure-veg outlets', Icons.eco, NomNomTheme.emerald),
                _modeTile(FoodMode.nonVeg, 'Non-Vegetarian', 'Biryani, grills & protein-rich bowls', Icons.local_fire_department, NomNomTheme.saffronCoral),
                _modeTile(FoodMode.both, 'Both (Veg & Non-Veg)', 'Full menu with clear dietary badges', Icons.restaurant_menu, NomNomTheme.warmGold),
                const SizedBox(height: 12),
                SwitchListTile(
                  value: _pureVegOnly,
                  activeColor: NomNomTheme.emerald,
                  title: const Text('100% Pure Veg Kitchen Shield'),
                  subtitle: const Text('Exclude kitchens that cook meat on premises'),
                  onChanged: (v) => setState(() => _pureVegOnly = v),
                ),
                SwitchListTile(
                  value: _jainOnly,
                  activeColor: NomNomTheme.warmGold,
                  title: const Text('Jain (No Onion / Garlic)'),
                  onChanged: (v) => setState(() => _jainOnly = v),
                ),
                const Spacer(),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: () => widget.onSaved(_selected, _pureVegOnly, _jainOnly),
                    child: const Text('Continue to Sector 78 Discovery →'),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _modeTile(FoodMode mode, String title, String sub, IconData icon, Color accent) {
    final active = _selected == mode;
    return GestureDetector(
      onTap: () => setState(() => _selected = mode),
      child: Container(
        margin: const EdgeInsets.only(bottom: 12),
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: active ? accent.withOpacity(0.14) : NomNomTheme.velvetCard,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: active ? accent : Colors.white12, width: active ? 1.8 : 1),
        ),
        child: Row(
          children: [
            CircleAvatar(backgroundColor: accent.withOpacity(0.2), child: Icon(icon, color: accent)),
            const SizedBox(width: 14),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(title, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
                Text(sub, style: const TextStyle(color: Colors.white60, fontSize: 12.5)),
              ]),
            ),
            if (active) Icon(Icons.check_circle, color: accent),
          ],
        ),
      ),
    );
  }
}
