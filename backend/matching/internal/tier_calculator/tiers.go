package tiercalculator

type TierResult struct {
	Tier        int
	DiscountPct float64
}

// ComputeTier implements Nom Nom's Dynamic Reverse-Auction Wave Tiers.
func ComputeTier(participants int) TierResult {
	switch {
	case participants >= 7:
		return TierResult{Tier: 3, DiscountPct: 12.0}
	case participants >= 4:
		return TierResult{Tier: 2, DiscountPct: 8.0}
	default:
		return TierResult{Tier: 1, DiscountPct: 0.0}
	}
}
