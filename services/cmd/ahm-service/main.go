// © 2026 AHM Browser
package main

import (
	"encoding/json"
	"flag"
	"fmt"
	"os"

	"github.com/amirhossin1395/ahm-browser/services/internal/health"
)

func main() {
	jsonOutput := flag.Bool("json", false, "print a machine-readable health report")
	flag.Parse()

	report := health.Current()
	if *jsonOutput {
		encoder := json.NewEncoder(os.Stdout)
		encoder.SetIndent("", "  ")
		if err := encoder.Encode(report); err != nil {
			fmt.Fprintln(os.Stderr, "AHM service: cannot write report:", err)
			os.Exit(1)
		}
		return
	}

	fmt.Printf("%s %s\n", report.Application, report.Version)
	fmt.Printf("Platform: %s/%s\n", report.OS, report.Arch)
	fmt.Printf("Go runtime: %s\n", report.GoVersion)
	fmt.Printf("Engine: %s\n", report.Engine)
}
