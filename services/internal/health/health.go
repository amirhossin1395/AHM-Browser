// © 2026 AHM Browser
package health

import "runtime"

const Version = "1.0.0"

type Report struct {
	Application string `json:"application"`
	Version     string `json:"version"`
	GoVersion   string `json:"go_version"`
	OS          string `json:"os"`
	Arch        string `json:"architecture"`
	Engine      string `json:"engine_status"`
}

func Current() Report {
	return Report{
		Application: "AHM Browser Services",
		Version:     Version,
		GoVersion:   runtime.Version(),
		OS:          runtime.GOOS,
		Arch:        runtime.GOARCH,
		Engine:      "Chromium integration is not connected in this build",
	}
}
