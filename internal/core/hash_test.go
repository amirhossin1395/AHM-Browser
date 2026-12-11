// © 2026 AHM Browser
package core

import (
	"os"
	"path/filepath"
	"testing"
)

func TestSHA256FileAndExpectedDigest(t *testing.T) {
	path := filepath.Join(t.TempDir(), "sample.bin")
	if err := os.WriteFile(path, []byte("hello"), 0600); err != nil {
		t.Fatal(err)
	}
	const known = "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824"
	result, err := hashFile(map[string]any{"path": path, "expectedSha256": known})
	if err != nil {
		t.Fatal(err)
	}
	if result.SHA256 != known || result.Bytes != 5 || result.Matches == nil || !*result.Matches {
		t.Fatalf("unexpected hash result: %#v", result)
	}
	wrong, err := hashFile(map[string]any{"path": path, "expectedSha256": "0000000000000000000000000000000000000000000000000000000000000000"})
	if err != nil {
		t.Fatal(err)
	}
	if wrong.Matches == nil || *wrong.Matches {
		t.Fatalf("wrong expected digest should not match: %#v", wrong)
	}
}

func TestSHA256RejectsDirectoriesAndBadExpectedDigest(t *testing.T) {
	dir := t.TempDir()
	if _, err := hashFile(map[string]any{"path": dir}); err == nil {
		t.Fatal("directory must not be hashed")
	}
	path := filepath.Join(dir, "file")
	if err := os.WriteFile(path, []byte("x"), 0600); err != nil {
		t.Fatal(err)
	}
	if _, err := hashFile(map[string]any{"path": path, "expectedSha256": "not-a-hash"}); err == nil {
		t.Fatal("invalid expected hash must be rejected")
	}
}
