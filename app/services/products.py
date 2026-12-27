from sqlalchemy.orm import Session

from app.database.models import PriceHistory, Product, Tracking
from app.scraper.amazon import AmazonScraper


class ProductExtractionError(Exception):
    pass


class AlreadyTrackingError(Exception):
    pass


def track_product(db: Session, user_id: int, url: str, target_price: float) -> Tracking:
    product = db.query(Product).filter(Product.url == url).first()
    if not product:
        try:
            product_data = AmazonScraper(url).scrape()
        except Exception as exc:
            raise ProductExtractionError(f"Unable to scrape product: {exc}") from exc
        if not product_data or product_data.get("error"):
            raise ProductExtractionError((product_data or {}).get("error", "Unable to scrape product"))
        product = Product(
            url=product_data["url"], title=product_data["title"],
            image_url=product_data["image_url"], current_price=product_data["price"],
        )
        db.add(product)
        db.flush()
        if product_data["price"] is not None:
            db.add(PriceHistory(product_id=product.id, price=product_data["price"]))
    if db.query(Tracking).filter(Tracking.user_id == user_id, Tracking.product_id == product.id).first():
        raise AlreadyTrackingError()
    tracking = Tracking(user_id=user_id, product_id=product.id, target_price=target_price)
    db.add(tracking)
    db.commit()
    db.refresh(tracking)
    return tracking
