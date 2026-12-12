package main

import "fmt"

type LockerUnlockRequest struct {
	LockerHubID string
	OrderID     string
	OTP         string
	ValidOTP    string
}

func UnlockSocietyLocker(req LockerUnlockRequest) (bool, string) {
	if req.OTP == req.ValidOTP && req.OTP != "" {
		return true, fmt.Sprintf("HATCH_OPENED:%s:%s", req.LockerHubID, req.OrderID)
	}
	return false, "INVALID_LOCKER_OTP"
}
