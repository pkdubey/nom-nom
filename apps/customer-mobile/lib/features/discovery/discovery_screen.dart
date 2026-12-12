import 'package:flutter/material.dart';
import '../../core/theme/nomnom_theme.dart';
import '../dietary_shield/dietary_shield_screen.dart';
import '../meal_wave/wave_invitation_sheet.dart';
import '../checkout/checkout_screen.dart';

class DiscoveryScreen extends StatelessWidget {
  final FoodMode foodMode;
  final bool pureVegOnly;
  final bool jainOnly;
  final VoidCallback onChangePreference;

  const DiscoveryScreen({
    super.key,
    required this.foodMode,
    required this.pureVegOnly,
    required this.jainOnly,
    required this.onChangePreference,
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        title: const Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text('Sector 78, Noida', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
          Text('H3 Cell: 893da10b4c7ffff • Live Waves', style: TextStyle(fontSize: 11, color: NomNomTheme.emerald)),
        ]),
        actions: [
          TextButton.icon(
            onPressed: onChangePreference,
            icon: const Icon(Icons.shield_outlined, size: 16),
            label: Text(foodMode.name.toUpperCase()),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          TextField(
            decoration: InputDecoration(
              hintText: 'Search dish or ask Nom Nom AI ("Under ₹270")...',
              prefixIcon: const Icon(Icons.search, color: NomNomTheme.saffronCoral),
              suffixIcon: const Icon(Icons.mic, color: NomNomTheme.warmGold),
              filled: true,
              fillColor: NomNomTheme.velvetCard,
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: BorderSide.none),
            ),
          ),
          const SizedBox(height: 18),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                  const Text('Paradise Biryani House • 4.4 ★', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(color: NomNomTheme.saffronCoral.withOpacity(0.18), borderRadius: BorderRadius.circular(999)),
                    child: const Text('4 Neighbours Active', style: TextStyle(color: NomNomTheme.saffronCoral, fontSize: 11, fontWeight: FontWeight.w700)),
                  ),
                ]),
                const SizedBox(height: 6),
                const Text('Chicken Biryani • ₹260 • Thermal Cap: 30m', style: TextStyle(color: Colors.white70)),
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: () {
                      showModalBottomSheet(
                        context: context,
                        backgroundColor: NomNomTheme.velvetCard,
                        shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
                        builder: (_) => WaveInvitationSheet(
                          restaurantName: 'Paradise Biryani House',
                          participantCount: 4,
                          estimatedSavingInr: 25,
                          onJoinWave: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const CheckoutScreen(dropMode: 'DOORSTEP', deliveryFee: 20))),
                          onJoinHubDrop: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const CheckoutScreen(dropMode: 'HUB_DROP', deliveryFee: 0))),
                          onContinueSolo: () => Navigator.pop(context),
                        ),
                      );
                    },
                    child: const Text('View Meal Wave (Save ₹25 + 8% Tier 2)'),
                  ),
                ),
              ]),
            ),
          ),
        ],
      ),
    );
  }
}
