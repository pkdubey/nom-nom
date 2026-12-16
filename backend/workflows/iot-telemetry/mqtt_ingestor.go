package main

import "fmt"

type ThermalReading struct {
	CrateID     string
	TempCelsius float64
	TamperSeal  string
}

func CheckThermalAlert(r ThermalReading, minCelsius float64) bool {
	return r.TempCelsius < minCelsius
}

func main() {
	alert := CheckThermalAlert(ThermalReading{CrateID: "CRATE-78", TempCelsius: 64.5, TamperSeal: "QR-991"}, 55.0)
	fmt.Printf("Nom Nom IoT Telemetry ready | thermalAlert=%v\n", alert)
}
