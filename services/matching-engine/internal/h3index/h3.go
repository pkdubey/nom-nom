package h3index

// Res9EdgeMeters ~174m micro-locality cell; Res8EdgeMeters ~461m corridor cell.
const (
	Res9EdgeMeters = 174
	Res8EdgeMeters = 461
)

// AreCellsCompatible checks if drop H3 Res-9 cells match or share a Res-8 corridor.
func AreCellsCompatible(cellA, cellB string) bool {
	if cellA == cellB {
		return true
	}
	return len(cellA) >= 7 && len(cellB) >= 7 && cellA[:7] == cellB[:7]
}
