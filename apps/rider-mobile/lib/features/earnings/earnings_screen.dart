import 'package:flutter/material.dart';

class EarningsScreen extends StatelessWidget {
  const EarningsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Route Density Earnings')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: const [
          Card(
            child: ListTile(
              title: Text('Today\'s High-Density Payout', style: TextStyle(fontWeight: FontWeight.w700)),
              subtitle: Text('2 Corridor Waves • 1 Society Hub Drop (9 orders total)'),
              trailing: Text('₹685', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: Color(0xFF10B981))),
            ),
          ),
        ],
      ),
    );
  }
}
