package ahmprotocol

import "testing"

func TestParseAllowedRoutes(t *testing.T) {
	tests := []struct {
		input string
		name  string
		path  string
	}{
		{"ahm://home", "home", "/"},
		{"AHM://settings/privacy", "settings", "/privacy"},
		{"ahm://settings/security", "settings", "/security"},
		{"ahm://vault", "vault", "/"},
		{"ahm://diagnostics", "diagnostics", "/"},
	}
	for _, tt := range tests {
		t.Run(tt.input, func(t *testing.T) {
			got, err := Parse(tt.input)
			if err != nil {
				t.Fatalf("Parse(%q) error = %v", tt.input, err)
			}
			if got.Name != tt.name || got.Path != tt.path {
				t.Fatalf("Parse(%q) = %#v, want name=%q path=%q", tt.input, got, tt.name, tt.path)
			}
		})
	}
}

func TestParseRejectsUnsafeOrUnknownURIs(t *testing.T) {
	tests := []string{
		"https://example.com",
		"file:///etc/passwd",
		"javascript:alert(1)",
		"ahm://unknown",
		"ahm://settings/unknown",
		"ahm://settings/../../etc",
		"ahm://settings/../",
		"ahm://settings/%2e%2e/",
		"ahm://user@home",
		"ahm://home:8080",
		"ahm://home/?next=https://example.com",
		"ahm://home#fragment",
		"ahm:home",
	}
	for _, input := range tests {
		t.Run(input, func(t *testing.T) {
			if _, err := Parse(input); err == nil {
				t.Fatalf("Parse(%q) unexpectedly succeeded", input)
			}
		})
	}
}
