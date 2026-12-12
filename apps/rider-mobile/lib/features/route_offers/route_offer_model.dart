class RouteOffer {
  final String routeId;
  final String mode; // CORRIDOR | HUB_DROP | MULTI_DROP
  final int stopCount;
  final int maxThermalDecayMin;
  final double estimatedEarningsInr;

  const RouteOffer({
    required this.routeId,
    required this.mode,
    required this.stopCount,
    required this.maxThermalDecayMin,
    required this.estimatedEarningsInr,
  });
}
