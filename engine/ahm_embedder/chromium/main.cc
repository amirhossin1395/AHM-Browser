// Copyright 2026 AHM
// AHM Chromium bootstrap entry point.
//
// This first milestone deliberately uses Chromium Content Shell's delegate
// to validate ContentMain startup and the real Blink/V8 renderer stack.
// Replace ShellMainDelegate with AHM's own ContentMainDelegate and
// ContentBrowserClient before calling this a product embedder.

#include "build/build_config.h"
#include "content/public/app/content_main.h"
#include "content/public/browser/content_browser_client.h"
#include "content/shell/app/shell_main_delegate.h"
#include "content/shell/browser/shell_content_browser_client.h"

#if BUILDFLAG(IS_WIN)
#include "base/command_line.h"
#include "base/win/dark_mode_support.h"
#include "base/win/win_util.h"
#include "content/public/app/sandbox_helper_win.h"
#include "sandbox/win/src/sandbox_types.h"
#endif

#include <memory>
#include <string>
#include <utility>

namespace {

class AHMContentBrowserClient final : public content::ShellContentBrowserClient {
 public:
  std::string GetUserAgent() override {
    // Preserve Chromium's compatibility UA while identifying the AHM shell.
    return content::ShellContentBrowserClient::GetUserAgent() + " AHM/0.1.0";
  }
};

class AHMContentMainDelegate final : public content::ShellMainDelegate {
 public:
  content::ContentBrowserClient* CreateContentBrowserClient() override {
    browser_client_ = std::make_unique<AHMContentBrowserClient>();
    return browser_client_.get();
  }

 private:
  std::unique_ptr<AHMContentBrowserClient> browser_client_;
};

}  // namespace

#if BUILDFLAG(IS_WIN)
int APIENTRY wWinMain(HINSTANCE instance, HINSTANCE, wchar_t*, int) {
  base::win::PinUser32();
  base::win::AllowDarkModeForApp(true);
  // Chromium requires sandbox information before ContentMain starts.
  base::CommandLine::Init(0, nullptr);
  sandbox::SandboxInterfaceInfo sandbox_info = {nullptr};
  content::InitializeSandboxInfo(&sandbox_info);

  AHMContentMainDelegate delegate;
  content::ContentMainParams params(&delegate);
  params.instance = instance;
  params.sandbox_info = &sandbox_info;
  return content::ContentMain(std::move(params));
}
#else
int main(int argc, const char** argv) {
  AHMContentMainDelegate delegate;
  content::ContentMainParams params(&delegate);
  params.argc = argc;
  params.argv = argv;
  return content::ContentMain(std::move(params));
}
#endif
