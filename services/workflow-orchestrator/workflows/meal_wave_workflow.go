package workflows

import "time"

type WaveState string

const (
	StateProposed  WaveState = "Proposed"
	StateOpen      WaveState = "Open"
	StateClosing   WaveState = "Closing"
	StateConfirmed WaveState = "Confirmed"
	StateCancelled WaveState = "Cancelled"
)

// MealWaveWorkflow models the Temporal.io durable saga for a Meal Wave.
// In production this uses go.temporal.io/sdk/workflow for deterministic timers & signals.
type MealWaveWorkflow struct {
	WaveID       string
	CutoffAt     time.Time
	Participants int
	State        WaveState
}

func (w *MealWaveWorkflow) EvaluateClosure(minParticipants int) WaveState {
	w.State = StateClosing
	if w.Participants >= minParticipants {
		w.State = StateConfirmed
		return w.State
	}
	w.State = StateCancelled
	return w.State
}
