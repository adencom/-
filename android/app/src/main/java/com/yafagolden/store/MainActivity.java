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
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.util.TypedValue;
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
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;

import androidx.webkit.WebViewAssetLoader;

import java.util.Locale;

/**
 * جولدن يافع كوفي — تطبيق أندرويد
 *
 * لا توجد شاشة بيضاء أبدًا: تُعرض شاشة تحميل بالشعار، وإن فشل التحميل
 * أو ظهرت الصفحة فارغة تظهر شاشة خطأ عربية فيها سبب العطل وزرّا إعادة المحاولة
 * وفتح المتجر في المتصفح.
 */
public class MainActivity extends Activity {

    private static final String TAG = "YafaApp";
    /** رابط المتجر على الإنترنت — يُستخدم للتحميل الخارجي وللمشاركة وللرجوع عند الحاجة */
    private static final String REMOTE_URL = "https://adencom.github.io/-/";

    /**
     * نسخة المتجر المدمجة داخل التطبيق (مجلد assets/www).
     * تُعرض فورًا بدون إنترنت وبدون أي اعتماد على الشبكة — لا شاشة بيضاء أبدًا.
     */
    private static final String LOCAL_HOST = "appassets.androidplatform.net";
    private static final String LOCAL_URL = "https://" + LOCAL_HOST + "/assets/www/index.html";
    private static final int REQ_FILE = 1001;
    private static final long LOAD_TIMEOUT_MS = 14000;

    private FrameLayout root;
    private WebView webView;
    private LinearLayout loadingView;
    private TextView loadingText;
    private ValueCallback<Uri[]> filePathCallback;
    private WebViewAssetLoader assetLoader;
    private boolean usingLocal = true;

    private final Handler ui = new Handler(Looper.getMainLooper());
    private Runnable loadTimeout;
    private boolean pageReady = false;
    private int attempt = 0;
    private boolean cleanupDone = false;
    private boolean showingError = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#F7F1E6"));
        setContentView(root, new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        CookieManager.getInstance().setAcceptCookie(true);

        // مقدّم الموارد: يقدّم ملفات المتجر المدمجة عبر نطاق https آمن (لا CORS ولا قيود file://)
        assetLoader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        startLoading();
    }

    /* ───────────────────────── شاشة التحميل ───────────────────────── */

    private void startLoading() {
        showingError = false;
        pageReady = false;
        cleanupDone = false;
        root.removeAllViews();

        createWebView();
        showLoadingOverlay();
        scheduleTimeout();
        webView.loadUrl(currentUrl());
    }

    /** النسخة المدمجة أولًا — ثم الموقع عند الحاجة */
    private String currentUrl() {
        return usingLocal ? LOCAL_URL : REMOTE_URL;
    }

