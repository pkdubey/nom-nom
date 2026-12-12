import 'package:flutter/material.dart';
import '../../core/theme/nomnom_theme.dart';
import '../tracking/tracking_screen.dart';

class CheckoutScreen extends StatelessWidget {
  final String dropMode;
  final double deliveryFee;
  const CheckoutScreen({super.key, required this.dropMode, required this.deliveryFee});

  @override
  Widget build(BuildContext context) {
    final total = 260.0 + deliveryFee;
    return Scaffold(
      appBar: AppBar(title: const Text('Individual Wave Checkout')),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(children: [
                  _row('Chicken Biryani × 1', '₹260.00'),
                  _row('Delivery ($dropMode)', '₹${deliveryFee.toStringAsFixed(2)}'),
                  const Divider(color: Colors.white12),
                  _row('Payable via UPI Intent', '₹${total.toStringAsFixed(2)}', bold: true),
                ]),
              ),
            ),
            const SizedBox(height: 12),
            const Text('TigerBeetle Two-Phase Hold: If Tier 2 unlocks before cutoff, 8% cashback credits automatically to your Nom Nom Wallet.', style: TextStyle(color: NomNomTheme.emerald, fontSize: 12.5)),
            const Spacer(),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () => Navigator.pushReplacement(context, MaterialPageRoute(builder: (_) => TrackingScreen(dropMode: dropMode))),
                child: Text('Pay ₹${total.toStringAsFixed(0)} via 1-Tap UPI'),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _row(String k, String v, {bool bold = false}) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 6),
        child: Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
          Text(k, style: TextStyle(fontWeight: bold ? FontWeight.w800 : FontWeight.w500)),
          Text(v, style: TextStyle(fontWeight: bold ? FontWeight.w800 : FontWeight.w600)),
        ]),
      );
}
