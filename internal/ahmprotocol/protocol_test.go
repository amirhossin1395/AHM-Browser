package ahmprotocol

import "testing"

func TestParseAllowedRoutes(t *testing.T) {
	tests := []struct {
		input string
		name  string
		path  string
	}{
		{"ahmprotocol://home", "home", "/"},
		{"AHMPROTOCOL://settings/privacy", "settings", "/privacy"},
		{"ahmprotocol://settings/security", "settings", "/security"},
		{"ahmprotocol://vault", "vault", "/"},
		{"ahmprotocol://diagnostics", "diagnostics", "/"},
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
		"ahm://home",
		"ahmprotocol://unknown",
		"ahmprotocol://settings/unknown",
		"ahmprotocol://settings/../../etc",
		"ahmprotocol://settings/../",
		"ahmprotocol://settings/%2e%2e/",
		"ahmprotocol://user@home",
		"ahmprotocol://home:8080",
		"ahmprotocol://home/?next=https://example.com",
		"ahmprotocol://home#fragment",
		"ahmprotocol:home",
	}
	for _, input := range tests {
		t.Run(input, func(t *testing.T) {
			if _, err := Parse(input); err == nil {
				t.Fatalf("Parse(%q) unexpectedly succeeded", input)
			}
		})
	}
}
