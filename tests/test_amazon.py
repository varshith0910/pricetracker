import unittest

from bs4 import BeautifulSoup

from app.scraper.amazon import AmazonScraper


class AmazonParserTests(unittest.TestCase):
    def test_extracts_product_fields_from_html(self):
        scraper = AmazonScraper("https://www.amazon.in/dp/EXAMPLE")
        scraper.soup = BeautifulSoup(
            '<span id="productTitle">Example</span>'
            '<span class="a-price"><span class="a-offscreen">₹1,299.50</span></span>'
            '<img id="landingImage" src="https://example.com/image.jpg">',
            "html.parser",
        )
        self.assertEqual(scraper.get_title(), "Example")
        self.assertEqual(scraper.get_price(), 1299.50)
        self.assertEqual(scraper.get_image(), "https://example.com/image.jpg")

    def test_missing_price_returns_none(self):
        scraper = AmazonScraper("https://www.amazon.in/dp/EXAMPLE")
        scraper.soup = BeautifulSoup("<html></html>", "html.parser")
        self.assertIsNone(scraper.get_price())


if __name__ == "__main__":
    unittest.main()
