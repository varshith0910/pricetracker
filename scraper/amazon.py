import requests
from bs4 import BeautifulSoup
from urllib.parse import urlsplit


class AmazonScraper:

    HEADERS = {
        "User-Agent": (
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
            "AppleWebKit/537.36 (KHTML, like Gecko) "
            "Chrome/154.0.0.0 Safari/537.36"
        ),
        "Accept-Language": "en-US,en;q=0.9",
        "Accept": (
            "text/html,application/xhtml+xml,"
            "application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8"
        ),
    }

    def __init__(self, url):

        self.url = url
        self.soup = None

    @staticmethod
    def is_amazon_url(url):
        parsed = urlsplit(url)
        host = (parsed.hostname or "").lower().rstrip(".")
        return parsed.scheme in {"http", "https"} and (
            host == "amzn.in" or host == "amazon.in" or host.endswith(".amazon.in")
        )

    # -------------------------
    # Fetch page
    # -------------------------

    def fetch_page(self):

        if not self.is_amazon_url(self.url):
            raise ValueError("Enter a valid Amazon.in product URL, including an amzn.in short link")

        response = requests.get(
            self.url,
            headers=self.HEADERS,
            timeout=10
        )

        response.raise_for_status()

        if not self.is_amazon_url(response.url):
            raise ValueError("The short link did not redirect to an Amazon.in product page")

        # Store the resolved product URL so later price checks use the full page URL.
        self.url = response.url

        self.soup = BeautifulSoup(
            response.text,
            "html.parser"
        )

    # -------------------------
    # Get title
    # -------------------------

    def get_title(self):

        title = self.soup.find(
            "span",
            id="productTitle"
        )

        if not title:
            return None

        return title.get_text(strip=True)

    # -------------------------
    # Get price
    # -------------------------

    def get_price(self):

        price = self.soup.select_one(
            "span.a-price span.a-offscreen"
        )

        if price:

            price_text = price.get_text(strip=True)

            # ₹49,999.00 → 49999.00
            price_text = (
                price_text
                .replace("₹", "")
                .replace(",", "")
                .strip()
            )

            try:
                return float(price_text)

            except ValueError:
                return None

        # Fallback
        whole = self.soup.select_one(
            "span.a-price-whole"
        )

        fraction = self.soup.select_one(
            "span.a-price-fraction"
        )

        if whole:

            whole_text = (
                whole.get_text(strip=True)
                .replace(",", "")
                .replace(".", "")
            )

            fraction_text = (
                fraction.get_text(strip=True)
                if fraction
                else "00"
            )

            try:
                return float(
                    f"{whole_text}.{fraction_text}"
                )

            except ValueError:
                return None

        return None

    # -------------------------
    # Get image
    # -------------------------

    def get_image(self):

        image = self.soup.find(
            "img",
            id="landingImage"
        )

        if not image:
            return None

        return image.get("src")

    # -------------------------
    # Scrape everything
    # -------------------------

    def scrape(self):

        self.fetch_page()

        return {
            "url": self.url,
            "title": self.get_title(),
            "price": self.get_price(),
            "image_url": self.get_image()
        }
