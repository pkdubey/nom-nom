import 'package:flutter/material.dart';
import 'core/theme/nomnom_theme.dart';
import 'features/dietary_shield/dietary_shield_screen.dart';
import 'features/discovery/discovery_screen.dart';

void main() {
  runApp(const NomNomCustomerApp());
}

class NomNomCustomerApp extends StatefulWidget {
  const NomNomCustomerApp({super.key});

  @override
  State<NomNomCustomerApp> createState() => _NomNomCustomerAppState();
}

class _NomNomCustomerAppState extends State<NomNomCustomerApp> {
  FoodMode? _mode;
  bool _pureVegOnly = false;
  bool _jainOnly = false;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Nom Nom',
      debugShowCheckedModeBanner: false,
      theme: NomNomTheme.darkTheme(),
      home: _mode == null
          ? DietaryShieldScreen(
              onSaved: (mode, pureVeg, jain) => setState(() {
                _mode = mode;
                _pureVegOnly = pureVeg;
                _jainOnly = jain;
              }),
            )
          : DiscoveryScreen(
              foodMode: _mode!,
              pureVegOnly: _pureVegOnly,
              jainOnly: _jainOnly,
              onChangePreference: () => setState(() => _mode = null),
            ),
    );
  }
}
