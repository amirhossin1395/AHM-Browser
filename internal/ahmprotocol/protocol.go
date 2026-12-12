// Package ahmprotocol parses AHM's local-only internal navigation scheme.
// Copyright © 2026 AHM
package ahmprotocol

import (
	"fmt"
	"net/url"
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

// Parse accepts only canonical, allowlisted ahmprotocol:// pages.
// It rejects alternate encodings instead of trying to normalize them.
func Parse(raw string) (Route, error) {
	if raw == "" || raw != strings.TrimSpace(raw) {
		return Route{}, fmt.Errorf("empty or whitespace-padded AHM URI")
	}
	for i := 0; i < len(raw); i++ {
		c := raw[i]
		if c <= 0x20 || c >= 0x7f || c == '\\' || c == '%' {
			return Route{}, fmt.Errorf("non-canonical or unsupported URI character")
		}
	}

	u, err := url.Parse(raw)
	if err != nil {
		return Route{}, fmt.Errorf("invalid AHM URI: %w", err)
	}
	if !strings.EqualFold(u.Scheme, "ahmprotocol") || u.Opaque != "" {
		return Route{}, fmt.Errorf("unsupported URI scheme")
	}
	if u.Host == "" || u.User != nil || u.Port() != "" ||
		u.RawQuery != "" || u.ForceQuery || u.Fragment != "" || u.RawFragment != "" {
		return Route{}, fmt.Errorf("userinfo, ports, queries, and fragments are not allowed")
	}

	name := strings.ToLower(u.Hostname())
	if name == "" || strings.Contains(name, ".") || u.Host != name && u.Host != strings.ToUpper(name) {
		// Host case is accepted only as a pure ASCII case variant, not as an
		// authority containing extra delimiters or normalization surprises.
		if name == "" || strings.Contains(name, ".") || !strings.EqualFold(u.Host, name) {
			return Route{}, fmt.Errorf("invalid AHM page host")
		}
	}
	if strings.Contains(u.Path, "//") {
		return Route{}, fmt.Errorf("repeated path separators are not allowed")
	}
	for _, segment := range strings.Split(u.Path, "/") {
		if segment == "." || segment == ".." {
			return Route{}, fmt.Errorf("path traversal is not allowed")
		}
	}

	routePath := u.Path
	if routePath == "" {
		routePath = "/"
	}
	pagePaths, ok := routes[name]
	if !ok || !pagePaths[routePath] {
		return Route{}, fmt.Errorf("unknown or non-canonical AHM page")
	}
	return Route{Name: name, Path: routePath}, nil
}
