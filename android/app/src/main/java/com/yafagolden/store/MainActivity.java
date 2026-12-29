package com.yafagolden.store;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.DownloadManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import java.util.Locale;

/**
 * جولدن يافع كوفي — تطبيق أندرويد
 *
 * نسخة مُحصّنة ضد الأعطال الشائعة على أجهزة أندرويد:
 *  - موت عملية WebView (سبب رسالة «توقف التطبيق») → إعادة بناء تلقائية بدل الانهيار.
 *  - شاشة بيضاء / صفحة لا تعمل → فحص تلقائي وإعادة تحميل مع تفريغ الكاش.
 *  - Service Worker قديم عالق → إزالته تلقائيًا داخل التطبيق.
 *  - انقطاع الإنترنت أو خطأ في الخادم → شاشة إعادة المحاولة.
 */
public class MainActivity extends Activity {

    private static final String START_URL = "https://adencom.github.io/-/";
    private static final int REQ_FILE = 1001;
    private static final long BOOT_TIMEOUT_MS = 9000;

    private FrameLayout root;
    private WebView webView;
    private ValueCallback<Uri[]> filePathCallback;

    private final Handler ui = new Handler(Looper.getMainLooper());
    private int recoveries = 0;
    private boolean cleanupDone = false;
    private boolean showingError = false;
    private Runnable watchdog;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#F7F1E6"));
        setContentView(root, new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        CookieManager.getInstance().setAcceptCookie(true);
        createWebView();
        load();
    }

    /* ───────────────────────── WebView ───────────────────────── */

    @SuppressLint("SetJavaScriptEnabled")
    private void createWebView() {
        webView = new WebView(this);
        webView.setLayoutParams(new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        webView.setBackgroundColor(Color.parseColor("#F7F1E6"));

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setLoadsImagesAutomatically(true);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setTextZoom(100);
        s.setDefaultFontSize(16);
        s.setJavaScriptCanOpenWindowsAutomatically(false);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase(Locale.ROOT);
                String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase(Locale.ROOT);

                if (!"http".equals(scheme) && !"https".equals(scheme)) {
                    openExternal(uri);
                    return true;
                }
                if (isStoreHost(host)) return false;

                openExternal(uri);
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                injectBridgeHelpers(view);
                startWatchdog(view);
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request != null && request.isForMainFrame()) showError();
            }

