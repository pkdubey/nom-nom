import 'package:flutter/material.dart';
import '../qr_scanner/hub_drop_pod.dart';

class NavigationScreen extends StatefulWidget {
  const NavigationScreen({super.key});

  @override
  State<NavigationScreen> createState() => _NavigationScreenState();
}

class _NavigationScreenState extends State<NavigationScreen> {
  String _status = 'EN_ROUTE_TO_SECTOR_78_GATE_HUB';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Valhalla Turn-by-Turn & Thermal SLA')),
      body: Padding(
        padding: const EdgeInsets.all(18),
        child: Column(
          children: [
            const Card(
              child: ListTile(
                leading: Icon(Icons.thermostat, color: Color(0xFF10B981), size: 32),
                title: Text('IoT Thermal Crate: 66.2°C'),
                subtitle: Text('Remaining Thermal SLA: 19 mins • Status: OPTIMAL'),
              ),
            ),
            const SizedBox(height: 12),
            Card(
              child: ListTile(
                leading: const Icon(Icons.qr_code_scanner, color: Color(0xFFFFB020), size: 32),
                title: const Text('Stop 1: Sector 78 Gate Hub (4 Orders)'),
                subtitle: Text('Current Status: $_status'),
              ),
            ),
            const Spacer(),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () {
                  final ok = HubDropLockerPod.verifyOtpOrQr(
                    qrSeal: 'QR_ord_1', lockerOtp: null, expectedQr: 'QR_ord_1',
                  );
                  if (ok) setState(() => _status = 'FULFILLED_QR_VERIFIED');
                },
                child: const Text('Scan QR Seal / Verify Locker OTP'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
