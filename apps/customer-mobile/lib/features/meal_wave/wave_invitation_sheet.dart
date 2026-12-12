import 'package:flutter/material.dart';
import '../../core/theme/nomnom_theme.dart';

class WaveInvitationSheet extends StatelessWidget {
  final String restaurantName;
  final int participantCount;
  final double estimatedSavingInr;
  final VoidCallback onJoinWave;
  final VoidCallback onJoinHubDrop;
  final VoidCallback onContinueSolo;

  const WaveInvitationSheet({
    super.key,
    required this.restaurantName,
    required this.participantCount,
    required this.estimatedSavingInr,
    required this.onJoinWave,
    required this.onJoinHubDrop,
    required this.onContinueSolo,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(22),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('$participantCount neighbours nearby are ordering', style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w800)),
          const SizedBox(height: 4),
          Text('$restaurantName • Est. Saving ₹${estimatedSavingInr.toStringAsFixed(0)}', style: const TextStyle(color: NomNomTheme.emerald, fontWeight: FontWeight.w600)),
          const SizedBox(height: 12),
          ClipRRect(
            borderRadius: BorderRadius.circular(999),
            child: const LinearProgressIndicator(value: 0.75, minHeight: 8, color: NomNomTheme.warmGold, backgroundColor: Colors.white12),
          ),
          const SizedBox(height: 6),
          const Text('Tier 2 (8% Kitchen Batch OFF) unlocks at 4 participants!', style: TextStyle(fontSize: 12, color: NomNomTheme.warmGold)),
          const SizedBox(height: 16),
          SizedBox(width: double.infinity, child: ElevatedButton(onPressed: onJoinWave, child: const Text('Join Meal Wave (₹20 Delivery)'))),
          const SizedBox(height: 8),
          SizedBox(
            width: double.infinity,
            child: OutlinedButton(
              style: OutlinedButton.styleFrom(foregroundColor: NomNomTheme.emerald, side: const BorderSide(color: NomNomTheme.emerald)),
              onPressed: onJoinHubDrop,
              child: const Text('Join via Gate Hub Drop (₹0 Delivery)'),
            ),
          ),
          Center(child: TextButton(onPressed: onContinueSolo, child: const Text('Continue Solo'))),
        ],
      ),
    );
  }
}
