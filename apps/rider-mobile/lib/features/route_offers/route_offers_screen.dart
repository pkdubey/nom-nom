import 'package:flutter/material.dart';
import 'route_offer_model.dart';
import '../navigation/navigation_screen.dart';
import '../earnings/earnings_screen.dart';

class RouteOffersScreen extends StatelessWidget {
  const RouteOffersScreen({super.key});

  @override
  Widget build(BuildContext context) {
    const offer = RouteOffer(
      routeId: 'rt_sec78_01',
      mode: 'HYBRID_HUB_DROP',
      stopCount: 2,
      maxThermalDecayMin: 30,
      estimatedEarningsInr: 145.0,
    );

    return Scaffold(
      appBar: AppBar(
        title: const Text('Nom Nom Rider • Offline-First'),
        actions: [
          IconButton(
            icon: const Icon(Icons.account_balance_wallet_outlined),
            onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const EarningsScreen())),
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Card(
          child: Padding(
            padding: const EdgeInsets.all(18),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                  Text('Route ${offer.routeId}', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                  Chip(label: Text(offer.mode), backgroundColor: const Color(0x2210B981)),
                ]),
                const SizedBox(height: 8),
                Text('${offer.stopCount} Stops (1 Society Gate Hub + 1 Doorstep) • Thermal Cap: ${offer.maxThermalDecayMin}m'),
                const SizedBox(height: 8),
                Text('Estimated Payout: ₹${offer.estimatedEarningsInr.toStringAsFixed(0)}', style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: Color(0xFF10B981))),
                const SizedBox(height: 16),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const NavigationScreen())),
                    child: const Text('Accept Corridor / Hub-Drop Route →'),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
