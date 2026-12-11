// © 2026 AHM Browser
package health

import "testing"

func TestCurrentReport(t *testing.T) {
	report := Current()
	if report.Application != "AHM Browser Services" {
		t.Fatalf("unexpected application name: %q", report.Application)
	}
	if report.Version == "" || report.OS == "" || report.Arch == "" || report.GoVersion == "" {
		t.Fatal("health report must include version and runtime platform information")
	}
	if report.Engine == "" {
		t.Fatal("engine status must be explicit")
	}
}
