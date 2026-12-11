// © 2026 AHM Browser
package core

import (
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"errors"
	"io"
	"os"
	"strings"
)

// FileHashResult reports the SHA-256 digest of a regular file. A digest proves
// byte-for-byte integrity only when compared with a trusted expected digest;
// it does not prove who published the file.
type FileHashResult struct {
	SHA256  string `json:"sha256"`
	Bytes   int64  `json:"bytes"`
	Matches *bool  `json:"matches,omitempty"`
}

func hashFile(params map[string]any) (FileHashResult, error) {
	var result FileHashResult
	path, ok := params["path"].(string)
	if !ok || strings.TrimSpace(path) == "" {
		return result, errors.New("file path is required")
	}

	var expected string
	if raw, exists := params["expectedSha256"]; exists {
		value, ok := raw.(string)
		if !ok {
			return result, errors.New("expectedSha256 must be a 64-character hexadecimal string")
		}
		expected = strings.ToLower(strings.TrimSpace(value))
		if len(expected) != sha256.Size*2 {
			return result, errors.New("expectedSha256 must be a 64-character hexadecimal string")
		}
		if _, err := hex.DecodeString(expected); err != nil {
			return result, errors.New("expectedSha256 must be a 64-character hexadecimal string")
		}
	}

	file, err := os.Open(path)
	if err != nil {
		return result, err
	}
	defer file.Close()

	info, err := file.Stat()
	if err != nil {
		return result, err
	}
	if !info.Mode().IsRegular() {
		return result, errors.New("only regular files can be hashed")
	}

	hash := sha256.New()
	size, err := io.Copy(hash, file)
	if err != nil {
		return result, err
	}
	result.SHA256 = hex.EncodeToString(hash.Sum(nil))
	result.Bytes = size
	if expected != "" {
		matched := subtle.ConstantTimeCompare([]byte(result.SHA256), []byte(expected)) == 1
		result.Matches = &matched
	}
	return result, nil
}
