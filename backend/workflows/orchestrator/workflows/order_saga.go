package workflows

// OrderSaga models the Temporal.io order-level compensation saga:
// Reserve Slot (Redlock) -> Pending Hold (TigerBeetle) -> KDS -> VRP -> Post/Void.
type OrderSaga struct {
	OrderID        string
	TransferID     string
	HoldActive     bool
	Compensated    bool
}

func (s *OrderSaga) CompensateOnFailure() {
	if s.HoldActive {
		s.HoldActive = false
		s.Compensated = true
	}
}
