package ahmprotocol

import "testing"

func TestParseAllowedRoutes(t *testing.T) {
	tests := []struct {
		input string
		name  string
		path  string
	}{
		{"ahmprotocol://home", "home", ""},
		{"AHMPROTOCOL://settings/privacy", "settings", "/privacy"},
		{"ahmprotocol://settings/security", "settings", "/security"},
		{"ahmprotocol://vault", "vault", ""},
		{"ahmprotocol://diagnostics", "diagnostics", ""},
		{"ahmprotocol://settings/", "settings", "/"},
	}
	for _, tt := range tests {
		t.Run(tt.input, func(t *testing.T) {
			got, err := Parse(tt.input)
			if err != nil {
				t.Fatalf("Parse(%q) error = %v", tt.input, err)
			}
			wantPath := tt.path
			if wantPath == "" { wantPath = "/" }
			if got.Name != tt.name || got.Path != wantPath {
				t.Fatalf("Parse(%q) = %#v, want name=%q path=%q", tt.input, got, tt.name, wantPath)
			}
		})
	}
}

func TestParseRejectsUnsafeOrNonCanonicalURIs(t *testing.T) {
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
		"ahmprotocol://settings%2fprivacy",
		"ahmprotocol://settings//privacy",
		"ahmprotocol://user@home",
		"ahmprotocol://home:8080",
		"ahmprotocol://home/?next=https://example.com",
		"ahmprotocol://home?",
		"ahmprotocol://home#fragment",
		"ahmprotocol:home",
		" ahmprotocol://home",
		"ahmprotocol://home ",
		"ahmprotocol://hοme", // Greek omicron is not ASCII.
		"ahmprotocol://home\\..\\etc",
	}
	for _, input := range tests {
		t.Run(input, func(t *testing.T) {
			if _, err := Parse(input); err == nil {
				t.Fatalf("Parse(%q) unexpectedly succeeded", input)
			}
		})
	}
}

func FuzzParseNeverPanics(f *testing.F) {
	for _, seed := range []string{
		"ahmprotocol://home",
		"ahmprotocol://settings/privacy",
		"ahmprotocol://settings/../",
		"ahmprotocol://home%00",
		"javascript:alert(1)",
	} {
		f.Add(seed)
	}
	f.Fuzz(func(t *testing.T, input string) {
		_, _ = Parse(input)
	})
}