            @Override
            public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse response) {
                if (request != null && request.isForMainFrame()
                        && response != null && response.getStatusCode() >= 400) showError();
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                // عملية العرض ماتت (ذاكرة/تعطل) — كان هذا يُغلق التطبيق برسالة «توقف التطبيق».
                recoverFromRendererCrash();
                return true;
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                             FileChooserParams params) {
                if (filePathCallback != null) filePathCallback.onReceiveValue(null);
                filePathCallback = callback;
                Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("*/*");
                try {
                    startActivityForResult(Intent.createChooser(intent, "اختر ملفاً"), REQ_FILE);
                } catch (Exception e) {
                    filePathCallback = null;
                    return false;
                }
                return true;
            }
        });

        webView.setDownloadListener((url, ua, cd, mime, len) -> downloadFile(url, ua, mime));
        webView.addJavascriptInterface(new Bridge(), "YafaApp");

        showingError = false;
        cleanupDone = false;
        root.removeAllViews();
        root.addView(webView);
    }

    private void load() {
        if (webView == null) return;
        webView.loadUrl(START_URL);
    }

    private void recoverFromRendererCrash() {
        ui.post(() -> {
            try {
                if (webView != null) webView.destroy();
            } catch (Exception ignored) { }
            webView = null;
            createWebView();
            load();
            Toast.makeText(this, "تم إعادة تحميل التطبيق", Toast.LENGTH_SHORT).show();
        });
    }

    /** إذا لم تُكمل الصفحة تحميلها خلال ٩ ثوانٍ → تفريغ الكاش وإعادة محاولة واحدة. */
    private void startWatchdog(final WebView view) {
        if (watchdog != null) ui.removeCallbacks(watchdog);
        watchdog = () -> {
            if (view != webView) return;
            view.evaluateJavascript(
                    "(function(){try{return !!(window.__yafaReady || document.querySelector('article, #productGrid'));}catch(e){return false;}})()",
                    value -> {
                        if (!"true".equals(value)) {
                            if (recoveries == 0) {
                                recoveries++;
                                clearCachesAndReload();
                            } else {
                                showError();
                            }
                        }
                    });
        };
        ui.postDelayed(watchdog, BOOT_TIMEOUT_MS);
    }

    private void clearCachesAndReload() {
        try {
            if (webView != null) {
                webView.clearCache(true);
                webView.getSettings().setCacheMode(WebSettings.LOAD_NO_CACHE);
            }
        } catch (Exception ignored) { }
        load();
        ui.postDelayed(() -> {
            try {
                if (webView != null) webView.getSettings().setCacheMode(WebSettings.LOAD_DEFAULT);
            } catch (Exception ignored) { }
        }, 4000);
    }

    /* ───────────────────────── أدوات مساعدة ───────────────────────── */

    private static boolean isStoreHost(String host) {
        return host.equals("adencom.github.io")
                || host.endsWith(".adencom.github.io")
                || host.equals("yafagolden.com")
                || host.endsWith(".yafagolden.com");
    }

    private boolean online() {
        try {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            NetworkInfo info = cm.getActiveNetworkInfo();
            return info != null && info.isConnected();
        } catch (Exception e) {
            return true;
        }
    }

    /** إزالة أي Service Worker قديم عالق + تعليم الصفحة أن التطبيق جاهز. */
    private void injectBridgeHelpers(WebView view) {
        String js = "(function(){try{"
                + "if(!navigator.share){navigator.share=function(d){try{YafaApp.share((d&&(d.title||d.text||''))+((d&&d.url)?' '+d.url:''));}catch(e){}return Promise.resolve();};}"
                + (cleanupDone ? "" :
                    "if(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations){navigator.serviceWorker.getRegistrations().then(function(rs){rs.forEach(function(r){r.unregister();});}).catch(function(){});}"
                    + "if(window.caches&&caches.keys){caches.keys().then(function(ks){ks.forEach(function(k){caches.delete(k);});}).catch(function(){});}")
                + "}catch(e){}})();";
        view.evaluateJavascript(js, null);
        cleanupDone = true;
    }

    private void openExternal(Uri uri) {
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, uri);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
        } catch (Exception ignored) { }
    }

    private void downloadFile(String url, String userAgent, String mime) {
        try {
            String name = url.toLowerCase(Locale.ROOT).contains(".apk")
                    ? "yafa-golden-coffee.apk"
                    : "yafa-download";
            DownloadManager.Request r = new DownloadManager.Request(Uri.parse(url));
            if (mime != null) r.setMimeType(mime);
            if (userAgent != null) r.addRequestHeader("User-Agent", userAgent);
            r.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            r.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, name);
            ((DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE)).enqueue(r);
            Toast.makeText(this, "جارٍ تنزيل الملف…", Toast.LENGTH_SHORT).show();
        } catch (Exception e) {
            openExternal(Uri.parse(url));
        }
    }

    /* ───────────────────────── شاشة الخطأ ───────────────────────── */

    private void showError() {
        ui.post(() -> {
            if (isFinishing() || root == null) return;
            showingError = true;
            try { if (webView != null) { root.removeView(webView); webView.destroy(); } } catch (Exception ignored) { }
            webView = null;
            root.removeAllViews();

            LinearLayout box = new LinearLayout(this);
            box.setOrientation(LinearLayout.VERTICAL);
            box.setGravity(Gravity.CENTER);
            box.setPadding(48, 48, 48, 48);
            box.setBackgroundColor(Color.parseColor("#F7F1E6"));

            TextView title = new TextView(this);
            title.setText(online() ? "تعذّر فتح المتجر" : "لا يوجد اتصال بالإنترنت");
            title.setTextSize(20);
            title.setTextColor(Color.parseColor("#1A1510"));
            title.setGravity(Gravity.CENTER);
            box.addView(title);

            TextView sub = new TextView(this);
            sub.setText(online()
                    ? "حدث خطأ مؤقت في التحميل. اضغط إعادة المحاولة."
                    : "تحقق من الشبكة ثم أعد المحاولة.");
            sub.setTextSize(14);
            sub.setTextColor(Color.parseColor("#6B6257"));
            sub.setGravity(Gravity.CENTER);
            sub.setPadding(0, 16, 0, 40);
            box.addView(sub);

            Button retry = new Button(this);
            retry.setText("إعادة المحاولة");
            retry.setAllCaps(false);
            retry.setOnClickListener(v -> {
                recoveries = 0;
                createWebView();
                load();
            });
            box.addView(retry);

            Button browser = new Button(this);
            browser.setText("فتح المتجر في المتصفح");
            browser.setAllCaps(false);
            browser.setOnClickListener(v -> openExternal(Uri.parse(START_URL)));
            box.addView(browser);

            root.addView(box);
        });
    }

    /* ───────────────────────── الجسر والدورة الحياتية ───────────────────────── */

    private class Bridge {
        @JavascriptInterface
        public void share(final String text) {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_SEND);
                    i.setType("text/plain");
                    i.putExtra(Intent.EXTRA_TEXT, text);
                    startActivity(Intent.createChooser(i, "مشاركة المتجر"));
                } catch (Exception ignored) { }
            });
        }

        @JavascriptInterface
        public String version() {
            try {
                return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public boolean online() {
            return MainActivity.this.online();
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == REQ_FILE) {
            if (filePathCallback == null) return;
            Uri[] results = null;
            if (resultCode == RESULT_OK && data != null) {
                if (data.getClipData() != null) {
                    int n = data.getClipData().getItemCount();
                    results = new Uri[n];
                    for (int i = 0; i < n; i++) results[i] = data.getClipData().getItemAt(i).getUri();
                } else if (data.getData() != null) {
                    results = new Uri[]{data.getData()};
                }
            }
            filePathCallback.onReceiveValue(results);
            filePathCallback = null;
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (keyCode == KeyEvent.KEYCODE_BACK) {
            if (webView != null && webView.canGoBack()) {
                webView.goBack();
                return true;
            }
            if (showingError) {
                recoveries = 0;
                createWebView();
                load();
                return true;
            }
        }
        return super.onKeyDown(keyCode, event);
    }

    @Override
    protected void onPause() {
        if (webView != null) webView.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) webView.onResume();
    }

    @Override
    protected void onDestroy() {
        if (watchdog != null) ui.removeCallbacks(watchdog);
        if (webView != null) {
            try {
                root.removeView(webView);
                webView.loadUrl("about:blank");
                webView.destroy();
            } catch (Exception ignored) { }
            webView = null;
        }
        super.onDestroy();
    }
}
