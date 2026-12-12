package main

import (
	"fmt"
	"github.com/nomnom/matching-engine/internal/h3index"
	"github.com/nomnom/matching-engine/internal/tier_calculator"
)

func main() {
	ok := h3index.AreCellsCompatible("893da10b4c7ffff", "893da10b4c3ffff")
	tier := tiercalculator.ComputeTier(5)
	fmt.Printf("Nom Nom H3 Matching Engine ready | compatible=%v | tier=%d (%.0f%% off)\n", ok, tier.Tier, tier.DiscountPct)
}
