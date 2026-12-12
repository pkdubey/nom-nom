import 'package:flutter/material.dart';
import '../../core/theme/nomnom_theme.dart';

class TrackingScreen extends StatelessWidget {
  final String dropMode;
  const TrackingScreen({super.key, required this.dropMode});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Live Wave & Thermal Tracking')),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            Card(
              child: ListTile(
                leading: const Icon(Icons.thermostat, color: NomNomTheme.emerald, size: 32),
                title: const Text('IoT Thermal Crate: 66.2°C (Optimal)'),
                subtitle: Text('Mode: $dropMode • ETA: 22 mins'),
              ),
            ),
            if (dropMode == 'HUB_DROP')
              const Card(
                child: ListTile(
                  leading: Icon(Icons.lock_open, color: NomNomTheme.warmGold, size: 32),
                  title: Text('Society Smart Locker OTP: 482910'),
                  subtitle: Text('Scan QR or enter OTP at Sector 78 Gate Hub'),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
