package com.ahm.browser;

import android.app.Activity;
import android.os.Bundle;
import android.view.Gravity;
import android.view.inputmethod.EditorInfo;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;

public class MainActivity extends Activity {
    private WebView webView;
    private EditText address;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(0xFF080D18);

        LinearLayout bar = new LinearLayout(this);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setPadding(8, 8, 8, 8);
        Button back = new Button(this);
        back.setText("‹");
        address = new EditText(this);
        address.setSingleLine(true);
        address.setHint("Search or enter address");
        address.setTextColor(0xFFFFFFFF);
        address.setHintTextColor(0xFF9EB2CE);
        address.setImeOptions(EditorInfo.IME_ACTION_GO);
        Button go = new Button(this);
        go.setText("Go");
        bar.addView(back, new LinearLayout.LayoutParams(48, 52));
        bar.addView(address, new LinearLayout.LayoutParams(0, 52, 1));
        bar.addView(go, new LinearLayout.LayoutParams(64, 52));
        root.addView(bar);

        webView = new WebView(this);
        webView.getSettings().setJavaScriptEnabled(true);
        webView.getSettings().setDomStorageEnabled(true);
        webView.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView view, String url) {
                address.setText(url);
            }
        });
        webView.setWebChromeClient(new WebChromeClient());
        root.addView(webView, new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, 0, 1));

        go.setOnClickListener(v -> loadAddress());
        address.setOnEditorActionListener((v, actionId, event) -> {
            loadAddress();
            return true;
        });
        back.setOnClickListener(v -> {
            if (webView.canGoBack()) webView.goBack();
        });
        setContentView(root);
        webView.loadUrl("https://www.google.com");
    }

    private void loadAddress() {
        String value = address.getText().toString().trim();
        if (value.isEmpty()) return;
        if (value.matches("(?i)^https?://.*")) {
            webView.loadUrl(value);
        } else if (value.matches("(?i)^[\\w-]+(\\.[\\w-]+)+([/:?#].*)?$")) {
            webView.loadUrl("https://" + value);
        } else {
            webView.loadUrl("https://www.google.com/search?q=" +
                android.net.Uri.encode(value));
        }
    }

    @Override public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    @Override protected void onDestroy() {
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