    private void showLoadingOverlay() {
        loadingView = new LinearLayout(this);
        loadingView.setOrientation(LinearLayout.VERTICAL);
        loadingView.setGravity(Gravity.CENTER);
        loadingView.setBackgroundColor(Color.parseColor("#F7F1E6"));
        loadingView.setLayoutParams(new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        ImageView logo = new ImageView(this);
        logo.setImageResource(R.mipmap.ic_launcher);
        int size = (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, 96, getResources().getDisplayMetrics());
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(size, size);
        logo.setLayoutParams(lp);
        loadingView.addView(logo);

        TextView title = new TextView(this);
        title.setText("جولدن يافع كوفي");
        title.setTextSize(19);
        title.setTextColor(Color.parseColor("#A88A4F"));
        title.setGravity(Gravity.CENTER);
        title.setPadding(0, 20, 0, 6);
        loadingView.addView(title);

        ProgressBar bar = new ProgressBar(this);
        bar.setIndeterminate(true);
        LinearLayout.LayoutParams blp = new LinearLayout.LayoutParams(
                (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, 34, getResources().getDisplayMetrics()),
                (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, 34, getResources().getDisplayMetrics()));
        blp.topMargin = 18;
        bar.setLayoutParams(blp);
        loadingView.addView(bar);

        loadingText = new TextView(this);
        loadingText.setText("جارٍ تجهيز المتجر…");
        loadingText.setTextSize(13);
        loadingText.setTextColor(Color.parseColor("#6B6257"));
        loadingText.setGravity(Gravity.CENTER);
        loadingText.setPadding(0, 16, 0, 0);
        loadingView.addView(loadingText);

        root.addView(loadingView);
    }

    private void hideLoadingOverlay() {
        if (loadingView != null) {
            loadingView.setVisibility(android.view.View.GONE);
        }
    }

    private void setLoadingText(final String text) {
        ui.post(() -> {
            if (loadingText != null) {
                if (loadingView != null && !pageReady) loadingView.setVisibility(android.view.View.VISIBLE);
                loadingText.setText(text);
            }
        });
    }

    private void scheduleTimeout() {
        if (loadTimeout != null) ui.removeCallbacks(loadTimeout);
        loadTimeout = () -> {
            if (!pageReady) {
                Log.e(TAG, "load timeout");
                fail("انتهت مدة الانتظار دون اكتمال التحميل", "TIMEOUT");
            }
        };
        ui.postDelayed(loadTimeout, LOAD_TIMEOUT_MS);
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
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                try {
                    if (assetLoader != null && request != null) {
                        WebResourceResponse res = assetLoader.shouldInterceptRequest(request.getUrl());
                        if (res != null) return res;
                    }
                } catch (Exception ignored) { }
                return null;
            }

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
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                setLoadingText("جارٍ تجهيز المتجر…");
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                injectBridgeHelpers(view);
                // تحقّق من أن الصفحة تحتوي نصًا معروضًا فعلاً (ليست بيضاء)
                view.evaluateJavascript(
                        "(function(){try{var b=document.body;if(!b)return 'nobody';"
                        + "var t=(b.innerText||'').replace(/\\s+/g,' ').trim();"
                        + "return t.length>40?'ok':'blank';}catch(e){return 'err';}})()",
                        value -> {
                            String v = value == null ? "" : value.replace("\"", "");
                            if ("ok".equals(v)) {
                                markReady();
                            } else {
                                Log.e(TAG, "blank page: " + v);
                                if (attempt < 1) {
                                    attempt++;
                                    clearCachesAndReload();
                                } else {
                                    fail("لم تُعرَض الصفحة بشكل صحيح", "BLANK");
                                }
                            }
                        });
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request != null && request.isForMainFrame()) {
                    String d = "";
                    int code = 0;
                    try { d = String.valueOf(error.getDescription()); code = error.getErrorCode(); } catch (Exception ignored) { }
                    Log.e(TAG, "load error " + code + " " + d);
                    fail("تعذّر فتح المتجر", "E" + code + (d.isEmpty() ? "" : " · " + d));
                }
            }

            @Override
            public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse response) {
                if (request != null && request.isForMainFrame()
                        && response != null && response.getStatusCode() >= 400) {
                    fail("خطأ من الخادم", "HTTP " + response.getStatusCode());
                }
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                Log.e(TAG, "renderer gone");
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

        root.addView(webView);
    }

    private void markReady() {
        pageReady = true;
        attempt = 0;
        if (loadTimeout != null) ui.removeCallbacks(loadTimeout);
        hideLoadingOverlay();
    }

    private void clearCachesAndReload() {
        ui.post(() -> {
            setLoadingText("جارٍ إعادة المحاولة…");
            try {
                if (webView != null) {
                    webView.clearCache(true);
                    webView.getSettings().setCacheMode(WebSettings.LOAD_NO_CACHE);
                }
            } catch (Exception ignored) { }
            if (webView != null) webView.loadUrl(currentUrl());
            scheduleTimeout();
            ui.postDelayed(() -> {
                try {
                    if (webView != null) webView.getSettings().setCacheMode(WebSettings.LOAD_DEFAULT);
                } catch (Exception ignored) { }
            }, 5000);
        });
    }

    private void recoverFromRendererCrash() {
        ui.post(() -> {
            try { if (webView != null) webView.destroy(); } catch (Exception ignored) { }
            webView = null;
            attempt = 0;
            startLoading();
        });
    }

    /* ───────────────────────── شاشة الخطأ ───────────────────────── */

    private void fail(final String message, final String detail) {
        // إن فشلت النسخة المدمجة (نادرًا) نجرّب الموقع على الإنترنت قبل إظهار الخطأ
        if (usingLocal) {
            usingLocal = false;
            Log.e(TAG, "bundled copy failed (" + detail + ") → switching to remote");
            ui.post(() -> { attempt = 0; startLoading(); });
            return;
        }
        ui.post(() -> {
            if (isFinishing() || root == null) return;
            showingError = true;
            pageReady = false;
            if (loadTimeout != null) ui.removeCallbacks(loadTimeout);

            try {
                if (webView != null) { root.removeView(webView); webView.destroy(); }
            } catch (Exception ignored) { }
            webView = null;
            root.removeAllViews();

            LinearLayout box = new LinearLayout(this);
            box.setOrientation(LinearLayout.VERTICAL);
            box.setGravity(Gravity.CENTER);
            box.setPadding(52, 52, 52, 52);
            box.setBackgroundColor(Color.parseColor("#F7F1E6"));

            ImageView logo = new ImageView(this);
            logo.setImageResource(R.mipmap.ic_launcher);
            int size = (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, 72, getResources().getDisplayMetrics());
            box.addView(logo, new LinearLayout.LayoutParams(size, size));

            TextView title = new TextView(this);
            String head = online() ? message : "لا يوجد اتصال بالإنترنت";
            title.setText(head);
            title.setTextSize(19);
            title.setTextColor(Color.parseColor("#1A1510"));
            title.setGravity(Gravity.CENTER);
            title.setPadding(0, 22, 0, 8);
            box.addView(title);

            TextView sub = new TextView(this);
            sub.setText(online()
                    ? "تحقّق من الشبكة وحاول مرة أخرى.\nإن تكرّر الخطأ أرسل لنا هذا الرمز."
                    : "افتح الإنترنت ثم اضغط إعادة المحاولة.");
            sub.setTextSize(13);
            sub.setTextColor(Color.parseColor("#6B6257"));
            sub.setGravity(Gravity.CENTER);
            box.addView(sub);

            TextView code = new TextView(this);
            code.setText(detail);
            code.setTextSize(11);
            code.setTextColor(Color.parseColor("#A88A4F"));
            code.setGravity(Gravity.CENTER);
            code.setPadding(0, 10, 0, 26);
            box.addView(code);

            Button retry = new Button(this);
            retry.setText("إعادة المحاولة");
            retry.setAllCaps(false);
            retry.setOnClickListener(v -> { attempt = 0; startLoading(); });
            box.addView(retry);

            Button browser = new Button(this);
            browser.setText("فتح المتجر في المتصفح");
            browser.setAllCaps(false);
            browser.setOnClickListener(v -> openExternal(Uri.parse(REMOTE_URL)));
            box.addView(browser);

            root.addView(box);
        });
    }

    /* ───────────────────────── أدوات ───────────────────────── */

    private static boolean isStoreHost(String host) {
        return host.equals(LOCAL_HOST)
                || host.equals("adencom.github.io")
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
                    ? "yafa-golden-coffee.apk" : "yafa-download";
            DownloadManager.Request r = new DownloadManager.Request(Uri.parse(url));
            if (mime != null) r.setMimeType(mime);
            if (userAgent != null) r.addRequestHeader("User-Agent", userAgent);
            r.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            r.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, name);
            ((DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE)).enqueue(r);
        } catch (Exception e) {
            openExternal(Uri.parse(url));
        }
    }

    /* ───────────────────────── الجسر ───────────────────────── */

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

        /** تناديه الصفحة عند اكتمال التهيئة — يخفي شاشة التحميل */
        @JavascriptInterface
        public void ready() {
            runOnUiThread(MainActivity.this::markReady);
        }
    }

    /* ───────────────────────── الدورة الحياتية ───────────────────────── */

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
            if (showingError) {
                attempt = 0;
                startLoading();
                return true;
            }
            if (webView != null && webView.canGoBack()) {
                webView.goBack();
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
        if (loadTimeout != null) ui.removeCallbacks(loadTimeout);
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
