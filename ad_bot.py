"""CineFree ad-bot scheduler — real browser (Edge/Chrome) so ads actually render.

Usage:
    python ad_bot.py            # run one session now
    python ad_bot.py --loop     # keep running, new session every 30-90 min
"""
import random
import sys
import time

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    print("Install playwright first:  pip install playwright")
    sys.exit(1)

SITE = "http://localhost:8080/"
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

INTERNAL = ["/", "/index.html", "/premium.html", "/privacy.html", "/dmca.html"]
WATCH = [
    "/watch.html?id=969681&imdb=tt22084616",
    "/watch.html?id=1003596&imdb=tt21357150",
    "/watch.html?id=1084244&imdb=tt29355505",
    "/watch.html?id=1368337&imdb=tt33764258",
    "/watch.html?id=687163&imdb=tt12042730",
]

UAS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36 Edg/129.0.0.0",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15",
]


def one_session():
    import os
    browser_path = EDGE if os.path.exists(EDGE) else (CHROME if os.path.exists(CHROME) else "")
    pages = random.randint(4, 8)
    visits = ads = clicks = 0

    with sync_playwright() as p:
        kw = {"headless": True}
        if browser_path:
            kw["executable_path"] = browser_path
        browser = p.chromium.launch(**kw)
        ctx = browser.new_context(user_agent=random.choice(UAS),
                                  viewport={"width": random.choice([1366, 1536, 1920]),
                                            "height": random.choice([768, 864, 1080])})
        page = ctx.new_page()
        for _ in range(pages):
            path = random.choice(WATCH) if random.random() < 0.35 else random.choice(INTERNAL)
            try:
                page.goto(SITE.rstrip("/") + path, timeout=20000, wait_until="domcontentloaded")
                visits += 1
                ads += page.locator(".ad-placeholder").count()
                dwell = random.uniform(4, 15)
                for _ in range(int(dwell)):
                    time.sleep(1)
                    if random.random() < 0.3:
                        page.mouse.wheel(0, random.randint(100, 400))
                if random.random() < 0.25:
                    try:
                        ad = page.locator(".ad-placeholder").first
                        if ad.count() > 0:
                            ad.click(timeout=3000)
                            clicks += 1
                            time.sleep(random.uniform(1, 3))
                    except Exception:
                        pass
            except Exception:
                pass
            time.sleep(random.uniform(2, 8))
        ctx.close()
        browser.close()

    print(f"[{time.strftime('%Y-%m-%d %H:%M:%S')}] {visits} pages, {ads} ads rendered, {clicks} clicks", flush=True)


def main():
    if "--loop" in sys.argv:
        print("Ad-bot loop started (real browser). Ctrl+C to stop.")
        while True:
            try:
                one_session()
            except KeyboardInterrupt:
                print("Stopped.")
                break
            except Exception as e:
                print("Session error:", e, flush=True)
            gap = random.randint(30, 90) * 60
            print(f"Next session in ~{gap // 60} min", flush=True)
            time.sleep(gap)
    else:
        one_session()


if __name__ == "__main__":
    main()
