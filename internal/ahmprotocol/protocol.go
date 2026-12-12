// Package ahmprotocol parses AHM's local-only internal navigation scheme.
package ahmprotocol

import (
	"fmt"
	"net/url"
	"path"
	"strings"
)

// Route is a browser-owned page. It never represents an arbitrary file or network URL.
type Route struct {
	Name string
	Path string
}

// routes is an explicit allowlist. Additions must be reviewed as browser UI surfaces.
var routes = map[string]map[string]bool{
	"home":        {"/": true},
	"search":      {"/": true},
	"settings":    {"/": true, "/general": true, "/privacy": true, "/security": true, "/appearance": true},
	"history":     {"/": true},
	"downloads":   {"/": true},
	"bookmarks":   {"/": true},
	"extensions":  {"/": true},
	"passwords":   {"/": true},
	"vault":       {"/": true},
	"shield":      {"/": true},
	"linkguard":   {"/": true},
	"diagnostics": {"/": true},
	"about":       {"/": true},
}

// Parse accepts only allowlisted ahmprotocol:// pages. It rejects credentials,
// ports, query strings, fragments, traversal, and all non-AHM schemes.
func Parse(raw string) (Route, error) {
	u, err := url.Parse(strings.TrimSpace(raw))
	if err != nil {
		return Route{}, fmt.Errorf("invalid AHM URI: %w", err)
	}
	if !strings.EqualFold(u.Scheme, "ahmprotocol") || u.Opaque != "" {
		return Route{}, fmt.Errorf("unsupported URI scheme")
	}
	if u.User != nil || u.Port() != "" || u.RawQuery != "" || u.Fragment != "" {
		return Route{}, fmt.Errorf("userinfo, ports, queries, and fragments are not allowed")
	}

	name := strings.ToLower(u.Hostname())
	if name == "" || strings.Contains(name, ".") {
		return Route{}, fmt.Errorf("invalid AHM page")
	}

	// Check the decoded, original path before cleaning it. Cleaning first would
	// erase dot segments such as /../ and could accidentally normalize traversal.
	decodedPath := u.Path
	if strings.Contains(decodedPath, "\\") {
		return Route{}, fmt.Errorf("invalid AHM path")
	}
	for _, segment := range strings.Split(decodedPath, "/") {
		if segment == "." || segment == ".." {
			return Route{}, fmt.Errorf("path traversal is not allowed")
		}
	}
	cleanPath := path.Clean("/" + strings.TrimPrefix(decodedPath, "/"))
	allowedPaths, ok := routes[name]
	if !ok || !allowedPaths[cleanPath] {
		return Route{}, fmt.Errorf("unknown AHM page")
	}
	return Route{Name: name, Path: cleanPath}, nil
}
